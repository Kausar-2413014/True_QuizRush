import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  KeywordMatchMode,
  Prisma,
  QuizMode,
  QuizVisibility,
  Role,
  SchoolLevel,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { toStringArray } from '../prisma/json-array';
import {
  CreateQuizDto,
  ImportQuestionsDto,
  QuizQuestionDto,
  UpdateQuizDto,
} from './dto/quiz.dto';

export interface AuthUserPayload {
  username: string;
  role: string;
  name: string;
}

@Injectable()
export class QuizzesService {
  constructor(private readonly prisma: PrismaService) {}

  private async generateUniqueGameCode(): Promise<string> {
    let code = '';
    let exists = true;
    while (exists) {
      code = String(Math.floor(100000 + Math.random() * 900000));
      const found = await this.prisma.quiz.findUnique({
        where: { gameCode: code },
        select: { id: true },
      });
      exists = Boolean(found);
    }
    return code;
  }

  private sanitizeQuestions(
    questions: QuizQuestionDto[],
    safeMode: QuizMode,
    defaultQuestionSeconds: number,
    startOrderIndex = 0,
  ) {
    return questions.map((q, idx) => {
      const parsedSec = Number(q.timeLimitSeconds);
      const safeQuestionSeconds =
        Number.isFinite(parsedSec) && parsedSec >= 5
          ? parsedSec
          : defaultQuestionSeconds;

      const options =
        Array.isArray(q.options) && q.options.length === 4
          ? [
              String(q.options[0] || ''),
              String(q.options[1] || ''),
              String(q.options[2] || ''),
              String(q.options[3] || ''),
            ]
          : ['', '', '', ''];

      const correctOptionIndex =
        typeof q.correctOptionIndex === 'number' &&
        q.correctOptionIndex >= 0 &&
        q.correctOptionIndex <= 3
          ? q.correctOptionIndex
          : 0;

      const referenceKeywords = Array.isArray(q.referenceKeywords)
        ? q.referenceKeywords.map((k) => String(k).trim()).filter(Boolean)
        : [];

      const keywordMatchMode: KeywordMatchMode =
        q.keywordMatchMode === KeywordMatchMode.all ||
        q.keywordMatchMode === KeywordMatchMode.proportional
          ? q.keywordMatchMode
          : KeywordMatchMode.any;

      const normalizedImageUrl =
        typeof q.imageUrl === 'string' && q.imageUrl.trim()
          ? q.imageUrl.trim()
          : null;

      return {
        type: q.type === 'Esai' ? 'Esai' : 'PG',
        prompt: String(q.prompt || '').trim(),
        imageUrl: normalizedImageUrl,
        options,
        correctOptionIndex,
        referenceKeywords,
        keywordMatchMode,
        essaySampleAnswer: q.essaySampleAnswer
          ? String(q.essaySampleAnswer).trim()
          : '',
        timeLimitSeconds: safeQuestionSeconds,
        basePoints: safeMode === QuizMode.Latihan ? (q.basePoints ?? 100) : 0,
        miniGameId: q.miniGameId || 'auto',
        orderIndex: startOrderIndex + idx,
      };
    });
  }

  private sanitizeLatihanSettings(
    settings: Record<string, any> | undefined,
    fallbackQuestionSeconds: number,
  ): Prisma.InputJsonValue {
    return {
      timeMode: settings?.timeMode === 'total_quiz' ? 'total_quiz' : 'per_question',
      defaultQuestionSeconds: fallbackQuestionSeconds,
      totalQuizMinutes: Math.max(1, Number(settings?.totalQuizMinutes) || 15),
      powerUpsEnabled: Boolean(settings?.powerUpsEnabled ?? true),
      bannedPowerUpIds: Array.isArray(settings?.bannedPowerUpIds)
        ? settings.bannedPowerUpIds
        : [],
      correctStreakInterval: Number(settings?.correctStreakInterval) || 3,
      wrongPenaltyInterval: Number(settings?.wrongPenaltyInterval) || 5,
      allowInventorySave: Boolean(settings?.allowInventorySave ?? true),
      hasPoints: Boolean(settings?.hasPoints ?? true),
      hasGrade: Boolean(settings?.hasGrade ?? true),
      miniGamesEnabled: Boolean(settings?.miniGamesEnabled ?? true),
      miniGameMode:
        settings?.miniGameMode === 'per_question' ||
        settings?.miniGameMode === 'manual_per_question'
          ? 'per_question'
          : 'random_pool',
      disabledMiniGameIds: Array.isArray(settings?.disabledMiniGameIds)
        ? settings.disabledMiniGameIds
        : [],
    };
  }

