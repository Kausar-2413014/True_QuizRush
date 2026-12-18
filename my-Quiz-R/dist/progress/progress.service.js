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
exports.ProgressService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let ProgressService = class ProgressService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async buildQuizLatihanLeaderboard(quiz, currentUsername) {
        const records = await this.prisma.progressRecord.findMany({
            where: {
                quizId: quiz.id,
                mode: client_1.QuizMode.Latihan,
            },
            include: {
                user: {
                    select: {
                        username: true,
                        name: true,
                        role: true,
                        schoolLevel: true,
                        avatarUrl: true,
                        isBanned: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
        });
        // Hanya submit PERTAMA per akun yang masuk ke leaderboard.
        // Jika akun yang sama mengulang quiz ini, percobaan ke-2 dst tidak masuk leaderboard.
        const seenUsernames = new Set();
        const attemptCountByUser = new Map();
        const firstSubmissions = [];
        for (const r of records) {
            attemptCountByUser.set(r.username, (attemptCountByUser.get(r.username) || 0) + 1);
            if (r.user?.isBanned)
                continue;
            if (seenUsernames.has(r.username))
                continue;
            seenUsernames.add(r.username);
            const accuracyPercent = r.totalQuestions > 0
                ? Math.round((r.correctCount / r.totalQuestions) * 100)
                : 0;
            firstSubmissions.push({
                ...r,
                accuracyPercent,
            });
        }
        firstSubmissions.sort((a, b) => {
            if (b.earnedPoints !== a.earnedPoints) {
                return b.earnedPoints - a.earnedPoints;
            }
            if (b.score !== a.score) {
                return b.score - a.score;
            }
            const durA = a.durationSeconds ?? Number.MAX_SAFE_INTEGER;
            const durB = b.durationSeconds ?? Number.MAX_SAFE_INTEGER;
            if (durA !== durB) {
                return durA - durB;
            }
            return a.createdAt.getTime() - b.createdAt.getTime();
        });
        const entries = firstSubmissions.map((item, idx) => ({
            rank: idx + 1,
            username: item.username,
            name: item.user?.name || item.username,
            role: item.user?.role || 'Student',
            schoolLevel: item.user?.schoolLevel || item.quizSchoolLevel,
            avatarUrl: item.user?.avatarUrl ?? null,
            earnedPoints: item.earnedPoints,
            score: item.score,
            accuracyPercent: item.accuracyPercent,
            correctCount: item.correctCount,
            totalQuestions: item.totalQuestions,
            durationSeconds: item.durationSeconds ?? undefined,
            completedAt: item.createdAt.toISOString(),
            isCurrentUser: item.username === currentUsername,
        }));
        const currentUserEntry = entries.find((e) => e.isCurrentUser) ?? null;
        const userAttemptCount = attemptCountByUser.get(currentUsername) || 0;
        return {
            quizId: quiz.id,
            gameCode: quiz.gameCode,
            quizTitle: quiz.title,
            subject: quiz.subject,
            totalParticipants: entries.length,
            userAttemptCount,
            currentUserRank: currentUserEntry?.rank ?? null,
            currentUserEntry,
            entries,
        };
    }
    async getQuizLatihanLeaderboard(quizIdOrCode, currentUsername) {
        const cleanParam = String(quizIdOrCode || '').trim();
        const quiz = await this.prisma.quiz.findFirst({
            where: {
                OR: [{ id: cleanParam }, { gameCode: cleanParam }],
            },
            select: {
                id: true,
                gameCode: true,
                title: true,
                subject: true,
                mode: true,
            },
        });
        if (!quiz) {
            throw new common_1.NotFoundException('Quiz tidak ditemukan.');
        }
        if (quiz.mode !== client_1.QuizMode.Latihan) {
            throw new common_1.ForbiddenException('Leaderboard hanya tersedia untuk Quiz Latihan.');
        }
        const userAttemptCount = await this.prisma.progressRecord.count({
            where: {
                username: currentUsername,
                quizId: quiz.id,
                mode: client_1.QuizMode.Latihan,
            },
        });
        if (userAttemptCount === 0) {
            throw new common_1.ForbiddenException('Selesaikan dan submit Quiz Latihan ini terlebih dahulu untuk melihat Leaderboard.');
        }
        return this.buildQuizLatihanLeaderboard(quiz, currentUsername);
    }
    async recordProgress(username, dto) {
        const user = await this.prisma.user.findUnique({
            where: { username },
            select: { username: true, name: true, schoolLevel: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('Akun tidak ditemukan.');
        }
        const quiz = await this.prisma.quiz.findFirst({
            where: {
                OR: [
                    ...(dto.quizId ? [{ id: dto.quizId }] : []),
                    { gameCode: dto.gameCode },
                ],
            },
        });
        if (!quiz) {
            throw new common_1.NotFoundException(`Quiz dengan kode ${dto.gameCode} tidak ditemukan.`);
        }
        const totalQuestions = Math.max(1, Number(dto.totalQuestions) || 1);
        const correctCount = Math.max(0, Math.min(totalQuestions, Number(dto.correctCount) || 0));
        const accuracyPercent = Math.round((correctCount / totalQuestions) * 100);
        const clampedScore = Math.max(0, Math.min(100, Math.round(Number(dto.score ?? accuracyPercent) || 0)));
        const safeEarnedPoints = Math.max(0, Math.round(Number(dto.earnedPoints || 0)));
        const effectiveMode = dto.mode || quiz.mode;
        // Cek jumlah percobaan sebelumnya untuk memastikan hanya submit pertama yang masuk Leaderboard
        const previousLatihanCount = effectiveMode === client_1.QuizMode.Latihan
            ? await this.prisma.progressRecord.count({
                where: {
                    username,
                    quizId: quiz.id,
                    mode: client_1.QuizMode.Latihan,
                },
            })
            : 0;
        const created = await this.prisma.progressRecord.create({
            data: {
                username,
                quizId: quiz.id,
                gameCode: quiz.gameCode,
                quizTitle: dto.quizTitle || quiz.title,
                subject: dto.subject || quiz.subject,
                quizSchoolLevel: dto.quizSchoolLevel || quiz.schoolLevel,
                mode: effectiveMode,
                correctCount,
                totalQuestions,
                score: clampedScore,
                earnedPoints: safeEarnedPoints,
                durationSeconds: dto.durationSeconds ?? null,
                classId: dto.classId ?? null,
                contentId: dto.contentId ?? null,
            },
        });
        const today = new Date().toISOString().slice(0, 10);
        const achievement = await this.prisma.achievement.upsert({
            where: { username },
            update: {},
            create: { username },
        });
        const activeDates = achievement.activeDates.includes(today)
            ? achievement.activeDates
            : [...achievement.activeDates, today];
        const joinedGameCodes = achievement.joinedGameCodes.includes(quiz.gameCode)
            ? achievement.joinedGameCodes
            : [...achievement.joinedGameCodes, quiz.gameCode];
        const gamesJoined = achievement.joinedGameCodes.includes(quiz.gameCode)
            ? achievement.gamesJoined
            : achievement.gamesJoined + 1;
        await this.prisma.achievement.update({
            where: { username },
            data: { activeDates, joinedGameCodes, gamesJoined },
        });
        // Reward Koin untuk Mode Latihan:
        // Nilai 100 = 1000 Koin, Nilai 0 = 0 Koin (proporsional: nilai * 10)
        // + bonus 10% dari total koin jika Point > 3000
        // + sinkronisasi Power-Up 2x Koin dari Shop jika aktif
        let baseCoins = 0;
        let pointBonusCoins = 0;
        let pointBonusApplied = false;
        let doubleCoinsApplied = false;
        let coinsEarned = 0;
        if ((dto.mode || quiz.mode) === client_1.QuizMode.Latihan && clampedScore > 0) {
            baseCoins = Math.round(clampedScore * 10);
            const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
            const recentDoubleCoinUse = await this.prisma.shopTransaction.findFirst({
                where: {
                    username,
                    itemId: 'boost_double_coins',
                    transactionType: 'use',
                    createdAt: { gte: fiveMinutesAgo },
                },
                orderBy: { createdAt: 'desc' },
            });
            doubleCoinsApplied = Boolean(recentDoubleCoinUse);
            const subtotalCoins = doubleCoinsApplied ? baseCoins * 2 : baseCoins;
            if (safeEarnedPoints > 3000) {
                pointBonusCoins = Math.round(subtotalCoins * 0.1);
                pointBonusApplied = pointBonusCoins > 0;
            }
            coinsEarned = subtotalCoins + pointBonusCoins;
            if (coinsEarned > 0) {
                await this.prisma.user.update({
                    where: { username },
                    data: { coins: { increment: coinsEarned } },
                });
            }
        }
        const attemptNumber = effectiveMode === client_1.QuizMode.Latihan ? previousLatihanCount + 1 : 1;
        const isFirstSubmission = effectiveMode === client_1.QuizMode.Latihan && previousLatihanCount === 0;
        const leaderboard = effectiveMode === client_1.QuizMode.Latihan
            ? await this.buildQuizLatihanLeaderboard(quiz, username)
            : null;
        return {
            message: 'Progress quiz berhasil disimpan.',
            coinsEarned,
            baseCoins,
            pointBonusCoins,
            pointBonusApplied,
            doubleCoinsApplied,
            attemptNumber,
            isFirstSubmission,
            enteredLeaderboard: isFirstSubmission,
            leaderboard,
            attempt: {
                id: created.id,
                username: created.username,
                studentName: user.name,
                studentSchoolLevel: user.schoolLevel,
                quizId: created.quizId,
                gameCode: created.gameCode,
                quizTitle: created.quizTitle,
                subject: created.subject,
                quizSchoolLevel: created.quizSchoolLevel,
                mode: created.mode,
                correctCount: created.correctCount,
                totalQuestions: created.totalQuestions,
                accuracyPercent,
                score: created.score,
                earnedPoints: created.earnedPoints,
                durationSeconds: created.durationSeconds ?? undefined,
                classId: created.classId ?? undefined,
                contentId: created.contentId ?? undefined,
                completedAt: created.createdAt.toISOString(),
            },
        };
    }
    async getProgressHistory(username, levelParam = 'ALL') {
        const user = await this.prisma.user.findUnique({
            where: { username },
            select: {
                name: true,
                username: true,
                role: true,
                schoolLevel: true,
                avatarUrl: true,
                coins: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Akun tidak ditemukan.');
        }
        const ALL_LEVELS = [
            'SD',
            'SMP',
            'SMA',
            'PERGURUAN_TINGGI',
            'PUBLIC',
        ];
        const lockedLevel = user.schoolLevel;
        const normalizedParam = String(levelParam || 'ALL')
            .trim()
            .toUpperCase();
        const selectedLevel = ALL_LEVELS.includes(normalizedParam)
            ? normalizedParam
            : 'ALL';
        const [records, dailyAttempts, achievement, relevantClasses, allQuizzes,] = await Promise.all([
            this.prisma.progressRecord.findMany({
                where: { username },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.dailyChallengeAttempt.findMany({
                where: { username },
                orderBy: { completedAt: 'desc' },
            }),
            this.prisma.achievement.findUnique({
                where: { username },
            }),
            this.prisma.class.findMany({
                where: user.role === 'Teacher'
                    ? {
                        OR: [
                            { teacherUsername: username },
                            { students: { some: { studentUsername: username } } },
                        ],
                    }
                    : {
                        students: { some: { studentUsername: username } },
                    },
                include: {
                    contents: {
                        include: {
                            linkedQuiz: {
                                include: { questions: { select: { id: true } } },
                            },
                            submissions: {
                                where: { studentUsername: username },
                            },
                        },
                        orderBy: { createdAt: 'desc' },
                    },
                },
            }),
            this.prisma.quiz.findMany({
                include: { questions: { select: { id: true } } },
                orderBy: { createdAt: 'desc' },
            }),
        ]);
        const quizByCode = new Map(allQuizzes.map((q) => [q.gameCode, q]));
        const quizById = new Map(allQuizzes.map((q) => [q.id, q]));
        const classById = new Map(relevantClasses.map((c) => [c.id, c]));
        const userAttempts = records.map((r) => {
            const cls = r.classId ? classById.get(r.classId) : undefined;
            const liveQuiz = quizById.get(r.quizId) || quizByCode.get(r.gameCode);
            const accuracyPercent = r.totalQuestions > 0
                ? Math.round((r.correctCount / r.totalQuestions) * 100)
                : 0;
            return {
                id: r.id,
                username: r.username,
                studentName: user.name,
                studentSchoolLevel: user.schoolLevel,
                quizId: liveQuiz?.id || r.quizId,
                gameCode: liveQuiz?.gameCode || r.gameCode,
                quizTitle: liveQuiz?.title || r.quizTitle,
                subject: liveQuiz?.subject || r.subject || 'Umum',
                quizSchoolLevel: liveQuiz?.schoolLevel || r.quizSchoolLevel,
                mode: r.mode,
                correctCount: r.correctCount,
                totalQuestions: r.totalQuestions,
                accuracyPercent,
                score: r.score,
                earnedPoints: r.earnedPoints,
                durationSeconds: r.durationSeconds ?? undefined,
                classId: r.classId ?? undefined,
                className: cls?.name,
                contentId: r.contentId ?? undefined,
                teacherUsername: cls?.teacherUsername,
                teacherName: cls?.teacherName,
                completedAt: r.createdAt.toISOString(),
                isDailyChallenge: false,
            };
        });
        const recordedContentIds = new Set(userAttempts.map((a) => a.contentId).filter(Boolean));
        for (const cls of relevantClasses) {
            for (const content of cls.contents) {
                if (recordedContentIds.has(content.id))
                    continue;
                const mySub = content.submissions.find((s) => s.studentUsername === username &&
                    s.status !== 'unsubmitted' &&
                    Boolean(s.quizCode));
                if (!mySub)
                    continue;
                const linkedQuiz = quizByCode.get(mySub.quizCode || content.linkedQuizCode || '');
                const totalQ = Math.max(1, Number(mySub.totalQuestions) || 1);
                const correctQ = Math.max(0, Number(mySub.correctCount) || 0);
                const accuracyPercent = Math.round((correctQ / totalQ) * 100);
                const gradeScore = Math.max(0, Math.min(100, Number(mySub.grade ?? accuracyPercent)));
                userAttempts.push({
                    id: `cls-attempt-${content.id}-${username}`,
                    username,
                    studentName: user.name,
                    studentSchoolLevel: user.schoolLevel,
                    quizId: linkedQuiz?.id || content.id,
                    gameCode: mySub.quizCode || content.linkedQuizCode || '-',
                    quizTitle: mySub.quizTitle || content.linkedQuiz?.title || content.title,
                    subject: linkedQuiz?.subject || cls.subject || 'Umum',
                    quizSchoolLevel: linkedQuiz?.schoolLevel || cls.schoolLevel || user.schoolLevel,
                    mode: linkedQuiz?.mode === client_1.QuizMode.Latihan
                        ? client_1.QuizMode.Latihan
                        : client_1.QuizMode.Ulangan,
                    correctCount: correctQ,
                    totalQuestions: totalQ,
                    accuracyPercent,
                    score: gradeScore,
                    earnedPoints: correctQ * 100,
                    durationSeconds: undefined,
                    classId: cls.id,
                    className: cls.name,
                    contentId: content.id,
                    teacherUsername: cls.teacherUsername,
                    teacherName: cls.teacherName,
                    completedAt: mySub.submittedAt.toISOString(),
                    isDailyChallenge: false,
                });
            }
        }
        // Gabungkan Tantangan Harian (DailyChallengeAttempt) agar tercatat di My Progress
        for (const dc of dailyAttempts) {
            const totalQ = Math.max(1, Number(dc.totalQuestions) || 1);
            const correctQ = Math.max(0, Math.min(totalQ, Number(dc.correctCount) || 0));
            const accuracyPercent = Math.round((correctQ / totalQ) * 100);
            userAttempts.push({
                id: `daily-${dc.id}`,
                username,
                studentName: user.name,
                studentSchoolLevel: user.schoolLevel,
                quizId: `daily-${dc.dateKey}`,
                gameCode: 'DAILY',
                quizTitle: `Tantangan Harian (${dc.dateKey})`,
                subject: 'Tantangan Harian',
                quizSchoolLevel: dc.schoolLevel,
                mode: client_1.QuizMode.Latihan,
                correctCount: correctQ,
                totalQuestions: totalQ,
                accuracyPercent,
                score: accuracyPercent,
                earnedPoints: correctQ * 100,
                durationSeconds: undefined,
                completedAt: dc.completedAt.toISOString(),
                isDailyChallenge: true,
            });
        }
        userAttempts.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
        // 2. Daftar terstruktur Kuis yang Diberikan Guru dari Kelas (untuk kontrol publikasi nilai ulangan)
        const unpublishedContentIds = new Set();
        const assignedQuizzes = relevantClasses.flatMap((cls) => cls.contents
            .filter((item) => Boolean(item.linkedQuizCode?.trim()))
            .map((item) => {
            const quizCode = String(item.linkedQuizCode || '').trim();
            const linkedQuiz = item.linkedQuiz || quizByCode.get(quizCode);
            const mySub = item.submissions.find((s) => s.studentUsername === username && s.status !== 'unsubmitted');
            const matchingAttempt = userAttempts.find((a) => a.contentId === item.id ||
                (a.classId === cls.id && a.gameCode === quizCode));
            const completed = Boolean(mySub || matchingAttempt);
            const totalQuestions = mySub?.totalQuestions ||
                matchingAttempt?.totalQuestions ||
                linkedQuiz?.questions.length ||
                0;
            const rawCorrectCount = mySub?.correctCount ?? matchingAttempt?.correctCount;
            const rawScore = mySub?.grade ?? matchingAttempt?.score ?? undefined;
            const rawAccuracyPercent = matchingAttempt?.accuracyPercent ??
                (rawCorrectCount !== undefined && totalQuestions > 0
                    ? Math.round((rawCorrectCount / totalQuestions) * 100)
                    : rawScore);
            const shouldHideGrade = user.role !== 'Teacher' && !item.publishGradeImmediately;
            if (shouldHideGrade) {
                unpublishedContentIds.add(item.id);
            }
            return {
                contentId: item.id,
                classId: cls.id,
                className: cls.name,
                classSchoolLevel: cls.schoolLevel,
                teacherUsername: cls.teacherUsername,
                teacherName: cls.teacherName,
                title: item.title,
                linkedQuizCode: quizCode,
                linkedQuizTitle: linkedQuiz?.title || item.title,
                subject: linkedQuiz?.subject || cls.subject || 'Umum',
                quizSchoolLevel: linkedQuiz?.schoolLevel || cls.schoolLevel,
                mode: linkedQuiz?.mode || client_1.QuizMode.Ulangan,
                totalQuestions,
                dueDate: item.dueDate
                    ? item.dueDate.toISOString().slice(0, 10)
                    : undefined,
                createdAt: item.createdAt.toISOString(),
                status: (completed ? 'completed' : 'pending'),
                correctCount: completed && !shouldHideGrade ? rawCorrectCount : undefined,
                score: completed && !shouldHideGrade ? rawScore : undefined,
                accuracyPercent: completed && !shouldHideGrade ? rawAccuracyPercent : undefined,
                submittedAt: completed
                    ? mySub?.submittedAt.toISOString() || matchingAttempt?.completedAt
                    : undefined,
                isGradePublished: item.publishGradeImmediately,
                playUrl: `/Play/${quizCode}?classId=${cls.id}&contentId=${item.id}`,
            };
        }));
        const visibleAttempts = userAttempts.filter((a) => !a.contentId || !unpublishedContentIds.has(a.contentId));
        // 3. Sinkronisasi SEMUA Kuis yang Tersedia di Sistem terhadap status pengerjaan user
        const assignedByCode = new Map();
        for (const aq of assignedQuizzes) {
            const list = assignedByCode.get(aq.linkedQuizCode) || [];
            list.push(aq);
            assignedByCode.set(aq.linkedQuizCode, list);
        }
        const availableQuizzes = allQuizzes.map((quiz) => {
            const matchingAll = userAttempts.filter((a) => !a.isDailyChallenge &&
                (a.quizId === quiz.id || a.gameCode === quiz.gameCode));
            const matchingVisible = visibleAttempts.filter((a) => !a.isDailyChallenge &&
                (a.quizId === quiz.id || a.gameCode === quiz.gameCode));
            const linkedAssignments = assignedByCode.get(quiz.gameCode) || [];
            const completedAssignment = linkedAssignments.find((aq) => aq.status === 'completed');
            const pendingAssignment = linkedAssignments.find((aq) => aq.status === 'pending');
            const isCompleted = matchingAll.length > 0 || Boolean(completedAssignment);
            const isGradePublished = !isCompleted ||
                matchingVisible.length > 0 ||
                Boolean(completedAssignment?.isGradePublished) ||
                user.role === 'Teacher';
            const bestScore = matchingVisible.length > 0
                ? Math.max(...matchingVisible.map((a) => a.accuracyPercent))
                : completedAssignment?.accuracyPercent ?? completedAssignment?.score;
            const latestVisible = matchingVisible[0];
            const latestAny = matchingAll[0];
            const playUrl = pendingAssignment
                ? pendingAssignment.playUrl
                : completedAssignment && !completedAssignment.isGradePublished
                    ? completedAssignment.playUrl
                    : `/Play/${quiz.gameCode}`;
            return {
                id: quiz.id,
                gameCode: quiz.gameCode,
                title: quiz.title,
                subject: (quiz.subject || 'Umum').trim(),
                schoolLevel: quiz.schoolLevel,
                mode: quiz.mode,
                authorName: quiz.authorName,
                authorRole: quiz.authorRole,
                totalQuestions: quiz.questions.length,
                createdAt: quiz.createdAt.toISOString(),
                status: (isCompleted ? 'completed' : 'pending'),
                attemptsCount: matchingAll.length > 0
                    ? matchingAll.length
                    : completedAssignment
                        ? 1
                        : 0,
                bestScore: isCompleted && isGradePublished ? bestScore : undefined,
                lastScore: isCompleted && isGradePublished
                    ? (latestVisible?.accuracyPercent ??
                        completedAssignment?.accuracyPercent ??
                        completedAssignment?.score)
                    : undefined,
                lastCorrectCount: isCompleted && isGradePublished
                    ? (latestVisible?.correctCount ?? completedAssignment?.correctCount)
                    : undefined,
                lastTotalQuestions: latestVisible?.totalQuestions ||
                    latestAny?.totalQuestions ||
                    quiz.questions.length,
                lastCompletedAt: isCompleted
                    ? latestAny?.completedAt || completedAssignment?.submittedAt
                    : undefined,
                isGradePublished,
                playUrl,
            };
        });
        const computeScopeSummary = (scopeLevel) => {
            const allScopedAttempts = scopeLevel === 'ALL'
                ? userAttempts
                : userAttempts.filter((a) => a.quizSchoolLevel === scopeLevel);
            const scopedVisibleAttempts = scopeLevel === 'ALL'
                ? visibleAttempts
                : visibleAttempts.filter((a) => a.quizSchoolLevel === scopeLevel);
            const scopedAssigned = scopeLevel === 'ALL'
                ? assignedQuizzes
                : assignedQuizzes.filter((q) => q.quizSchoolLevel === scopeLevel);
            const scopedAvailable = scopeLevel === 'ALL'
                ? availableQuizzes
                : availableQuizzes.filter((q) => q.schoolLevel === scopeLevel);
            const totalCorrect = scopedVisibleAttempts.reduce((sum, a) => sum + Number(a.correctCount || 0), 0);
            const totalQuestionsAnswered = scopedVisibleAttempts.reduce((sum, a) => sum + Number(a.totalQuestions || 0), 0);
            const overallAccuracy = totalQuestionsAnswered > 0
                ? Number(((totalCorrect / totalQuestionsAnswered) * 100).toFixed(1))
                : 0;
            const avgScore = scopedVisibleAttempts.length > 0
                ? Math.round(scopedVisibleAttempts.reduce((sum, a) => sum + Number(a.accuracyPercent || 0), 0) / scopedVisibleAttempts.length)
                : 0;
            const availableQuizzesTotal = scopedAvailable.length;
            const availableQuizzesCompleted = scopedAvailable.filter((q) => q.status === 'completed').length;
            const availableQuizzesPending = availableQuizzesTotal - availableQuizzesCompleted;
            const completionPercent = availableQuizzesTotal > 0
                ? Math.round((availableQuizzesCompleted / availableQuizzesTotal) * 100)
                : 0;
            // Penguasaan jenjang/keseluruhan dihitung terhadap SEMUA kuis tersedia
            // (setiap kuis tersedia yang selesai menyumbang skor terbaiknya; yang belum dikerjakan bernilai 0)
            const scorableAvailable = scopedAvailable.filter((q) => q.status === 'pending' || q.bestScore !== undefined);
            const masteryPercent = scorableAvailable.length > 0
                ? Math.round(scorableAvailable.reduce((sum, q) => sum + (q.status === 'completed' ? Number(q.bestScore ?? 0) : 0), 0) / scorableAvailable.length)
                : avgScore;
            const assignedCompletedCount = scopedAssigned.filter((q) => q.status === 'completed').length;
            const dailyChallengeCount = allScopedAttempts.filter((a) => a.isDailyChallenge).length;
            return {
                level: scopeLevel,
                completedCount: allScopedAttempts.length,
                latihanCount: allScopedAttempts.filter((a) => a.mode === client_1.QuizMode.Latihan && !a.isDailyChallenge).length,
                ulanganCount: allScopedAttempts.filter((a) => a.mode === client_1.QuizMode.Ulangan).length,
                dailyChallengeCount,
                assignedTotal: scopedAssigned.length,
                assignedCompleted: assignedCompletedCount,
                assignedPending: scopedAssigned.length - assignedCompletedCount,
                availableQuizzesTotal,
                availableQuizzesCompleted,
                availableQuizzesPending,
                completionPercent,
                overallAccuracy,
                avgScore,
                masteryPercent,
            };
        };
        const allScopeSummary = computeScopeSummary('ALL');
        const activeSummary = selectedLevel === 'ALL'
            ? allScopeSummary
            : computeScopeSummary(selectedLevel);
        // Kunci tampilan jenjang hanya pada jenjang akun pengguna (1 jenjang aktif, sisanya terkunci)
        const levelBreakdown = ALL_LEVELS.map((lvl) => {
            if (lvl !== lockedLevel) {
                return {
                    level: lvl,
                    completedCount: 0,
                    latihanCount: 0,
                    ulanganCount: 0,
                    dailyChallengeCount: 0,
                    assignedTotal: 0,
                    assignedCompleted: 0,
                    assignedPending: 0,
                    availableQuizzesTotal: 0,
                    availableQuizzesCompleted: 0,
                    availableQuizzesPending: 0,
                    completionPercent: 0,
                    overallAccuracy: 0,
                    avgScore: 0,
                    masteryPercent: 0,
                    isLocked: true,
                };
            }
            return {
                ...allScopeSummary,
                level: lvl,
                isLocked: false,
            };
        });
        const filteredVisibleAttempts = selectedLevel === 'ALL'
            ? visibleAttempts
            : visibleAttempts.filter((a) => a.quizSchoolLevel === selectedLevel);
        const filteredAssigned = selectedLevel === 'ALL'
            ? assignedQuizzes
            : assignedQuizzes.filter((q) => q.quizSchoolLevel === selectedLevel);
        const filteredAvailableQuizzes = selectedLevel === 'ALL'
            ? availableQuizzes
            : availableQuizzes.filter((q) => q.schoolLevel === selectedLevel);
        // 4. Rincian Mata Pelajaran (Subject Breakdown) disinkronkan dengan SEMUA kuis tersedia + Tantangan Harian
        const subjectMap = new Map();
        for (const q of filteredAvailableQuizzes) {
            const key = (q.subject || 'Umum').trim();
            const entry = subjectMap.get(key) || {
                subject: key,
                completedCount: 0,
                pendingCount: 0,
                scoredCompletedCount: 0,
                scoreSum: 0,
            };
            if (q.status === 'completed') {
                entry.completedCount += 1;
                if (q.bestScore !== undefined) {
                    entry.scoredCompletedCount += 1;
                    entry.scoreSum += Number(q.bestScore);
                }
            }
            else {
                entry.pendingCount += 1;
            }
            subjectMap.set(key, entry);
        }
        // Tambahkan sesi Tantangan Harian yang selesai agar masuk ke rincian mata pelajaran
        for (const att of filteredVisibleAttempts) {
            if (!att.isDailyChallenge)
                continue;
            const key = 'Tantangan Harian';
            const entry = subjectMap.get(key) || {
                subject: key,
                completedCount: 0,
                pendingCount: 0,
                scoredCompletedCount: 0,
                scoreSum: 0,
            };
            entry.completedCount += 1;
            entry.scoredCompletedCount += 1;
            entry.scoreSum += Number(att.accuracyPercent || 0);
            subjectMap.set(key, entry);
        }
        const subjectBreakdown = Array.from(subjectMap.values())
            .map((s) => {
            const total = s.completedCount + s.pendingCount;
            const avgPercent = s.scoredCompletedCount > 0
                ? Math.round(s.scoreSum / s.scoredCompletedCount)
                : 0;
            const scorableTotal = s.scoredCompletedCount + s.pendingCount;
            const masteryPercent = scorableTotal > 0 ? Math.round(s.scoreSum / scorableTotal) : 0;
            return {
                subject: s.subject,
                completedCount: s.completedCount,
                pendingCount: s.pendingCount,
                totalCount: total,
                avgPercent,
                masteryPercent,
            };
        })
            .sort((a, b) => b.completedCount - a.completedCount ||
            b.masteryPercent - a.masteryPercent ||
            b.totalCount - a.totalCount);
        // 5. Grafik Perbandingan Skor Sesi (terbaru hingga 12 sesi terakhir)
        const chronologicalAttempts = [...filteredVisibleAttempts]
            .reverse()
            .slice(-12);
        const sessionChart = chronologicalAttempts.map((att, idx) => {
            const prevSlice = chronologicalAttempts.slice(0, idx);
            const prevAvg = prevSlice.length > 0
                ? Math.round(prevSlice.reduce((s, p) => s + p.accuracyPercent, 0) /
                    prevSlice.length)
                : att.accuracyPercent;
            return {
                id: att.id,
                label: att.quizTitle.length > 10
                    ? `${att.quizTitle.slice(0, 10)}…`
                    : att.quizTitle,
                fullTitle: att.quizTitle,
                score: att.accuracyPercent,
                previousAvg: prevAvg,
                mode: att.mode,
                schoolLevel: att.quizSchoolLevel,
                dateLabel: new Date(att.completedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                }),
            };
        });
        // 6. XP Belajar, Delta Akurasi & Streak Harian
        const attemptDates = userAttempts.map((a) => new Date(a.completedAt).toISOString().slice(0, 10));
        const activeDates = Array.from(new Set([...(achievement?.activeDates || []), ...attemptDates])).sort();
        const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
        const weeklyXp = userAttempts
            .filter((a) => new Date(a.completedAt).getTime() >= oneWeekAgo)
            .reduce((sum, a) => sum + 50 + Math.round(a.accuracyPercent * 1.5), 0);
        const totalQuizXp = userAttempts.reduce((sum, a) => sum + 50 + Math.round(a.accuracyPercent * 1.5), 0);
        const totalXp = totalQuizXp +
            (achievement?.extraXp || 0) +
            (achievement?.quizzesCreated || 0) * 80;
        let accuracyDelta = 0;
        if (filteredVisibleAttempts.length >= 2) {
            const half = Math.ceil(filteredVisibleAttempts.length / 2);
            const recentHalf = filteredVisibleAttempts.slice(0, half);
            const olderHalf = filteredVisibleAttempts.slice(half);
            const recentAvg = recentHalf.reduce((s, a) => s + a.accuracyPercent, 0) /
                recentHalf.length;
            const olderAvg = olderHalf.reduce((s, a) => s + a.accuracyPercent, 0) / olderHalf.length;
            accuracyDelta = Number((recentAvg - olderAvg).toFixed(1));
        }
        return {
            profile: {
                name: user.name,
                username: user.username,
                role: user.role,
                schoolLevel: user.schoolLevel,
                avatarUrl: user.avatarUrl ?? null,
                coins: user.coins,
            },
            selectedLevel,
            lockedLevel,
            summary: {
                ...activeSummary,
                totalXp,
                weeklyXp,
                accuracyDelta,
                streakDays: activeDates.length,
            },
            allSummary: allScopeSummary,
            levelBreakdown,
            subjectBreakdown,
            sessionChart,
            assignedQuizzes: filteredAssigned,
            availableQuizzes: filteredAvailableQuizzes,
            recentAttempts: filteredVisibleAttempts.slice(0, 20),
            activeDates,
        };
    }
};
exports.ProgressService = ProgressService;
exports.ProgressService = ProgressService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProgressService);
