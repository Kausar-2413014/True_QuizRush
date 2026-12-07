import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

const DATA_DIR = path.resolve(__dirname, '../../data');

function readJsonFile<T>(fileName: string): T[] {
  const filePath = path.join(DATA_DIR, fileName);
  if (!fs.existsSync(filePath)) {
    console.warn(`! Skipping ${fileName} (file not found at ${filePath})`);
    return [];
  }
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) {
    return [];
  }
  return JSON.parse(raw) as T[];
}

function parseDueDate(dueDate?: string | null, dueTime?: string | null): Date | null {
  if (!dueDate) return null;
  const isoCandidate = dueTime ? `${dueDate}T${dueTime}:00` : dueDate;
  const parsed = new Date(isoCandidate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function extractSerializedAttachments(files: unknown): string[] {
  if (!Array.isArray(files)) return [];
  return files
    .map((item) => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object' && 'url' in item && typeof item.url === 'string') {
        return JSON.stringify({
          name: (item as { name?: string }).name || path.basename(item.url) || 'file',
          url: item.url,
          type: (item as { type?: string }).type || 'application/octet-stream',
          size: (item as { size?: number }).size,
        });
      }
      return null;
    })
    .filter((entry): entry is string => Boolean(entry));
}

function toJsonInput(value: unknown): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput {
  if (value === null || value === undefined) {
    return Prisma.DbNull;
  }
  return value as Prisma.InputJsonValue;
}

async function migrateUsers() {
  console.log('Migrating users...');
  const users = readJsonFile<any>('users.json');

  for (const user of users) {
    const hashedPassword = await bcrypt.hash(String(user.password), 10);

    await prisma.user.upsert({
      where: { username: user.username },
      update: {
        password: hashedPassword,
        name: user.name,
        email: user.email ?? null,
        role: user.role,
        schoolLevel: user.schoolLevel,
        coins: user.coins ?? 0,
      },
      create: {
        username: user.username,
        password: hashedPassword,
        name: user.name,
        email: user.email ?? null,
        role: user.role,
        schoolLevel: user.schoolLevel,
        coins: user.coins ?? 0,
      },
    });
  }

  console.log(`✓ Migrated ${users.length} users`);
}

async function migrateQuizzes() {
  console.log('Migrating quizzes...');
  const quizzes = readJsonFile<any>('quizzes.json');

  for (const quiz of quizzes) {
    const createdQuiz = await prisma.quiz.upsert({
      where: { gameCode: quiz.gameCode },
      update: {
        title: quiz.title,
        subject: quiz.subject,
        schoolLevel: quiz.schoolLevel,
        mode: quiz.mode,
        authorUsername: quiz.authorUsername,
        authorName: quiz.authorName,
        authorRole: quiz.authorRole,
        latihanSettings: toJsonInput(quiz.latihanSettings),
        ulanganSettings: toJsonInput(quiz.ulanganSettings),
      },
      create: {
        ...(quiz.id ? { id: quiz.id } : {}),
        gameCode: quiz.gameCode,
        title: quiz.title,
        subject: quiz.subject,
        schoolLevel: quiz.schoolLevel,
        mode: quiz.mode,
        authorUsername: quiz.authorUsername,
        authorName: quiz.authorName,
        authorRole: quiz.authorRole,
        latihanSettings: toJsonInput(quiz.latihanSettings),
        ulanganSettings: toJsonInput(quiz.ulanganSettings),
        createdAt: quiz.createdAt ? new Date(quiz.createdAt) : new Date(),
      },
    });

    const questions = Array.isArray(quiz.questions) ? quiz.questions : [];
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const questionData = {
        quizId: createdQuiz.id,
        type: q.type,
        prompt: q.prompt,
        options: Array.isArray(q.options) ? q.options : [],
        correctOptionIndex: q.correctOptionIndex ?? null,
        referenceKeywords: Array.isArray(q.referenceKeywords) ? q.referenceKeywords : [],
        keywordMatchMode: q.keywordMatchMode || 'any',
        essaySampleAnswer: q.essaySampleAnswer ?? null,
        timeLimitSeconds: q.timeLimitSeconds ?? 30,
        basePoints: q.basePoints ?? null,
        miniGameId: q.miniGameId ?? null,
        orderIndex: i,
      };

      if (q.id) {
        await prisma.quizQuestion.upsert({
          where: { id: q.id },
          update: questionData,
          create: {
            id: q.id,
            ...questionData,
          },
        });
      } else {
        await prisma.quizQuestion.create({ data: questionData });
      }
    }
  }

  console.log(`✓ Migrated ${quizzes.length} quizzes`);
}