  private sanitizeUlanganSettings(
    settings: Record<string, any> | undefined,
  ): Prisma.InputJsonValue {
    return {
      totalQuizMinutes: Math.max(5, Number(settings?.totalQuizMinutes) || 45),
      powerUpsEnabled: false,
      allowSkipQuestion: Boolean(settings?.allowSkipQuestion ?? true),
      allowDoubtfulMark: Boolean(settings?.allowDoubtfulMark ?? true),
      allowStudentViewGradeAfterFinish: Boolean(
        settings?.allowStudentViewGradeAfterFinish ?? false,
      ),
      hasPoints: false,
      hasGrade: true,
    };
  }

  async findAll(query?: {
    author?: string;
    schoolLevel?: string;
    mode?: string;
    search?: string;
  }) {
    const where: Prisma.QuizWhereInput = {};

    if (
      query?.schoolLevel &&
      (Object.values(SchoolLevel) as string[]).includes(
        query.schoolLevel.toUpperCase(),
      )
    ) {
      where.schoolLevel =
        query.schoolLevel.toUpperCase() as Prisma.EnumSchoolLevelFilter;
    }

    if (query?.mode && ['Latihan', 'Ulangan'].includes(query.mode)) {
      where.mode = query.mode as Prisma.EnumQuizModeFilter;
    }

    const quizzes = await this.prisma.quiz.findMany({
      where,
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const authorFilter = query?.author?.trim().toLowerCase();
    const searchFilter = query?.search?.trim().toLowerCase();

    return quizzes
      .filter((quiz) => {
        if (authorFilter && quiz.authorUsername.toLowerCase() !== authorFilter) {
          return false;
        }
        if (searchFilter) {
          const matchesSearch =
            quiz.title.toLowerCase().includes(searchFilter) ||
            quiz.subject.toLowerCase().includes(searchFilter) ||
            quiz.gameCode.toLowerCase().includes(searchFilter) ||
            quiz.authorName.toLowerCase().includes(searchFilter) ||
            quiz.authorUsername.toLowerCase().includes(searchFilter);
          if (!matchesSearch) return false;
        }
        return true;
      })
      .map((quiz) => ({
        ...quiz,
        questions: quiz.questions.map((q) => ({
          ...q,
          options: toStringArray(q.options),
          referenceKeywords: toStringArray(q.referenceKeywords),
        })),
      }));
  }

  async findByCode(gameCode: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { gameCode: gameCode.trim() },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Kode Quiz "${gameCode}" tidak ditemukan.`);
    }

    return quiz;
  }

  async findById(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz tidak ditemukan.');
    }

    return quiz;
  }

  async create(createQuizDto: CreateQuizDto, currentUser?: AuthUserPayload) {
    const authorUsername = currentUser?.username || createQuizDto.authorUsername;
    if (!authorUsername) {
      throw new NotFoundException('Data pembuat quiz tidak ditemukan.');
    }

    const dbAuthor = await this.prisma.user.findUnique({
      where: { username: authorUsername },
      select: { username: true, name: true, role: true },
    });

    const authorName =
      dbAuthor?.name || currentUser?.name || createQuizDto.authorName || authorUsername;
    const rawRole = dbAuthor?.role || currentUser?.role || createQuizDto.authorRole;
    const authorRole: Role =
      rawRole === Role.Admin
        ? Role.Admin
        : rawRole === Role.Teacher
          ? Role.Teacher
          : Role.Student;

    const canCreateUlangan =
      authorRole === Role.Teacher || authorRole === Role.Admin;

    const safeMode: QuizMode =
      createQuizDto.mode === QuizMode.Ulangan && canCreateUlangan
        ? QuizMode.Ulangan
        : QuizMode.Latihan;

    const safeVisibility: QuizVisibility =
      createQuizDto.visibility === QuizVisibility.PRIVATE
        ? QuizVisibility.PRIVATE
        : QuizVisibility.PUBLIC;

    const normalizedBanner =
      typeof createQuizDto.banner === 'string' && createQuizDto.banner.trim()
        ? createQuizDto.banner.trim()
        : null;

    const fallbackQuestionSeconds = Math.max(
      5,
      Number(createQuizDto.latihanSettings?.defaultQuestionSeconds) || 30,
    );

    const gameCode = await this.generateUniqueGameCode();

    const sanitizedQuestions = this.sanitizeQuestions(
      createQuizDto.questions,
      safeMode,
      fallbackQuestionSeconds,
    );

    return this.prisma.quiz.create({
      data: {
        gameCode,
        title: createQuizDto.title.trim(),
        subject: createQuizDto.subject.trim(),
        schoolLevel: createQuizDto.schoolLevel,
        mode: safeMode,
        visibility: safeVisibility,
        banner: normalizedBanner,
        authorUsername,
        authorName,
        authorRole,
        latihanSettings:
          safeMode === QuizMode.Latihan
            ? this.sanitizeLatihanSettings(
                createQuizDto.latihanSettings,
                fallbackQuestionSeconds,
              )
            : Prisma.DbNull,
        ulanganSettings:
          safeMode === QuizMode.Ulangan
            ? this.sanitizeUlanganSettings(createQuizDto.ulanganSettings)
            : Prisma.DbNull,
        questions: {
          create: sanitizedQuestions,
        },
      },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  }

  async update(
    id: string,
    updateQuizDto: UpdateQuizDto,
    currentUser?: AuthUserPayload,
  ) {
    const existing = await this.findById(id);

    if (
      currentUser &&
      currentUser.role !== Role.Admin &&
      existing.authorUsername !== currentUser.username
    ) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengubah quiz ini.',
      );
    }

    const safeMode: QuizMode =
      updateQuizDto.mode === QuizMode.Ulangan &&
      (existing.authorRole === Role.Teacher ||
        existing.authorRole === Role.Admin ||
        currentUser?.role === Role.Admin)
        ? QuizMode.Ulangan
        : updateQuizDto.mode === QuizMode.Latihan
          ? QuizMode.Latihan
          : existing.mode;

    const existingLatihan =
      (existing.latihanSettings as Record<string, any> | null) ?? undefined;
    const fallbackQuestionSeconds = Math.max(
      5,
      Number(
        updateQuizDto.latihanSettings?.defaultQuestionSeconds ??
          existingLatihan?.defaultQuestionSeconds,
      ) || 30,
    );

    const updateData: Prisma.QuizUpdateInput = {
      ...(updateQuizDto.title ? { title: updateQuizDto.title.trim() } : {}),
      ...(updateQuizDto.subject
        ? { subject: updateQuizDto.subject.trim() }
        : {}),
      ...(updateQuizDto.schoolLevel
        ? { schoolLevel: updateQuizDto.schoolLevel }
        : {}),
      ...(updateQuizDto.visibility
        ? {
            visibility:
              updateQuizDto.visibility === QuizVisibility.PRIVATE
                ? QuizVisibility.PRIVATE
                : QuizVisibility.PUBLIC,
          }
        : {}),
      ...(updateQuizDto.banner !== undefined
        ? {
            banner:
              typeof updateQuizDto.banner === 'string' &&
              updateQuizDto.banner.trim()
                ? updateQuizDto.banner.trim()
                : null,
          }
        : {}),
      mode: safeMode,
    };

    if (safeMode === QuizMode.Latihan) {
      if (updateQuizDto.latihanSettings) {
        updateData.latihanSettings = this.sanitizeLatihanSettings(
          updateQuizDto.latihanSettings,
          fallbackQuestionSeconds,
        );
      }
      if (existing.mode !== QuizMode.Latihan) {
        updateData.ulanganSettings = Prisma.DbNull;
      }
    } else if (safeMode === QuizMode.Ulangan) {
      if (updateQuizDto.ulanganSettings) {
        updateData.ulanganSettings = this.sanitizeUlanganSettings(
          updateQuizDto.ulanganSettings,
        );
      }
      if (existing.mode !== QuizMode.Ulangan) {
        updateData.latihanSettings = Prisma.DbNull;
      }
    }

    if (updateQuizDto.questions) {
      const sanitizedQuestions = this.sanitizeQuestions(
        updateQuizDto.questions,
        safeMode,
        fallbackQuestionSeconds,
      );

      updateData.questions = {
        deleteMany: {},
        create: sanitizedQuestions,
      };
    }

    return this.prisma.quiz.update({
      where: { id },
      data: updateData,
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  }

  async delete(id: string, currentUser?: AuthUserPayload) {
    const existing = await this.findById(id);

    if (
      currentUser &&
      currentUser.role !== Role.Admin &&
      existing.authorUsername !== currentUser.username
    ) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk menghapus quiz ini.',
      );
    }

    await this.prisma.quiz.delete({ where: { id } });
    return { message: 'Quiz berhasil dihapus.' };
  }

  async exportQuiz(idOrCode: string) {
    const quiz = await this.prisma.quiz.findFirst({
      where: {
        OR: [{ id: idOrCode }, { gameCode: idOrCode }],
      },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException('Quiz tidak ditemukan.');
    }

    return {
      format: 'QUIZRUSH_QUESTION_BANK',
      version: '2.0',
      exportedAt: new Date().toISOString(),
      title: quiz.title,
      subject: quiz.subject,
      schoolLevel: quiz.schoolLevel,
      mode: quiz.mode,
      visibility: quiz.visibility,
      banner: quiz.banner ?? null,
      latihanSettings: quiz.latihanSettings ?? undefined,
      ulanganSettings: quiz.ulanganSettings ?? undefined,
      questionsCount: quiz.questions.length,
      questions: quiz.questions.map((q) => ({
        type: q.type,
        prompt: q.prompt,
        ...(q.imageUrl ? { imageUrl: q.imageUrl } : {}),
        options: q.type === 'PG' ? toStringArray(q.options) : ['', '', '', ''],
        correctOptionIndex: q.type === 'PG' ? (q.correctOptionIndex ?? 0) : 0,
        referenceKeywords: q.type === 'Esai' ? toStringArray(q.referenceKeywords) : [],
        keywordMatchMode: q.type === 'Esai' ? q.keywordMatchMode : 'any',
        essaySampleAnswer:
          q.type === 'Esai' ? q.essaySampleAnswer || '' : undefined,
        timeLimitSeconds: q.timeLimitSeconds,
        miniGameId: q.miniGameId || 'auto',
      })),
    };
  }

  async importQuestions(
    id: string,
    dto: ImportQuestionsDto,
    currentUser?: AuthUserPayload,
  ) {
    const existing = await this.findById(id);

    if (
      currentUser &&
      currentUser.role !== Role.Admin &&
      existing.authorUsername !== currentUser.username
    ) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengimpor soal ke quiz ini.',
      );
    }

    const existingLatihan =
      (existing.latihanSettings as Record<string, any> | null) ?? undefined;
    const fallbackQuestionSeconds = Math.max(
      5,
      Number(existingLatihan?.defaultQuestionSeconds) || 30,
    );

    const startOrderIndex = dto.replace ? 0 : existing.questions.length;
    const sanitized = this.sanitizeQuestions(
      dto.questions,
      existing.mode,
      fallbackQuestionSeconds,
      startOrderIndex,
    );

    return this.prisma.quiz.update({
      where: { id },
      data: {
        questions: dto.replace
          ? { deleteMany: {}, create: sanitized }
          : { create: sanitized },
      },
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
      },
    });
  }
}
