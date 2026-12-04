import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';

export type SchoolLevel = 'SD' | 'SMP' | 'SMA';

export interface QuizAttemptRecord {
  id: string;
  username: string;
  studentName: string;
  studentSchoolLevel: SchoolLevel;
  quizId: string;
  gameCode: string;
  quizTitle: string;
  subject: string;
  quizSchoolLevel: SchoolLevel;
  mode: 'Latihan' | 'Ulangan';
  correctCount: number;
  totalQuestions: number;
  accuracyPercent: number;
  score: number;
  earnedPoints: number;
  durationSeconds?: number;
  classId?: string;
  className?: string;
  contentId?: string;
  teacherUsername?: string;
  teacherName?: string;
  completedAt: string;
}

export interface AssignedQuizProgressItem {
  contentId: string;
  classId: string;
  className: string;
  classSchoolLevel: SchoolLevel;
  teacherUsername: string;
  teacherName: string;
  title: string;
  linkedQuizCode: string;
  linkedQuizTitle: string;
  subject: string;
  quizSchoolLevel: SchoolLevel;
  mode: 'Latihan' | 'Ulangan';
  totalQuestions: number;
  dueDate?: string;
  dueTime?: string;
  createdAt: string;
  status: 'completed' | 'pending';
  correctCount?: number;
  score?: number;
  accuracyPercent?: number;
  submittedAt?: string;
  isGradePublished: boolean;
  playUrl: string;
}

interface StoredUser {
  name: string;
  username: string;
  schoolLevel?: string;
  role: string;
  coins?: number;
}

interface StoredQuiz {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel?: string;
  mode?: string;
  authorUsername?: string;
  authorName?: string;
  questions?: unknown[];
}

interface StoredClass {
  id: string;
  name: string;
  subject?: string;
  schoolLevel?: string;
  teacherName?: string;
  teacherUsername?: string;
  students?: string[];
}

interface StoredSubmission {
  studentUsername: string;
  studentName: string;
  submittedAt: string;
  status: string;
  grade?: number;
  quizResult?: {
    quizCode: string;
    quizTitle: string;
    correctCount: number;
    totalQuestions: number;
    score: number;
  };
}

interface StoredClassContent {
  id: string;
  classId: string;
  type: string;
  title: string;
  authorUsername?: string;
  authorName?: string;
  createdAt: string;
  dueDate?: string;
  dueTime?: string;
  linkedQuizCode?: string;
  linkedQuizTitle?: string;
  isGradePublished?: boolean;
  submissions?: StoredSubmission[];
}

interface StoredAchievementRecord {
  username: string;
  extraXp?: number;
  activity?: {
    quizzesCreated?: number;
    gamesJoined?: number;
    dailyClaims?: number;
    readMaterialIds?: string[];
    joinedGameCodes?: string[];
    activeDates?: string[];
  };
}

function getPaths() {
  const dataDir = path.join(process.cwd(), 'data');
  const usersPath = path.join(dataDir, 'users.json');
  const quizzesPath = path.join(dataDir, 'quizzes.json');
  const classesPath = path.join(dataDir, 'classes.json');
  const contentsPath = path.join(dataDir, 'class_contents.json');
  const achievementsPath = path.join(dataDir, 'achievements.json');
  const attemptsPath = path.join(dataDir, 'quiz_attempts.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(attemptsPath)) {
    fs.writeFileSync(attemptsPath, '[]', 'utf8');
  }

  return {
    usersPath,
    quizzesPath,
    classesPath,
    contentsPath,
    achievementsPath,
    attemptsPath,
  };
}

function readJsonSafe<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw.trim() !== '' ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function normalizeSchoolLevel(val?: string): SchoolLevel {
  const up = String(val || 'SMP')
    .trim()
    .toUpperCase();
  if (up === 'SD' || up === 'SMP' || up === 'SMA') return up;
  return 'SMP';
}

async function getSessionUsername(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get('quizrush_session')?.value || null;
}

