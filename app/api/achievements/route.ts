import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  xpReward: number;
  coinReward: number;
  claimed: boolean;
}

export type BadgeArtwork =
  | 'owl'
  | 'star'
  | 'hourglass'
  | 'lantern'
  | 'telescope'
  | 'medal'
  | 'key'
  | 'chest'
  | 'moon_owl'
  | 'books'
  | 'compass'
  | 'sprout'
  | 'lightning'
  | 'shield'
  | 'crown'
  | 'trophy';

export interface BadgeItem {
  id: string;
  title: string;
  subtitle: string;
  requirement: string;
  artwork: BadgeArtwork;
  theme: 'cyan' | 'gold' | 'emerald' | 'rose' | 'purple' | 'amber' | 'indigo';
  unlocked: boolean;
  xpBonus: number;
}

interface UserActivityStats {
  quizzesCreated: number;
  gamesJoined: number;
  dailyClaims: number;
  readMaterialIds: string[];
  joinedGameCodes: string[];
  activeDates: string[];
}

interface UserAchievementRecord {
  username: string;
  extraXp: number;
  claimedChallengeIds: string[];
  redeemedItems: string[];
  activity?: UserActivityStats;
}

interface ComputedMetrics {
  // Teacher metrics
  teacherClassesCount: number;
  teacherTotalStudents: number;
  teacherMaterialsCount: number;
  teacherTasksExamsCount: number;
  teacherAnnouncementsCount: number;
  // Student metrics
  studentClassesJoined: number;
  studentMaterialsRead: number;
  // Shared Beranda metrics
  quizzesCreated: number;
  gamesJoined: number;
  dailyClaims: number;
  streakDays: number;
}

function getPaths() {
  const dataDir = path.join(process.cwd(), 'data');
  const usersPath = path.join(dataDir, 'users.json');
  const classesPath = path.join(dataDir, 'classes.json');
  const contentsPath = path.join(dataDir, 'class_contents.json');
  const quizzesPath = path.join(dataDir, 'quizzes.json');
  const achievementsPath = path.join(dataDir, 'achievements.json');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(achievementsPath)) {
    fs.writeFileSync(achievementsPath, '[]', 'utf8');
  }

  return { usersPath, classesPath, contentsPath, quizzesPath, achievementsPath };
}

interface StoredUser {
  username: string;
  name?: string;
  role?: string;
  schoolLevel?: string;
  coins?: number;
}

interface StoredClass {
  teacherUsername?: string;
  students?: string[];
}

interface StoredClassContent {
  authorUsername?: string;
  type?: string;
}

interface StoredQuiz {
  authorUsername?: string;
  createdBy?: string;
}