async function upsertClassContent(content: any, defaultClassId?: string) {
  const classId = content.classId ?? defaultClassId;
  if (!classId) return null;

  const teacherFiles = content.fileUrl
    ? [
        JSON.stringify({
          name: content.fileName || path.basename(content.fileUrl) || 'Lampiran File',
          url: content.fileUrl,
          type: content.fileType || 'application/octet-stream',
        }),
      ]
    : extractSerializedAttachments(content.teacherFiles ?? content.attachments);

  const linkUrl = content.linkUrl ?? content.attachmentNote ?? null;
  const dueDate = parseDueDate(content.dueDate, content.dueTime);
  const publishGradeImmediately = Boolean(
    content.publishGradeImmediately ?? content.isGradePublished ?? false,
  );

  let linkedQuizCode: string | null = content.linkedQuizCode ?? null;
  if (linkedQuizCode) {
    const quizExists = await prisma.quiz.findUnique({
      where: { gameCode: linkedQuizCode },
      select: { gameCode: true },
    });
    if (!quizExists) {
      linkedQuizCode = null;
    }
  }

  const contentData = {
    classId,
    type: content.type,
    title: content.title,
    description: content.description ?? '',
    linkUrl,
    teacherFiles,
    dueDate,
    allowLateSubmission: Boolean(content.allowLateSubmission ?? false),
    linkedQuizCode,
    publishGradeImmediately,
    classComments: toJsonInput(content.classComments),
  };

  return prisma.classContent.upsert({
    where: { id: content.id },
    update: contentData,
    create: {
      id: content.id,
      ...contentData,
      createdAt: content.createdAt ? new Date(content.createdAt) : new Date(),
    },
  });
}

async function migrateClasses() {
  console.log('Migrating classes...');
  const classes = readJsonFile<any>('classes.json');

  for (const cls of classes) {
    const createdClass = await prisma.class.upsert({
      where: { code: cls.code },
      update: {
        name: cls.name,
        subject: cls.subject,
        schoolLevel: cls.schoolLevel,
        teacherUsername: cls.teacherUsername,
        teacherName: cls.teacherName,
        bannerTheme: cls.bannerTheme,
      },
      create: {
        ...(cls.id ? { id: cls.id } : {}),
        code: cls.code,
        name: cls.name,
        subject: cls.subject,
        schoolLevel: cls.schoolLevel,
        teacherUsername: cls.teacherUsername,
        teacherName: cls.teacherName,
        bannerTheme: cls.bannerTheme,
        createdAt: cls.createdAt ? new Date(cls.createdAt) : new Date(),
      },
    });

    for (const studentUsername of cls.students || []) {
      await prisma.classStudent.upsert({
        where: {
          classId_studentUsername: {
            classId: createdClass.id,
            studentUsername,
          },
        },
        update: {},
        create: {
          classId: createdClass.id,
          studentUsername,
        },
      });
    }

    for (const content of cls.contents || []) {
      await upsertClassContent(content, createdClass.id);
    }
  }

  console.log(`✓ Migrated ${classes.length} classes`);
}

async function migrateClassContents() {
  console.log('Migrating class contents and submissions...');
  const contents = readJsonFile<any>('class_contents.json');
  let submissionCount = 0;

  for (const content of contents) {
    const savedContent = await upsertClassContent(content);
    if (!savedContent) continue;

    for (const sub of content.submissions || []) {
      const matchingPrivateComments = Array.isArray(content.privateComments)
        ? content.privateComments.filter(
            (pc: any) => pc.studentUsername === sub.studentUsername,
          )
        : [];
      const latestPrivateText =
        sub.privateComment ??
        (matchingPrivateComments.length > 0
          ? matchingPrivateComments[matchingPrivateComments.length - 1].message
          : null);

      const submissionData = {
        studentName: sub.studentName,
        files: extractSerializedAttachments(sub.files),
        note: sub.note ?? null,
        submittedAt: sub.submittedAt ? new Date(sub.submittedAt) : new Date(),
        status: sub.status ?? 'submitted',
        essayAnswers: toJsonInput(sub.essayAnswers),
        grade: sub.grade ?? null,
        gradeComment: sub.gradeComment ?? sub.feedback ?? null,
        privateComment: latestPrivateText,
        privateComments: toJsonInput(
          matchingPrivateComments.length > 0 ? matchingPrivateComments : sub.privateComments,
        ),
        quizCode: sub.quizCode ?? sub.quizResult?.quizCode ?? null,
        quizTitle: sub.quizTitle ?? sub.quizResult?.quizTitle ?? null,
        correctCount: sub.correctCount ?? sub.quizResult?.correctCount ?? null,
        totalQuestions: sub.totalQuestions ?? sub.quizResult?.totalQuestions ?? null,
      };

      await prisma.classSubmission.upsert({
        where: {
          contentId_studentUsername: {
            contentId: savedContent.id,
            studentUsername: sub.studentUsername,
          },
        },
        update: submissionData,
        create: {
          contentId: savedContent.id,
          studentUsername: sub.studentUsername,
          ...submissionData,
        },
      });
      submissionCount++;
    }
  }

  console.log(`✓ Migrated ${contents.length} class contents and ${submissionCount} submissions`);
}