export async function GET(req: NextRequest) {
  try {
    const sessionUsername = await getSessionUsername();
    if (!sessionUsername) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const {
      usersPath,
      quizzesPath,
      classesPath,
      contentsPath,
      achievementsPath,
      attemptsPath,
    } = getPaths();

    const users = readJsonSafe<StoredUser[]>(usersPath, []);
    const currentUser = users.find((u) => u.username === sessionUsername);
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan.' },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(req.url);
    const levelParam = String(searchParams.get('level') || 'ALL').toUpperCase();
    const selectedLevel: 'ALL' | SchoolLevel =
      levelParam === 'SD' || levelParam === 'SMP' || levelParam === 'SMA'
        ? levelParam
        : 'ALL';

    const allQuizzes = readJsonSafe<StoredQuiz[]>(quizzesPath, []);
    const allClasses = readJsonSafe<StoredClass[]>(classesPath, []);
    const allContents = readJsonSafe<StoredClassContent[]>(contentsPath, []);
    const allAchievements = readJsonSafe<StoredAchievementRecord[]>(
      achievementsPath,
      []
    );
    const storedAttempts = readJsonSafe<QuizAttemptRecord[]>(attemptsPath, []);

    const quizByCode = new Map<string, StoredQuiz>();
    for (const q of allQuizzes) {
      if (q.gameCode) quizByCode.set(q.gameCode, q);
    }

    const classById = new Map<string, StoredClass>();
    for (const c of allClasses) {
      classById.set(c.id, c);
    }

    // 1. Gabungkan riwayat langsung (quiz_attempts.json) + hasil ulangan historis di class_contents.json
    const userAttempts: QuizAttemptRecord[] = storedAttempts.filter(
      (a) => a.username === currentUser.username
    );

    const recordedContentIds = new Set(
      userAttempts.map((a) => a.contentId).filter(Boolean)
    );

    for (const content of allContents) {
      if (!content.submissions || recordedContentIds.has(content.id)) continue;
      const mySub = content.submissions.find(
        (s) =>
          s.studentUsername === currentUser.username &&
          s.status !== 'unsubmitted' &&
          s.quizResult
      );
      if (!mySub || !mySub.quizResult) continue;

      const cls = classById.get(content.classId);
      const linkedQuiz = quizByCode.get(
        mySub.quizResult.quizCode || content.linkedQuizCode || ''
      );
      const totalQ = Math.max(1, Number(mySub.quizResult.totalQuestions) || 1);
      const correctQ = Math.max(0, Number(mySub.quizResult.correctCount) || 0);
      const accuracyPercent = Math.round((correctQ / totalQ) * 100);
      const gradeScore = Math.max(
        0,
        Math.min(100, Number(mySub.quizResult.score ?? mySub.grade ?? accuracyPercent))
      );

      userAttempts.push({
        id: `cls-attempt-${content.id}-${currentUser.username}`,
        username: currentUser.username,
        studentName: currentUser.name,
        studentSchoolLevel: normalizeSchoolLevel(currentUser.schoolLevel),
        quizId: linkedQuiz?.id || content.id,
        gameCode: mySub.quizResult.quizCode || content.linkedQuizCode || '-',
        quizTitle:
          mySub.quizResult.quizTitle ||
          content.linkedQuizTitle ||
          content.title,
        subject: linkedQuiz?.subject || cls?.subject || 'Umum',
        quizSchoolLevel: normalizeSchoolLevel(
          linkedQuiz?.schoolLevel || cls?.schoolLevel || currentUser.schoolLevel
        ),
        mode: linkedQuiz?.mode === 'Latihan' ? 'Latihan' : 'Ulangan',
        correctCount: correctQ,
        totalQuestions: totalQ,
        accuracyPercent,
        score: gradeScore,
        earnedPoints: correctQ * 100,
        classId: content.classId,
        className: cls?.name,
        contentId: content.id,
        teacherUsername: content.authorUsername || cls?.teacherUsername,
        teacherName: content.authorName || cls?.teacherName,
        completedAt: mySub.submittedAt || content.createdAt,
      });
    }

    userAttempts.sort(
      (a, b) =>
        new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );

    // 2. Bangun daftar terstruktur Kuis yang Diberikan Guru dari Kelas yang diikuti
    const relevantClasses = allClasses.filter((cls) =>
      currentUser.role === 'Teacher'
        ? cls.teacherUsername === currentUser.username ||
          (Array.isArray(cls.students) &&
            cls.students.includes(currentUser.username))
        : Array.isArray(cls.students) &&
          cls.students.includes(currentUser.username)
    );
    const relevantClassIds = new Set(relevantClasses.map((c) => c.id));

    const assignedQuizzes: AssignedQuizProgressItem[] = allContents
      .filter(
        (item) =>
          relevantClassIds.has(item.classId) &&
          Boolean(item.linkedQuizCode && item.linkedQuizCode.trim() !== '')
      )
      .map((item) => {
        const cls = classById.get(item.classId)!;
        const quizCode = String(item.linkedQuizCode || '').trim();
        const linkedQuiz = quizByCode.get(quizCode);

        const mySub = (item.submissions || []).find(
          (s) =>
            s.studentUsername === currentUser.username &&
            s.status !== 'unsubmitted'
        );
        const matchingAttempt = userAttempts.find(
          (a) =>
            a.contentId === item.id ||
            (a.classId === item.classId && a.gameCode === quizCode)
        );

        const completed = Boolean(mySub || matchingAttempt);
        const totalQuestions =
          mySub?.quizResult?.totalQuestions ||
          matchingAttempt?.totalQuestions ||
          linkedQuiz?.questions?.length ||
          0;
        const correctCount =
          mySub?.quizResult?.correctCount ?? matchingAttempt?.correctCount;
        const score =
          mySub?.quizResult?.score ??
          mySub?.grade ??
          matchingAttempt?.score ??
          undefined;
        const accuracyPercent =
          matchingAttempt?.accuracyPercent ??
          (correctCount !== undefined && totalQuestions > 0
            ? Math.round((correctCount / totalQuestions) * 100)
            : score);

        return {
          contentId: item.id,
          classId: item.classId,
          className: cls?.name || 'Kelas',
          classSchoolLevel: normalizeSchoolLevel(cls?.schoolLevel),
          teacherUsername: item.authorUsername || cls?.teacherUsername || '',
          teacherName: item.authorName || cls?.teacherName || 'Pengajar',
          title: item.title,
          linkedQuizCode: quizCode,
          linkedQuizTitle:
            item.linkedQuizTitle || linkedQuiz?.title || item.title,
          subject: linkedQuiz?.subject || cls?.subject || 'Umum',
          quizSchoolLevel: normalizeSchoolLevel(
            linkedQuiz?.schoolLevel || cls?.schoolLevel
          ),
          mode: (linkedQuiz?.mode === 'Latihan' ? 'Latihan' : 'Ulangan') as
            | 'Latihan'
            | 'Ulangan',
          totalQuestions,
          dueDate: item.dueDate,
          dueTime: item.dueTime,
          createdAt: item.createdAt,
          status: (completed ? 'completed' : 'pending') as
            | 'completed'
            | 'pending',
          correctCount,
          score,
          accuracyPercent,
          submittedAt: mySub?.submittedAt || matchingAttempt?.completedAt,
          isGradePublished: Boolean(item.isGradePublished ?? true),
          playUrl: `/Play/${quizCode}?classId=${encodeURIComponent(
            item.classId
          )}&contentId=${encodeURIComponent(item.id)}`,
        };
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

    // Helper hitung ringkasan untuk jenjang tertentu (atau ALL)
    const computeScopeSummary = (scopeLevel: 'ALL' | SchoolLevel) => {
      const scopedAttempts =
        scopeLevel === 'ALL'
          ? userAttempts
          : userAttempts.filter((a) => a.quizSchoolLevel === scopeLevel);
      const scopedAssigned =
        scopeLevel === 'ALL'
          ? assignedQuizzes
          : assignedQuizzes.filter((q) => q.quizSchoolLevel === scopeLevel);

      const assignedContentSet = new Set(
        scopedAssigned.map((q) => q.contentId)
      );
      const standaloneAttempts = scopedAttempts.filter(
        (a) => !a.contentId || !assignedContentSet.has(a.contentId)
      );

      const totalCorrect = scopedAttempts.reduce(
        (sum, a) => sum + Number(a.correctCount || 0),
        0
      );
      const totalQuestionsAnswered = scopedAttempts.reduce(
        (sum, a) => sum + Number(a.totalQuestions || 0),
        0
      );
      const overallAccuracy =
        totalQuestionsAnswered > 0
          ? Number(((totalCorrect / totalQuestionsAnswered) * 100).toFixed(1))
          : 0;

      const avgScore =
        scopedAttempts.length > 0
          ? Math.round(
              scopedAttempts.reduce(
                (sum, a) => sum + Number(a.accuracyPercent || 0),
                0
              ) / scopedAttempts.length
            )
          : 0;

      // Penguasaan (Mastery %): menggabungkan kuis guru (pending = 0, selesai = skor siswa) + kuis latihan mandiri
      const assignedScoreSum = scopedAssigned.reduce((sum, item) => {
        if (item.status !== 'completed') return sum;
        return sum + Number(item.accuracyPercent ?? item.score ?? 0);
      }, 0);
      const standaloneSum = standaloneAttempts.reduce(
        (sum, a) => sum + Number(a.accuracyPercent || 0),
        0
      );
      const totalItemsWeight =
        scopedAssigned.length + standaloneAttempts.length;
      const masteryPercent =
        totalItemsWeight > 0
          ? Math.round((assignedScoreSum + standaloneSum) / totalItemsWeight)
          : 0;

      const assignedCompletedCount = scopedAssigned.filter(
        (q) => q.status === 'completed'
      ).length;

      return {
        level: scopeLevel,
        completedCount: scopedAttempts.length,
        latihanCount: scopedAttempts.filter((a) => a.mode === 'Latihan').length,
        ulanganCount: scopedAttempts.filter((a) => a.mode === 'Ulangan').length,
        assignedTotal: scopedAssigned.length,
        assignedCompleted: assignedCompletedCount,
        assignedPending: scopedAssigned.length - assignedCompletedCount,
        overallAccuracy,
        avgScore,
        masteryPercent,
      };
    };

    const activeSummary = computeScopeSummary(selectedLevel);
    const levelBreakdown = (['SD', 'SMP', 'SMA'] as SchoolLevel[]).map((lvl) =>
      computeScopeSummary(lvl)
    );

    const filteredAttempts =
      selectedLevel === 'ALL'
        ? userAttempts
        : userAttempts.filter((a) => a.quizSchoolLevel === selectedLevel);

    const filteredAssigned =
      selectedLevel === 'ALL'
        ? assignedQuizzes
        : assignedQuizzes.filter((q) => q.quizSchoolLevel === selectedLevel);

    // 3. Rincian Mata Pelajaran (Subject Breakdown)
    const subjectMap = new Map<
      string,
      {
        subject: string;
        completedCount: number;
        pendingCount: number;
        scoreSum: number;
      }
    >();

    for (const item of filteredAssigned) {
      const key = (item.subject || 'Umum').trim();
      const entry = subjectMap.get(key) || {
        subject: key,
        completedCount: 0,
        pendingCount: 0,
        scoreSum: 0,
      };
      if (item.status === 'completed') {
        entry.completedCount += 1;
        entry.scoreSum += Number(item.accuracyPercent ?? item.score ?? 0);
      } else {
        entry.pendingCount += 1;
      }
      subjectMap.set(key, entry);
    }

    const assignedIdsInScope = new Set(
      filteredAssigned.map((q) => q.contentId)
    );
    for (const att of filteredAttempts) {
      if (att.contentId && assignedIdsInScope.has(att.contentId)) continue;
      const key = (att.subject || 'Umum').trim();
      const entry = subjectMap.get(key) || {
        subject: key,
        completedCount: 0,
        pendingCount: 0,
        scoreSum: 0,
      };
      entry.completedCount += 1;
      entry.scoreSum += Number(att.accuracyPercent || 0);
      subjectMap.set(key, entry);
    }

    const subjectBreakdown = Array.from(subjectMap.values())
      .map((s) => {
        const total = s.completedCount + s.pendingCount;
        const avgPercent =
          s.completedCount > 0 ? Math.round(s.scoreSum / s.completedCount) : 0;
        const masteryPercent = total > 0 ? Math.round(s.scoreSum / total) : 0;
        return {
          subject: s.subject,
          completedCount: s.completedCount,
          pendingCount: s.pendingCount,
          totalCount: total,
          avgPercent,
          masteryPercent,
        };
      })
      .sort((a, b) => b.totalCount - a.totalCount || b.avgPercent - a.avgPercent);

    // 4. Grafik Perbandingan Skor Sesi (terbaru hingga 9 sesi terakhir)
    const chronologicalAttempts = [...filteredAttempts].reverse().slice(-9);
    const runningAvgList = chronologicalAttempts.map((att, idx) => {
      const prevSlice = chronologicalAttempts.slice(0, idx);
      const prevAvg =
        prevSlice.length > 0
          ? Math.round(
              prevSlice.reduce((s, p) => s + p.accuracyPercent, 0) /
                prevSlice.length
            )
          : att.accuracyPercent;
      return {
        id: att.id,
        label:
          att.quizTitle.length > 10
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

    // 5. XP Belajar, Delta Akurasi & Streak Harian
    const achRec = allAchievements.find(
      (r) => r.username === currentUser.username
    );
    const attemptDates = userAttempts.map((a) =>
      new Date(a.completedAt).toISOString().slice(0, 10)
    );
    const activeDates = Array.from(
      new Set([...(achRec?.activity?.activeDates || []), ...attemptDates])
    ).sort();

    const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weeklyXp = userAttempts
      .filter((a) => new Date(a.completedAt).getTime() >= oneWeekAgo)
      .reduce(
        (sum, a) => sum + 50 + Math.round(a.accuracyPercent * 1.5),
        0
      );

    const totalQuizXp = userAttempts.reduce(
      (sum, a) => sum + 50 + Math.round(a.accuracyPercent * 1.5),
      0
    );
    const totalXp =
      totalQuizXp +
      (achRec?.extraXp || 0) +
      (achRec?.activity?.quizzesCreated || 0) * 80;

    let accuracyDelta = 0;
    if (filteredAttempts.length >= 2) {
      const half = Math.ceil(filteredAttempts.length / 2);
      const recentHalf = filteredAttempts.slice(0, half);
      const olderHalf = filteredAttempts.slice(half);
      const recentAvg =
        recentHalf.reduce((s, a) => s + a.accuracyPercent, 0) /
        recentHalf.length;
      const olderAvg =
        olderHalf.reduce((s, a) => s + a.accuracyPercent, 0) / olderHalf.length;
      accuracyDelta = Number((recentAvg - olderAvg).toFixed(1));
    }

    return NextResponse.json(
      {
        profile: {
          name: currentUser.name,
          username: currentUser.username,
          role: currentUser.role,
          schoolLevel: normalizeSchoolLevel(currentUser.schoolLevel),
          coins: Number(currentUser.coins || 0),
        },
        selectedLevel,
        summary: {
          ...activeSummary,
          totalXp,
          weeklyXp,
          accuracyDelta,
          streakDays: activeDates.length,
        },
        levelBreakdown,
        subjectBreakdown,
        sessionChart: runningAvgList,
        assignedQuizzes: filteredAssigned,
        recentAttempts: filteredAttempts.slice(0, 15),
        activeDates,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('GET /api/progress error:', error);
    return NextResponse.json(
      { error: 'Gagal memuat data progress belajar.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const sessionUsername = await getSessionUsername();
    if (!sessionUsername) {
      return NextResponse.json(
        { error: 'Silakan login terlebih dahulu.' },
        { status: 401 }
      );
    }

    const {
      usersPath,
      classesPath,
      achievementsPath,
      attemptsPath,
    } = getPaths();

    const users = readJsonSafe<StoredUser[]>(usersPath, []);
    const currentUser = users.find((u) => u.username === sessionUsername);
    if (!currentUser) {
      return NextResponse.json(
        { error: 'Akun tidak ditemukan.' },
        { status: 404 }
      );
    }

    const body = await req.json();
    const {
      quizId,
      gameCode,
      quizTitle,
      subject,
      quizSchoolLevel,
      mode,
      correctCount,
      totalQuestions,
      score,
      earnedPoints,
      durationSeconds,
      classId,
      contentId,
    } = body;

    if (!gameCode || !quizTitle) {
      return NextResponse.json(
        { error: 'Data hasil quiz tidak lengkap.' },
        { status: 400 }
      );
    }

    const allClasses = readJsonSafe<StoredClass[]>(classesPath, []);
    const matchedClass = classId
      ? allClasses.find((c) => c.id === classId)
      : undefined;

    const totalQ = Math.max(1, Number(totalQuestions) || 1);
    const correctQ = Math.max(0, Math.min(totalQ, Number(correctCount) || 0));
    const accuracyPercent = Math.round((correctQ / totalQ) * 100);

    const newAttempt: QuizAttemptRecord = {
      id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      username: currentUser.username,
      studentName: currentUser.name,
      studentSchoolLevel: normalizeSchoolLevel(currentUser.schoolLevel),
      quizId: String(quizId || gameCode),
      gameCode: String(gameCode),
      quizTitle: String(quizTitle),
      subject: String(subject || matchedClass?.subject || 'Umum'),
      quizSchoolLevel: normalizeSchoolLevel(
        quizSchoolLevel || matchedClass?.schoolLevel || currentUser.schoolLevel
      ),
      mode: mode === 'Ulangan' ? 'Ulangan' : 'Latihan',
      correctCount: correctQ,
      totalQuestions: totalQ,
      accuracyPercent,
      score: Number(score ?? accuracyPercent),
      earnedPoints: Number(earnedPoints || 0),
      durationSeconds:
        typeof durationSeconds === 'number' ? durationSeconds : undefined,
      classId: classId ? String(classId) : undefined,
      className: matchedClass?.name,
      contentId: contentId ? String(contentId) : undefined,
      teacherUsername: matchedClass?.teacherUsername,
      teacherName: matchedClass?.teacherName,
      completedAt: new Date().toISOString(),
    };

    const attempts = readJsonSafe<QuizAttemptRecord[]>(attemptsPath, []);
    attempts.unshift(newAttempt);
    fs.writeFileSync(attemptsPath, JSON.stringify(attempts, null, 2), 'utf8');

    // Sinkronkan juga aktivitas hari ini & joinedGameCodes di achievements.json
    const achievements = readJsonSafe<StoredAchievementRecord[]>(
      achievementsPath,
      []
    );
    let recIdx = achievements.findIndex(
      (r) => r.username === currentUser.username
    );
    if (recIdx === -1) {
      achievements.push({
        username: currentUser.username,
        extraXp: 0,
        activity: {
          quizzesCreated: 0,
          gamesJoined: 0,
          dailyClaims: 0,
          readMaterialIds: [],
          joinedGameCodes: [],
          activeDates: [],
        },
      });
      recIdx = achievements.length - 1;
    }

    const rec = achievements[recIdx];
    if (!rec.activity) {
      rec.activity = {
        quizzesCreated: 0,
        gamesJoined: 0,
        dailyClaims: 0,
        readMaterialIds: [],
        joinedGameCodes: [],
        activeDates: [],
      };
    }
    const today = new Date().toISOString().slice(0, 10);
    if (!rec.activity.activeDates) rec.activity.activeDates = [];
    if (!rec.activity.activeDates.includes(today)) {
      rec.activity.activeDates.push(today);
    }
    if (!rec.activity.joinedGameCodes) rec.activity.joinedGameCodes = [];
    if (!rec.activity.joinedGameCodes.includes(String(gameCode))) {
      rec.activity.joinedGameCodes.push(String(gameCode));
      rec.activity.gamesJoined = (rec.activity.gamesJoined || 0) + 1;
    }

    fs.writeFileSync(
      achievementsPath,
      JSON.stringify(achievements, null, 2),
      'utf8'
    );

    return NextResponse.json(
      { message: 'Progress quiz berhasil disimpan.', attempt: newAttempt },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST /api/progress error:', error);
    return NextResponse.json(
      { error: 'Gagal menyimpan progress quiz.' },
      { status: 500 }
    );
  }
}