function readJsonSafe<T>(filePath: string): T[] {
  if (!fs.existsSync(filePath)) return [];
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw.trim() !== '' ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

async function getAuthenticatedUser(usersPath: string): Promise<StoredUser | null> {
  const cookieStore = await cookies();
  const sessionUsername = cookieStore.get('quizrush_session')?.value;
  if (!sessionUsername) return null;

  const users = readJsonSafe<StoredUser>(usersPath);
  return users.find((u) => u.username === sessionUsername) || null;
}

function createEmptyRecord(username: string): UserAchievementRecord {
  return {
    username,
    extraXp: 0,
    claimedChallengeIds: [],
    redeemedItems: [],
    activity: {
      quizzesCreated: 0,
      gamesJoined: 0,
      dailyClaims: 0,
      readMaterialIds: [],
      joinedGameCodes: [],
      activeDates: [],
    },
  };
}

function computeUserMetrics(
  username: string,
  allClasses: StoredClass[],
  allContents: StoredClassContent[],
  allQuizzes: StoredQuiz[],
  record: UserAchievementRecord
): ComputedMetrics {
  const act: UserActivityStats = {
    quizzesCreated: record.activity?.quizzesCreated || 0,
    gamesJoined: record.activity?.gamesJoined || 0,
    dailyClaims: record.activity?.dailyClaims || 0,
    readMaterialIds: record.activity?.readMaterialIds || [],
    joinedGameCodes: record.activity?.joinedGameCodes || [],
    activeDates: record.activity?.activeDates || [],
  };

  // Data dari Kelas (/Class)
  const ownedClasses = allClasses.filter((c) => c.teacherUsername === username);
  const joinedClasses = allClasses.filter(
    (c) => Array.isArray(c.students) && c.students.includes(username)
  );

  const teacherTotalStudents = ownedClasses.reduce(
    (sum, c) => sum + (Array.isArray(c.students) ? c.students.length : 0),
    0
  );

  const authoredContents = allContents.filter((item) => item.authorUsername === username);
  const teacherMaterialsCount = authoredContents.filter((i) => i.type === 'Materi').length;
  const teacherTasksExamsCount = authoredContents.filter(
    (i) => i.type === 'Tugas' || i.type === 'Ulangan'
  ).length;
  const teacherAnnouncementsCount = authoredContents.filter(
    (i) => i.type === 'Pengumuman'
  ).length;

  // Data Quiz dari Beranda (jika tersimpan di data/quizzes.json atau via tracker)
  const fileQuizzesCount = allQuizzes.filter(
    (q) => q.authorUsername === username || q.createdBy === username
  ).length;
  const quizzesCreated = Math.max(fileQuizzesCount, act.quizzesCreated);

  return {
    teacherClassesCount: ownedClasses.length,
    teacherTotalStudents,
    teacherMaterialsCount,
    teacherTasksExamsCount,
    teacherAnnouncementsCount,
    studentClassesJoined: joinedClasses.length,
    studentMaterialsRead: act.readMaterialIds.length,
    quizzesCreated,
    gamesJoined: act.gamesJoined,
    dailyClaims: act.dailyClaims,
    streakDays: act.activeDates.length,
  };
}

function buildTeacherData(
  metrics: ComputedMetrics,
  claimedIds: string[],
  currentXpEstimate: number
): { challenges: ChallengeItem[]; badges: BadgeItem[] } {
  const challenges: ChallengeItem[] = [
    {
      id: 'tch_ch_1',
      title: 'Peracik Kuis Kreatif',
      description: 'Buat 5 Kuis di Beranda',
      current: Math.min(5, metrics.quizzesCreated),
      target: 5,
      xpReward: 100,
      coinReward: 50,
      claimed: claimedIds.includes('tch_ch_1'),
    },
    {
      id: 'tch_ch_2',
      title: 'Nakhoda Ruang Kelas',
      description: 'Buat & Kelola 3 Kelas',
      current: Math.min(3, metrics.teacherClassesCount),
      target: 3,
      xpReward: 80,
      coinReward: 40,
      claimed: claimedIds.includes('tch_ch_2'),
    },
    {
      id: 'tch_ch_3',
      title: 'Pustakawan Digital',
      description: 'Bagikan 10 Materi di Kelas',
      current: Math.min(10, metrics.teacherMaterialsCount),
      target: 10,
      xpReward: 150,
      coinReward: 75,
      claimed: claimedIds.includes('tch_ch_3'),
    },
    {
      id: 'tch_ch_4',
      title: 'Mentor Hangat',
      description: 'Aktif 7 Hari di QuizRush',
      current: Math.min(7, metrics.streakDays),
      target: 7,
      xpReward: 200,
      coinReward: 100,
      claimed: claimedIds.includes('tch_ch_4'),
    },
    {
      id: 'tch_ch_5',
      title: 'Kurator Evaluasi',
      description: 'Buat 10 Tugas & Ulangan Kelas',
      current: Math.min(10, metrics.teacherTasksExamsCount),
      target: 10,
      xpReward: 120,
      coinReward: 60,
      claimed: claimedIds.includes('tch_ch_5'),
    },
  ];

  const totalPosts =
    metrics.teacherMaterialsCount +
    metrics.teacherTasksExamsCount +
    metrics.teacherAnnouncementsCount;

  const baseBadges: BadgeItem[] = [
    {
      id: 'tch_b_1',
      title: 'Pelita Pertama',
      subtitle: 'Langkah Awal Pengajar',
      requirement: 'Membuat kuis interaktif pertama dari Beranda',
      artwork: 'owl',
      theme: 'cyan',
      unlocked: metrics.quizzesCreated >= 1,
      xpBonus: 50,
    },
    {
      id: 'tch_b_2',
      title: 'Bintang Inspirasi',
      subtitle: 'Penyemangat Kelas',
      requirement: 'Membuat ruang kelas pertama di menu Kelas',
      artwork: 'star',
      theme: 'gold',
      unlocked: metrics.teacherClassesCount >= 1,
      xpBonus: 60,
    },
    {
      id: 'tch_b_3',
      title: 'Penjaga Ritme',
      subtitle: 'Manajemen Evaluasi',
      requirement: 'Membuat minimal 1 Tugas atau Ulangan di kelas',
      artwork: 'hourglass',
      theme: 'emerald',
      unlocked: metrics.teacherTasksExamsCount >= 1,
      xpBonus: 60,
    },
    {
      id: 'tch_b_4',
      title: 'Lentera Ilmu',
      subtitle: 'Berbagi Pengetahuan',
      requirement: 'Memposting materi belajar pertama di kelas',
      artwork: 'lantern',
      theme: 'rose',
      unlocked: metrics.teacherMaterialsCount >= 1,
      xpBonus: 70,
    },
    {
      id: 'tch_b_5',
      title: 'Peneropong Bakat',
      subtitle: 'Pembimbing Siswa',
      requirement: 'Memiliki minimal 1 siswa yang bergabung ke kelas',
      artwork: 'telescope',
      theme: 'indigo',
      unlocked: metrics.teacherTotalStudents >= 1,
      xpBonus: 70,
    },
    {
      id: 'tch_b_6',
      title: 'Medali Dedikasi',
      subtitle: 'Pengajar Konsisten',
      requirement: 'Aktif menggunakan QuizRush selama 3 hari',
      artwork: 'medal',
      theme: 'amber',
      unlocked: metrics.streakDays >= 3,
      xpBonus: 80,
    },
    {
      id: 'tch_b_7',
      title: 'Kunci Pemahaman',
      subtitle: 'Penyampai Materi Jelas',
      requirement: 'Membagikan minimal 3 materi pembelajaran',
      artwork: 'key',
      theme: 'cyan',
      unlocked: metrics.teacherMaterialsCount >= 3,
      xpBonus: 80,
    },
    {
      id: 'tch_b_8',
      title: 'Lumbung Soal',
      subtitle: 'Kolektor Bank Kuis',
      requirement: 'Membuat minimal 3 paket kuis di Beranda',
      artwork: 'chest',
      theme: 'gold',
      unlocked: metrics.quizzesCreated >= 3,
      xpBonus: 90,
    },
    {
      id: 'tch_b_9',
      title: 'Pemandu Senja',
      subtitle: 'Komunikator Kelas',
      requirement: 'Menulis minimal 3 postingan/pengumuman di kelas',
      artwork: 'moon_owl',
      theme: 'purple',
      unlocked: totalPosts >= 3,
      xpBonus: 90,
    },
    {
      id: 'tch_b_10',
      title: 'Pustaka Karya',
      subtitle: 'Penulis Modul Aktif',
      requirement: 'Membuat total 5 Materi, Tugas, atau Ulangan',
      artwork: 'books',
      theme: 'rose',
      unlocked: metrics.teacherMaterialsCount + metrics.teacherTasksExamsCount >= 5,
      xpBonus: 100,
    },
    {
      id: 'tch_b_11',
      title: 'Kompas Belajar',
      subtitle: 'Penunjuk Arah',
      requirement: 'Mengklaim hadiah harian di Beranda minimal 2 kali',
      artwork: 'compass',
      theme: 'emerald',
      unlocked: metrics.dailyClaims >= 2,
      xpBonus: 100,
    },
    {
      id: 'tch_b_12',
      title: 'Tunas Harapan',
      subtitle: 'Pengelola Multi-Kelas',
      requirement: 'Membuat dan mengelola minimal 3 kelas',
      artwork: 'sprout',
      theme: 'emerald',
      unlocked: metrics.teacherClassesCount >= 3,
      xpBonus: 110,
    },
    {
      id: 'tch_b_13',
      title: 'Harmoni Kelas',
      subtitle: 'Komunitas Ramai',
      requirement: 'Memiliki minimal 10 siswa tergabung di kelas',
      artwork: 'shield',
      theme: 'cyan',
      unlocked: metrics.teacherTotalStudents >= 10,
      xpBonus: 150,
    },
    {
      id: 'tch_b_14',
      title: 'Pohon Kebijaksanaan',
      subtitle: 'Mentor Berpengalaman',
      requirement: 'Mencapai Level 5 sebagai Pengajar',
      artwork: 'lightning',
      theme: 'purple',
      unlocked: Math.floor(currentXpEstimate / 300) + 1 >= 5,
      xpBonus: 200,
    },
    {
      id: 'tch_b_15',
      title: 'Mahkota Pendidik',
      subtitle: 'Kreator Kuis Unggul',
      requirement: 'Membuat minimal 10 kuis interaktif',
      artwork: 'crown',
      theme: 'gold',
      unlocked: metrics.quizzesCreated >= 10,
      xpBonus: 250,
    },
  ];

  const allFirst15Unlocked = baseBadges.every((b) => b.unlocked);
  baseBadges.push({
    id: 'tch_b_16',
    title: 'Piala Inspirator',
    subtitle: 'Puncak Dedikasi Guru',
    requirement: 'Membuka 15 lencana pengajar QuizRush lainnya',
    artwork: 'trophy',
    theme: 'amber',
    unlocked: allFirst15Unlocked,
    xpBonus: 300,
  });

  return { challenges, badges: baseBadges };
}

function buildStudentData(
  metrics: ComputedMetrics,
  claimedIds: string[],
  currentXpEstimate: number
): { challenges: ChallengeItem[]; badges: BadgeItem[] } {
  const totalQuizSessions = metrics.gamesJoined + metrics.quizzesCreated;

  const challenges: ChallengeItem[] = [
    {
      id: 'std_ch_1',
      title: 'Penjelajah Kuis',
      description: 'Ikuti atau Latihan 5 Kuis di Beranda',
      current: Math.min(5, totalQuizSessions),
      target: 5,
      xpReward: 100,
      coinReward: 50,
      claimed: claimedIds.includes('std_ch_1'),
    },
    {
      id: 'std_ch_2',
      title: 'Warga Kelas Aktif',
      description: 'Gabung ke 3 Kelas Belajar',
      current: Math.min(3, metrics.studentClassesJoined),
      target: 3,
      xpReward: 80,
      coinReward: 40,
      claimed: claimedIds.includes('std_ch_2'),
    },
    {
      id: 'std_ch_3',
      title: 'Pembaca Tekun',
      description: 'Buka & Baca 10 Materi di Kelas',
      current: Math.min(10, metrics.studentMaterialsRead),
      target: 10,
      xpReward: 150,
      coinReward: 75,
      claimed: claimedIds.includes('std_ch_3'),
    },
    {
      id: 'std_ch_4',
      title: 'Pejuang Streak',
      description: 'Hadir Belajar 7 Hari di QuizRush',
      current: Math.min(7, metrics.streakDays),
      target: 7,
      xpReward: 180,
      coinReward: 90,
      claimed: claimedIds.includes('std_ch_4'),
    },
    {
      id: 'std_ch_5',
      title: 'Pemburu Koin Harian',
      description: 'Klaim Koin Harian 5 Kali di Beranda',
      current: Math.min(5, metrics.dailyClaims),
      target: 5,
      xpReward: 100,
      coinReward: 50,
      claimed: claimedIds.includes('std_ch_5'),
    },
  ];

  const baseBadges: BadgeItem[] = [
    {
      id: 'std_b_1',
      title: 'Tunas Belajar',
      subtitle: 'Langkah Awal Pelajar',
      requirement: 'Bergabung ke kelas pertama menggunakan kode kelas',
      artwork: 'sprout',
      theme: 'emerald',
      unlocked: metrics.studentClassesJoined >= 1,
      xpBonus: 50,
    },
    {
      id: 'std_b_2',
      title: 'Bintang Kejora',
      subtitle: 'Sesi Perdana',
      requirement: 'Memasukkan kode game di Beranda untuk pertama kali',
      artwork: 'star',
      theme: 'gold',
      unlocked: metrics.gamesJoined >= 1,
      xpBonus: 60,
    },
    {
      id: 'std_b_3',
      title: 'Kilat Cerdas',
      subtitle: 'Inisiatif Latihan',
      requirement: 'Membuat kuis latihan mandiri pertama di Beranda',
      artwork: 'lightning',
      theme: 'cyan',
      unlocked: metrics.quizzesCreated >= 1,
      xpBonus: 60,
    },
    {
      id: 'std_b_4',
      title: 'Jendela Dunia',
      subtitle: 'Gemar Membaca Materi',
      requirement: 'Membuka materi pembelajaran pertama di dalam kelas',
      artwork: 'lantern',
      theme: 'rose',
      unlocked: metrics.studentMaterialsRead >= 1,
      xpBonus: 70,
    },
    {
      id: 'std_b_5',
      title: 'Peneroka Ilmu',
      subtitle: 'Rasa Ingin Tahu Tinggi',
      requirement: 'Membaca minimal 3 materi berbeda di kelas',
      artwork: 'telescope',
      theme: 'indigo',
      unlocked: metrics.studentMaterialsRead >= 3,
      xpBonus: 70,
    },
    {
      id: 'std_b_6',
      title: 'Pita Semangat',
      subtitle: 'Penabung Rajin',
      requirement: 'Mengklaim koin harian pertama di Beranda',
      artwork: 'medal',
      theme: 'amber',
      unlocked: metrics.dailyClaims >= 1,
      xpBonus: 80,
    },
    {
      id: 'std_b_7',
      title: 'Perisai Fokus',
      subtitle: 'Konsentrasi Penuh',
      requirement: 'Mengikuti minimal 3 sesi game kuis di Beranda',
      artwork: 'shield',
      theme: 'cyan',
      unlocked: metrics.gamesJoined >= 3,
      xpBonus: 80,
    },
    {
      id: 'std_b_8',
      title: 'Celengan Koin',
      subtitle: 'Kolektor Koin',
      requirement: 'Mengklaim koin harian sebanyak 3 kali',
      artwork: 'chest',
      theme: 'gold',
      unlocked: metrics.dailyClaims >= 3,
      xpBonus: 90,
    },
    {
      id: 'std_b_9',
      title: 'Burung Hantu Bijak',
      subtitle: 'Belajar Mandiri',
      requirement: 'Membuat minimal 3 kuis latihan mandiri',
      artwork: 'owl',
      theme: 'purple',
      unlocked: metrics.quizzesCreated >= 3,
      xpBonus: 90,
    },
    {
      id: 'std_b_10',
      title: 'Kolektor Catatan',
      subtitle: 'Pembelajar Teratur',
      requirement: 'Membaca minimal 5 materi dari guru di kelas',
      artwork: 'books',
      theme: 'rose',
      unlocked: metrics.studentMaterialsRead >= 5,
      xpBonus: 100,
    },
    {
      id: 'std_b_11',
      title: 'Teman Sekelas',
      subtitle: 'Aktif Berkolaborasi',
      requirement: 'Bergabung ke minimal 2 kelas berbeda',
      artwork: 'compass',
      theme: 'emerald',
      unlocked: metrics.studentClassesJoined >= 2,
      xpBonus: 100,
    },
    {
      id: 'std_b_12',
      title: 'Kunci Rahasia',
      subtitle: 'Penjelajah Multi-Kelas',
      requirement: 'Bergabung ke minimal 3 kelas berbeda',
      artwork: 'key',
      theme: 'cyan',
      unlocked: metrics.studentClassesJoined >= 3,
      xpBonus: 120,
    },
    {
      id: 'std_b_13',
      title: 'Sahabat Malam',
      subtitle: 'Tekun Mengulang Materi',
      requirement: 'Membaca minimal 10 materi pelajaran di kelas',
      artwork: 'moon_owl',
      theme: 'indigo',
      unlocked: metrics.studentMaterialsRead >= 10,
      xpBonus: 150,
    },
    {
      id: 'std_b_14',
      title: 'Juara Podium',
      subtitle: 'Pelajar Berpengalaman',
      requirement: 'Mencapai Level 5 di QuizRush',
      artwork: 'crown',
      theme: 'gold',
      unlocked: Math.floor(currentXpEstimate / 300) + 1 >= 5,
      xpBonus: 200,
    },
    {
      id: 'std_b_15',
      title: 'Master Streak',
      subtitle: 'Disiplin 7 Hari',
      requirement: 'Aktif belajar selama 7 hari di QuizRush',
      artwork: 'hourglass',
      theme: 'purple',
      unlocked: metrics.streakDays >= 7,
      xpBonus: 250,
    },
  ];

  const allFirst15Unlocked = baseBadges.every((b) => b.unlocked);
  baseBadges.push({
    id: 'std_b_16',
    title: 'Bintang QuizRush',
    subtitle: 'Pelajar Teladan',
    requirement: 'Membuka 15 koleksi lencana pelajar lainnya',
    artwork: 'trophy',
    theme: 'amber',
    unlocked: allFirst15Unlocked,
    xpBonus: 300,
  });

  return { challenges, badges: baseBadges };
}

function calculateUserTotalXp(
  user: StoredUser,
  allClasses: StoredClass[],
  allContents: StoredClassContent[],
  allQuizzes: StoredQuiz[],
  record: UserAchievementRecord
): number {
  const metrics = computeUserMetrics(
    user.username,
    allClasses,
    allContents,
    allQuizzes,
    record
  );

  const firstPass =
    user.role === 'Teacher'
      ? buildTeacherData(metrics, record.claimedChallengeIds, record.extraXp)
      : buildStudentData(metrics, record.claimedChallengeIds, record.extraXp);

  const firstPassXp =
    firstPass.badges.filter((b) => b.unlocked).reduce((s, b) => s + b.xpBonus, 0) +
    record.extraXp;

  // Evaluasi ulang lencana yang bergantung pada Level (misal Level 5)
  const secondPass =
    user.role === 'Teacher'
      ? buildTeacherData(metrics, record.claimedChallengeIds, firstPassXp)
      : buildStudentData(metrics, record.claimedChallengeIds, firstPassXp);

  return (
    secondPass.badges.filter((b) => b.unlocked).reduce((s, b) => s + b.xpBonus, 0) +
    record.extraXp
  );
}

export async function GET() {
  try {
    const { usersPath, classesPath, contentsPath, quizzesPath, achievementsPath } = getPaths();
    const currentUser = await getAuthenticatedUser(usersPath);

    if (!currentUser) {
      return NextResponse.json({ error: 'Silakan login terlebih dahulu' }, { status: 401 });
    }

    const allUsers = readJsonSafe<StoredUser>(usersPath);
    const allClasses = readJsonSafe<StoredClass>(classesPath);
    const allContents = readJsonSafe<StoredClassContent>(contentsPath);
    const allQuizzes = readJsonSafe<StoredQuiz>(quizzesPath);
    const allRecords = readJsonSafe<UserAchievementRecord>(achievementsPath);

    const userRecord =
      allRecords.find((r) => r.username === currentUser.username) ||
      createEmptyRecord(currentUser.username);

    const metrics = computeUserMetrics(
      currentUser.username,
      allClasses,
      allContents,
      allQuizzes,
      userRecord
    );

    const initialBuild =
      currentUser.role === 'Teacher'
        ? buildTeacherData(metrics, userRecord.claimedChallengeIds, userRecord.extraXp)
        : buildStudentData(metrics, userRecord.claimedChallengeIds, userRecord.extraXp);

    const initialXp =
      initialBuild.badges.filter((b) => b.unlocked).reduce((s, b) => s + b.xpBonus, 0) +
      userRecord.extraXp;

    const { challenges, badges } =
      currentUser.role === 'Teacher'
        ? buildTeacherData(metrics, userRecord.claimedChallengeIds, initialXp)
        : buildStudentData(metrics, userRecord.claimedChallengeIds, initialXp);

    const totalXp =
      badges.filter((b) => b.unlocked).reduce((sum, b) => sum + b.xpBonus, 0) +
      userRecord.extraXp;

    const xpPerLevel = 300;
    const level = Math.max(1, Math.floor(totalXp / xpPerLevel) + 1);
    const currentLevelXp = totalXp % xpPerLevel;

    // Hitung Peringkat Dinamis antar pengguna dengan role yang sama (jika totalXp > 0)
    let rankDisplay = '-';
    if (totalXp > 0) {
      const sameRoleUsers = allUsers.filter((u) => u.role === currentUser.role);
      const leaderboard = sameRoleUsers
        .map((u) => {
          const rec =
            allRecords.find((r) => r.username === u.username) ||
            createEmptyRecord(u.username);
          return {
            username: u.username,
            xp: calculateUserTotalXp(u, allClasses, allContents, allQuizzes, rec),
          };
        })
        .sort((a, b) => b.xp - a.xp);

      const position = leaderboard.findIndex(
        (entry: { username: string }) => entry.username === currentUser.username
      );
      if (position !== -1) {
        rankDisplay = `#${position + 1}`;
      }
    }

    return NextResponse.json(
      {
        profile: {
          name: currentUser.name,
          username: currentUser.username,
          role: currentUser.role,
          schoolLevel: currentUser.schoolLevel || 'SMP',
          coins: currentUser.coins || 0,
          level,
          totalXp,
          currentLevelXp,
          xpPerLevel,
          ranks: {
            overall: rankDisplay,
            yearly: rankDisplay,
            quarterly: rankDisplay,
            monthly: rankDisplay,
          },
        },
        challenges,
        badges,
        redeemedItems: userRecord.redeemedItems,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error GET achievements:', error);
    return NextResponse.json({ error: 'Gagal memuat data achievement' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { usersPath, achievementsPath } = getPaths();
    const currentUser = await getAuthenticatedUser(usersPath);

    if (!currentUser) {
      return NextResponse.json({ error: 'Silakan login terlebih dahulu' }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    const users = readJsonSafe<StoredUser>(usersPath);
    const userIndex = users.findIndex((u) => u.username === currentUser.username);

    const allRecords: UserAchievementRecord[] = readJsonSafe(achievementsPath);
    let recIndex = allRecords.findIndex((r) => r.username === currentUser.username);
    if (recIndex === -1) {
      allRecords.push(createEmptyRecord(currentUser.username));
      recIndex = allRecords.length - 1;
    }

    if (!allRecords[recIndex].activity) {
      allRecords[recIndex].activity = createEmptyRecord(currentUser.username).activity;
    }

    // 1. Catat Progres Aktivitas dari Beranda atau Kelas
    if (action === 'track') {
      const { event, refId } = body as {
        event: 'quiz_created' | 'game_joined' | 'daily_claimed' | 'material_read' | 'visit';
        refId?: string;
      };

      const act = allRecords[recIndex].activity!;
      const today = new Date().toISOString().slice(0, 10);

      if (!act.activeDates.includes(today)) {
        act.activeDates.push(today);
      }

      if (event === 'quiz_created') {
        act.quizzesCreated += 1;
      } else if (event === 'game_joined') {
        if (refId) {
          if (!act.joinedGameCodes.includes(refId)) {
            act.joinedGameCodes.push(refId);
            act.gamesJoined += 1;
          }
        } else {
          act.gamesJoined += 1;
        }
      } else if (event === 'daily_claimed') {
        act.dailyClaims += 1;
      } else if (event === 'material_read' && refId) {
        if (!act.readMaterialIds.includes(refId)) {
          act.readMaterialIds.push(refId);
        }
      }

      fs.writeFileSync(achievementsPath, JSON.stringify(allRecords, null, 2));
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // 2. Klaim Hadiah Misi (Challenge)
    if (action === 'claim_challenge') {
      const { challengeId, xpReward, coinReward } = body;
      if (allRecords[recIndex].claimedChallengeIds.includes(challengeId)) {
        return NextResponse.json({ error: 'Hadiah misi sudah diklaim.' }, { status: 400 });
      }

      allRecords[recIndex].claimedChallengeIds.push(challengeId);
      allRecords[recIndex].extraXp += Number(xpReward || 0);

      if (userIndex !== -1) {
        users[userIndex].coins = (users[userIndex].coins || 0) + Number(coinReward || 0);
        fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
      }

      fs.writeFileSync(achievementsPath, JSON.stringify(allRecords, null, 2));
      return NextResponse.json(
        { message: `Selamat! Kamu mendapatkan +${xpReward} XP dan +${coinReward} Koin!` },
        { status: 200 }
      );
    }

    // 3. Tukar Koin (Redeem)
    if (action === 'redeem') {
      const { itemId, itemName, cost } = body;
      const currentCoins = users[userIndex]?.coins || 0;

      if (currentCoins < cost) {
        return NextResponse.json({ error: 'Saldo koin tidak mencukupi.' }, { status: 400 });
      }

      users[userIndex].coins = currentCoins - cost;
      allRecords[recIndex].redeemedItems.push(itemId);

      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
      fs.writeFileSync(achievementsPath, JSON.stringify(allRecords, null, 2));

      return NextResponse.json(
        {
          message: `Berhasil menukar "${itemName}"!`,
          newCoins: users[userIndex].coins,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ error: 'Aksi tidak dikenal' }, { status: 400 });
  } catch (error) {
    console.error('Error POST achievements:', error);
    return NextResponse.json({ error: 'Terjadi kesalahan pada server' }, { status: 500 });
  }
}