async function migrateAchievements() {
  console.log('Migrating achievements...');
  const achievements = readJsonFile<any>('achievements.json');
  let txCount = 0;

  for (const ach of achievements) {
    const achievementData = {
      extraXp: ach.extraXp ?? 0,
      claimedChallengeIds: ach.claimedChallengeIds || [],
      redeemedItems: ach.redeemedItems || [],
      dailyClaims: ach.activity?.dailyClaims ?? 0,
      lastDailyClaimDate: ach.lastDailyClaimDate ?? null,
      readMaterialIds: ach.activity?.readMaterialIds || [],
      joinedGameCodes: ach.activity?.joinedGameCodes || [],
      activeDates: ach.activity?.activeDates || [],
      quizzesCreated: ach.activity?.quizzesCreated ?? 0,
      gamesJoined: ach.activity?.gamesJoined ?? 0,
      shopInventory: toJsonInput(ach.shopInventory),
    };

    await prisma.achievement.upsert({
      where: { username: ach.username },
      update: achievementData,
      create: {
        username: ach.username,
        ...achievementData,
      },
    });

    for (const tx of ach.shopTransactions || []) {
      const txData = {
        username: ach.username,
        itemId: tx.itemId,
        itemName: tx.itemName,
        quantity: tx.quantity ?? 1,
        totalCost: tx.totalCost ?? tx.cost ?? 0,
        transactionType: tx.transactionType ?? tx.type ?? 'purchase',
        createdAt: new Date(tx.purchasedAt ?? tx.timestamp ?? Date.now()),
      };

      if (tx.id) {
        await prisma.shopTransaction.upsert({
          where: { id: tx.id },
          update: txData,
          create: {
            id: tx.id,
            ...txData,
          },
        });
      } else {
        await prisma.shopTransaction.create({ data: txData });
      }
      txCount++;
    }
  }

  console.log(`✓ Migrated ${achievements.length} achievements and ${txCount} shop transactions`);
}

async function migrateQuizAttempts() {
  console.log('Migrating quiz attempts...');
  const attempts = readJsonFile<any>('quiz_attempts.json');
  let migratedCount = 0;

  for (const attempt of attempts) {
    const quiz = await prisma.quiz.findFirst({
      where: {
        OR: [{ id: attempt.quizId }, { gameCode: attempt.gameCode }],
      },
      select: { id: true },
    });

    if (!quiz) {
      console.warn(
        `! Skipping attempt ${attempt.id}: referenced quiz (${attempt.quizId} / ${attempt.gameCode}) not found`,
      );
      continue;
    }

    const recordData = {
      username: attempt.username,
      quizId: quiz.id,
      gameCode: attempt.gameCode,
      quizTitle: attempt.quizTitle,
      subject: attempt.subject,
      quizSchoolLevel: attempt.quizSchoolLevel,
      mode: attempt.mode,
      correctCount: attempt.correctCount,
      totalQuestions: attempt.totalQuestions,
      score: attempt.score,
      earnedPoints: attempt.earnedPoints,
      durationSeconds: attempt.durationSeconds ?? null,
      classId: attempt.classId ?? null,
      contentId: attempt.contentId ?? null,
      createdAt: attempt.completedAt ? new Date(attempt.completedAt) : new Date(),
    };

    if (attempt.id) {
      await prisma.progressRecord.upsert({
        where: { id: attempt.id },
        update: recordData,
        create: {
          id: attempt.id,
          ...recordData,
        },
      });
    } else {
      await prisma.progressRecord.create({ data: recordData });
    }
    migratedCount++;
  }

  console.log(`✓ Migrated ${migratedCount} quiz attempts`);
}

async function migratePasswordResetTokens() {
  console.log('Migrating password reset tokens...');
  const tokens = readJsonFile<any>('password_reset_tokens.json');

  for (const item of tokens) {
    const tokenData = {
      username: item.username,
      token: item.token,
      expiresAt: new Date(item.expiresAt),
      createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
    };

    await prisma.passwordResetToken.upsert({
      where: { token: item.token },
      update: tokenData,
      create: {
        ...(item.id ? { id: item.id } : {}),
        ...tokenData,
      },
    });
  }

  console.log(`✓ Migrated ${tokens.length} password reset tokens`);
}

async function main() {
  try {
    console.log('Starting data migration...\n');

    await migrateUsers();
    await migrateQuizzes();
    await migrateClasses();
    await migrateClassContents();
    await migrateAchievements();
    await migrateQuizAttempts();
    await migratePasswordResetTokens();

    console.log('\n✓ Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
