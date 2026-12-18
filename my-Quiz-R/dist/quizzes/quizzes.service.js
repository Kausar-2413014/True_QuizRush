"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuizzesService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let QuizzesService = class QuizzesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async generateUniqueGameCode() {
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
    sanitizeQuestions(questions, safeMode, defaultQuestionSeconds, startOrderIndex = 0) {
        return questions.map((q, idx) => {
            const parsedSec = Number(q.timeLimitSeconds);
            const safeQuestionSeconds = Number.isFinite(parsedSec) && parsedSec >= 5
                ? parsedSec
                : defaultQuestionSeconds;
            const options = Array.isArray(q.options) && q.options.length === 4
                ? [
                    String(q.options[0] || ''),
                    String(q.options[1] || ''),
                    String(q.options[2] || ''),
                    String(q.options[3] || ''),
                ]
                : ['', '', '', ''];
            const correctOptionIndex = typeof q.correctOptionIndex === 'number' &&
                q.correctOptionIndex >= 0 &&
                q.correctOptionIndex <= 3
                ? q.correctOptionIndex
                : 0;
            const referenceKeywords = Array.isArray(q.referenceKeywords)
                ? q.referenceKeywords.map((k) => String(k).trim()).filter(Boolean)
                : [];
            const keywordMatchMode = q.keywordMatchMode === client_1.KeywordMatchMode.all ||
                q.keywordMatchMode === client_1.KeywordMatchMode.proportional
                ? q.keywordMatchMode
                : client_1.KeywordMatchMode.any;
            const normalizedImageUrl = typeof q.imageUrl === 'string' && q.imageUrl.trim()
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
                basePoints: safeMode === client_1.QuizMode.Latihan ? (q.basePoints ?? 100) : 0,
                miniGameId: q.miniGameId || 'auto',
                orderIndex: startOrderIndex + idx,
            };
        });
    }
    sanitizeLatihanSettings(settings, fallbackQuestionSeconds) {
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
            miniGameMode: settings?.miniGameMode === 'per_question' ||
                settings?.miniGameMode === 'manual_per_question'
                ? 'per_question'
                : 'random_pool',
            disabledMiniGameIds: Array.isArray(settings?.disabledMiniGameIds)
                ? settings.disabledMiniGameIds
                : [],
        };
    }
    sanitizeUlanganSettings(settings) {
        return {
            totalQuizMinutes: Math.max(5, Number(settings?.totalQuizMinutes) || 45),
            powerUpsEnabled: false,
            allowSkipQuestion: Boolean(settings?.allowSkipQuestion ?? true),
            allowDoubtfulMark: Boolean(settings?.allowDoubtfulMark ?? true),
            allowStudentViewGradeAfterFinish: Boolean(settings?.allowStudentViewGradeAfterFinish ?? false),
            hasPoints: false,
            hasGrade: true,
        };
    }
    async findAll(query) {
        const where = {};
        if (query?.author) {
            where.authorUsername = {
                equals: query.author.trim(),
                mode: 'insensitive',
            };
        }
        if (query?.schoolLevel &&
            Object.values(client_1.SchoolLevel).includes(query.schoolLevel.toUpperCase())) {
            where.schoolLevel =
                query.schoolLevel.toUpperCase();
        }
        if (query?.mode && ['Latihan', 'Ulangan'].includes(query.mode)) {
            where.mode = query.mode;
        }
        if (query?.search?.trim()) {
            const searchTerm = query.search.trim();
            where.OR = [
                { title: { contains: searchTerm, mode: 'insensitive' } },
                { subject: { contains: searchTerm, mode: 'insensitive' } },
                { gameCode: { contains: searchTerm } },
                { authorName: { contains: searchTerm, mode: 'insensitive' } },
                { authorUsername: { contains: searchTerm, mode: 'insensitive' } },
            ];
        }
        return this.prisma.quiz.findMany({
            where,
            include: {
                questions: {
                    orderBy: { orderIndex: 'asc' },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findByCode(gameCode) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { gameCode: gameCode.trim() },
            include: {
                questions: {
                    orderBy: { orderIndex: 'asc' },
                },
            },
        });
        if (!quiz) {
            throw new common_1.NotFoundException(`Kode Quiz "${gameCode}" tidak ditemukan.`);
        }
        return quiz;
    }
    async findById(id) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { id },
            include: {
                questions: {
                    orderBy: { orderIndex: 'asc' },
                },
            },
        });
        if (!quiz) {
            throw new common_1.NotFoundException('Quiz tidak ditemukan.');
        }
        return quiz;
    }
    async create(createQuizDto, currentUser) {
        const authorUsername = currentUser?.username || createQuizDto.authorUsername;
        if (!authorUsername) {
            throw new common_1.NotFoundException('Data pembuat quiz tidak ditemukan.');
        }
        const dbAuthor = await this.prisma.user.findUnique({
            where: { username: authorUsername },
            select: { username: true, name: true, role: true },
        });
        const authorName = dbAuthor?.name || currentUser?.name || createQuizDto.authorName || authorUsername;
        const rawRole = dbAuthor?.role || currentUser?.role || createQuizDto.authorRole;
        const authorRole = rawRole === client_1.Role.Admin
            ? client_1.Role.Admin
            : rawRole === client_1.Role.Teacher
                ? client_1.Role.Teacher
                : client_1.Role.Student;
        const canCreateUlangan = authorRole === client_1.Role.Teacher || authorRole === client_1.Role.Admin;
        const safeMode = createQuizDto.mode === client_1.QuizMode.Ulangan && canCreateUlangan
            ? client_1.QuizMode.Ulangan
            : client_1.QuizMode.Latihan;
        const fallbackQuestionSeconds = Math.max(5, Number(createQuizDto.latihanSettings?.defaultQuestionSeconds) || 30);
        const gameCode = await this.generateUniqueGameCode();
        const sanitizedQuestions = this.sanitizeQuestions(createQuizDto.questions, safeMode, fallbackQuestionSeconds);
        return this.prisma.quiz.create({
            data: {
                gameCode,
                title: createQuizDto.title.trim(),
                subject: createQuizDto.subject.trim(),
                schoolLevel: createQuizDto.schoolLevel,
                mode: safeMode,
                authorUsername,
                authorName,
                authorRole,
                latihanSettings: safeMode === client_1.QuizMode.Latihan
                    ? this.sanitizeLatihanSettings(createQuizDto.latihanSettings, fallbackQuestionSeconds)
                    : client_1.Prisma.DbNull,
                ulanganSettings: safeMode === client_1.QuizMode.Ulangan
                    ? this.sanitizeUlanganSettings(createQuizDto.ulanganSettings)
                    : client_1.Prisma.DbNull,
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
    async update(id, updateQuizDto, currentUser) {
        const existing = await this.findById(id);
        if (currentUser &&
            currentUser.role !== client_1.Role.Admin &&
            existing.authorUsername !== currentUser.username) {
            throw new common_1.ForbiddenException('Anda tidak memiliki izin untuk mengubah quiz ini.');
        }
        const safeMode = updateQuizDto.mode === client_1.QuizMode.Ulangan &&
            (existing.authorRole === client_1.Role.Teacher ||
                existing.authorRole === client_1.Role.Admin ||
                currentUser?.role === client_1.Role.Admin)
            ? client_1.QuizMode.Ulangan
            : updateQuizDto.mode === client_1.QuizMode.Latihan
                ? client_1.QuizMode.Latihan
                : existing.mode;
        const existingLatihan = existing.latihanSettings ?? undefined;
        const fallbackQuestionSeconds = Math.max(5, Number(updateQuizDto.latihanSettings?.defaultQuestionSeconds ??
            existingLatihan?.defaultQuestionSeconds) || 30);
        const updateData = {
            ...(updateQuizDto.title ? { title: updateQuizDto.title.trim() } : {}),
            ...(updateQuizDto.subject
                ? { subject: updateQuizDto.subject.trim() }
                : {}),
            ...(updateQuizDto.schoolLevel
                ? { schoolLevel: updateQuizDto.schoolLevel }
                : {}),
            mode: safeMode,
        };
        if (safeMode === client_1.QuizMode.Latihan) {
            if (updateQuizDto.latihanSettings) {
                updateData.latihanSettings = this.sanitizeLatihanSettings(updateQuizDto.latihanSettings, fallbackQuestionSeconds);
            }
            if (existing.mode !== client_1.QuizMode.Latihan) {
                updateData.ulanganSettings = client_1.Prisma.DbNull;
            }
        }
        else if (safeMode === client_1.QuizMode.Ulangan) {
            if (updateQuizDto.ulanganSettings) {
                updateData.ulanganSettings = this.sanitizeUlanganSettings(updateQuizDto.ulanganSettings);
            }
            if (existing.mode !== client_1.QuizMode.Ulangan) {
                updateData.latihanSettings = client_1.Prisma.DbNull;
            }
        }
        if (updateQuizDto.questions) {
            const sanitizedQuestions = this.sanitizeQuestions(updateQuizDto.questions, safeMode, fallbackQuestionSeconds);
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
    async delete(id, currentUser) {
        const existing = await this.findById(id);
        if (currentUser &&
            currentUser.role !== client_1.Role.Admin &&
            existing.authorUsername !== currentUser.username) {
            throw new common_1.ForbiddenException('Anda tidak memiliki izin untuk menghapus quiz ini.');
        }
        await this.prisma.quiz.delete({ where: { id } });
        return { message: 'Quiz berhasil dihapus.' };
    }
    async exportQuiz(idOrCode) {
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
            throw new common_1.NotFoundException('Quiz tidak ditemukan.');
        }
        return {
            format: 'QUIZRUSH_QUESTION_BANK',
            version: '1.0',
            exportedAt: new Date().toISOString(),
            title: quiz.title,
            subject: quiz.subject,
            questionsCount: quiz.questions.length,
            questions: quiz.questions.map((q) => ({
                type: q.type,
                prompt: q.prompt,
                ...(q.imageUrl ? { imageUrl: q.imageUrl } : {}),
                options: q.type === 'PG' ? q.options : ['', '', '', ''],
                correctOptionIndex: q.type === 'PG' ? (q.correctOptionIndex ?? 0) : 0,
                referenceKeywords: q.type === 'Esai' ? q.referenceKeywords : [],
                keywordMatchMode: q.type === 'Esai' ? q.keywordMatchMode : 'any',
                essaySampleAnswer: q.type === 'Esai' ? q.essaySampleAnswer || '' : undefined,
                timeLimitSeconds: q.timeLimitSeconds,
                miniGameId: q.miniGameId || 'auto',
            })),
        };
    }
    async importQuestions(id, dto, currentUser) {
        const existing = await this.findById(id);
        if (currentUser &&
            currentUser.role !== client_1.Role.Admin &&
            existing.authorUsername !== currentUser.username) {
            throw new common_1.ForbiddenException('Anda tidak memiliki izin untuk mengimpor soal ke quiz ini.');
        }
        const existingLatihan = existing.latihanSettings ?? undefined;
        const fallbackQuestionSeconds = Math.max(5, Number(existingLatihan?.defaultQuestionSeconds) || 30);
        const startOrderIndex = dto.replace ? 0 : existing.questions.length;
        const sanitized = this.sanitizeQuestions(dto.questions, existing.mode, fallbackQuestionSeconds, startOrderIndex);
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
};
exports.QuizzesService = QuizzesService;
exports.QuizzesService = QuizzesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], QuizzesService);
