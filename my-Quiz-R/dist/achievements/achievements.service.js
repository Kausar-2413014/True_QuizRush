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
exports.AchievementsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const REDEEM_CATALOG = {
    frame_aurora: {
        id: 'frame_aurora',
        name: 'Bingkai Profil Aurora Neon',
        cost: 300,
    },
    powerup_time: {
        id: 'powerup_time',
        name: 'Paket 3x Tambah Waktu',
        cost: 200,
    },
    title_champion: {
        id: 'title_champion',
        name: 'Gelar Estetik "Bintang Kelas"',
        cost: 500,
    },
};
let AchievementsService = class AchievementsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async ensureAchievement(username) {
        return this.prisma.achievement.upsert({
            where: { username },
            update: {},
            create: {
                username,
                extraXp: 0,
                claimedChallengeIds: [],
                redeemedItems: [],
                dailyClaims: 0,
                readMaterialIds: [],
                joinedGameCodes: [],
                activeDates: [],
                quizzesCreated: 0,
                gamesJoined: 0,
            },
        });
    }
    buildTeacherData(metrics, claimedIds, currentXpEstimate) {
        const challenges = [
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
        const totalPosts = metrics.teacherMaterialsCount +
            metrics.teacherTasksExamsCount +
            metrics.teacherAnnouncementsCount;
        const baseBadges = [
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
    buildStudentData(metrics, claimedIds, currentXpEstimate) {
        const totalQuizSessions = metrics.gamesJoined + metrics.quizzesCreated;
        const challenges = [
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
        const baseBadges = [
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
    evaluateForUser(role, metrics, claimedIds, extraXp) {
        const firstPass = role === 'Teacher'
            ? this.buildTeacherData(metrics, claimedIds, extraXp)
            : this.buildStudentData(metrics, claimedIds, extraXp);
        const firstPassXp = firstPass.badges
            .filter((b) => b.unlocked)
            .reduce((sum, b) => sum + b.xpBonus, 0) + extraXp;
        const secondPass = role === 'Teacher'
            ? this.buildTeacherData(metrics, claimedIds, firstPassXp)
            : this.buildStudentData(metrics, claimedIds, firstPassXp);
        const totalXp = secondPass.badges
            .filter((b) => b.unlocked)
            .reduce((sum, b) => sum + b.xpBonus, 0) + extraXp;
        return { ...secondPass, totalXp };
    }
    async computeMetricsForUser(username) {
        const record = await this.ensureAchievement(username);
        const [ownedClasses, joinedClassesCount, quizzesCount] = await Promise.all([
            this.prisma.class.findMany({
                where: { teacherUsername: username },
                include: {
                    students: { select: { id: true } },
                    contents: { select: { type: true } },
                },
            }),
            this.prisma.classStudent.count({
                where: { studentUsername: username },
            }),
            this.prisma.quiz.count({
                where: { authorUsername: username },
            }),
        ]);
        const teacherTotalStudents = ownedClasses.reduce((sum, c) => sum + c.students.length, 0);
        const allTeacherContents = ownedClasses.flatMap((c) => c.contents);
        const teacherMaterialsCount = allTeacherContents.filter((i) => i.type === 'Materi').length;
        const teacherTasksExamsCount = allTeacherContents.filter((i) => i.type === 'Tugas' || i.type === 'Ulangan').length;
        const teacherAnnouncementsCount = allTeacherContents.filter((i) => i.type === 'Pengumuman').length;
        const quizzesCreated = Math.max(quizzesCount, record.quizzesCreated);
        return {
            record,
            metrics: {
                teacherClassesCount: ownedClasses.length,
                teacherTotalStudents,
                teacherMaterialsCount,
                teacherTasksExamsCount,
                teacherAnnouncementsCount,
                studentClassesJoined: joinedClassesCount,
                studentMaterialsRead: record.readMaterialIds.length,
                quizzesCreated,
                gamesJoined: record.gamesJoined,
                dailyClaims: record.dailyClaims,
                streakDays: record.activeDates.length,
            },
        };
    }
    async getAchievements(username) {
        const user = await this.prisma.user.findUnique({
            where: { username },
            select: {
                username: true,
                name: true,
                role: true,
                schoolLevel: true,
                avatarUrl: true,
                coins: true,
            },
        });
        if (!user) {
            throw new common_1.NotFoundException('Akun tidak ditemukan.');
        }
        const { record, metrics } = await this.computeMetricsForUser(username);
        const { challenges, badges, totalXp } = this.evaluateForUser(user.role, metrics, record.claimedChallengeIds, record.extraXp);
        const xpPerLevel = 300;
        const level = Math.max(1, Math.floor(totalXp / xpPerLevel) + 1);
        const currentLevelXp = totalXp % xpPerLevel;
        let rankDisplay = '-';
        if (totalXp > 0) {
            const [sameRoleUsers, allAchievements, allClasses, studentJoinCounts, quizCounts] = await Promise.all([
                this.prisma.user.findMany({
                    where: { role: user.role },
                    select: { username: true, role: true },
                }),
                this.prisma.achievement.findMany({
                    where: { user: { role: user.role } },
                }),
                this.prisma.class.findMany({
                    where: { teacher: { role: user.role } },
                    select: {
                        teacherUsername: true,
                        students: { select: { id: true } },
                        contents: { select: { type: true } },
                    },
                }),
                this.prisma.classStudent.groupBy({
                    by: ['studentUsername'],
                    _count: { _all: true },
                }),
                this.prisma.quiz.groupBy({
                    by: ['authorUsername'],
                    _count: { _all: true },
                }),
            ]);
            const achMap = new Map(allAchievements.map((a) => [a.username, a]));
            const joinCountMap = new Map(studentJoinCounts.map((row) => [row.studentUsername, row._count._all]));
            const quizCountMap = new Map(quizCounts.map((row) => [row.authorUsername, row._count._all]));
            const classesByTeacher = new Map();
            for (const cls of allClasses) {
                const list = classesByTeacher.get(cls.teacherUsername) || [];
                list.push(cls);
                classesByTeacher.set(cls.teacherUsername, list);
            }
            const leaderboard = sameRoleUsers.map((u) => {
                if (u.username === username) {
                    return { username: u.username, xp: totalXp };
                }
                const rec = achMap.get(u.username);
                const owned = classesByTeacher.get(u.username) || [];
                const allContents = owned.flatMap((c) => c.contents);
                const otherMetrics = {
                    teacherClassesCount: owned.length,
                    teacherTotalStudents: owned.reduce((sum, c) => sum + c.students.length, 0),
                    teacherMaterialsCount: allContents.filter((i) => i.type === 'Materi').length,
                    teacherTasksExamsCount: allContents.filter((i) => i.type === 'Tugas' || i.type === 'Ulangan').length,
                    teacherAnnouncementsCount: allContents.filter((i) => i.type === 'Pengumuman')
                        .length,
                    studentClassesJoined: joinCountMap.get(u.username) ?? 0,
                    studentMaterialsRead: rec?.readMaterialIds.length ?? 0,
                    quizzesCreated: Math.max(quizCountMap.get(u.username) ?? 0, rec?.quizzesCreated ?? 0),
                    gamesJoined: rec?.gamesJoined ?? 0,
                    dailyClaims: rec?.dailyClaims ?? 0,
                    streakDays: rec?.activeDates.length ?? 0,
                };
                const evalOther = this.evaluateForUser(u.role, otherMetrics, rec?.claimedChallengeIds ?? [], rec?.extraXp ?? 0);
                return { username: u.username, xp: evalOther.totalXp };
            });
            leaderboard.sort((a, b) => b.xp - a.xp);
            const pos = leaderboard.findIndex((entry) => entry.username === username);
            if (pos !== -1) {
                rankDisplay = `#${pos + 1}`;
            }
        }
        return {
            profile: {
                name: user.name,
                username: user.username,
                role: user.role,
                schoolLevel: user.schoolLevel,
                avatarUrl: user.avatarUrl ?? null,
                coins: user.coins,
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
            redeemedItems: record.redeemedItems,
            achievement: record,
        };
    }
    async trackEvent(username, event, refId) {
        const record = await this.ensureAchievement(username);
        const today = new Date().toISOString().slice(0, 10);
        const activeDates = record.activeDates.includes(today)
            ? record.activeDates
            : [...record.activeDates, today];
        const updateData = { activeDates };
        if (event === 'quiz_created') {
            updateData.quizzesCreated = record.quizzesCreated + 1;
        }
        else if (event === 'game_joined') {
            if (refId) {
                if (!record.joinedGameCodes.includes(refId)) {
                    updateData.joinedGameCodes = [...record.joinedGameCodes, refId];
                    updateData.gamesJoined = record.gamesJoined + 1;
                }
            }
            else {
                updateData.gamesJoined = record.gamesJoined + 1;
            }
        }
        else if (event === 'daily_claimed') {
            updateData.dailyClaims = record.dailyClaims + 1;
        }
        else if (event === 'material_read' && refId) {
            if (!record.readMaterialIds.includes(refId)) {
                updateData.readMaterialIds = [...record.readMaterialIds, refId];
            }
        }
        await this.prisma.achievement.update({
            where: { username },
            data: updateData,
        });
        return { ok: true };
    }
    async claimChallenge(username, challengeId) {
        const user = await this.prisma.user.findUnique({
            where: { username },
            select: { role: true },
        });
        if (!user) {
            throw new common_1.NotFoundException('Akun tidak ditemukan.');
        }
        const { record, metrics } = await this.computeMetricsForUser(username);
        const { challenges } = this.evaluateForUser(user.role, metrics, record.claimedChallengeIds, record.extraXp);
        const targetChallenge = challenges.find((c) => c.id === challengeId);
        if (!targetChallenge) {
            throw new common_1.NotFoundException('Misi tidak ditemukan untuk peran akun Anda.');
        }
        if (record.claimedChallengeIds.includes(challengeId)) {
            throw new common_1.BadRequestException('Hadiah misi sudah diklaim.');
        }
        if (targetChallenge.current < targetChallenge.target) {
            throw new common_1.BadRequestException('Syarat misi belum terpenuhi untuk diklaim.');
        }
        const xpReward = targetChallenge.xpReward;
        const coinReward = targetChallenge.coinReward;
        await this.prisma.$transaction(async (tx) => {
            const latest = await tx.achievement.findUnique({
                where: { username },
                select: { claimedChallengeIds: true },
            });
            if (latest?.claimedChallengeIds.includes(challengeId)) {
                throw new common_1.BadRequestException('Hadiah misi sudah diklaim.');
            }
            await tx.achievement.update({
                where: { username },
                data: {
                    claimedChallengeIds: [...(latest?.claimedChallengeIds || []), challengeId],
                    extraXp: { increment: xpReward },
                },
            });
            if (coinReward > 0) {
                await tx.user.update({
                    where: { username },
                    data: { coins: { increment: coinReward } },
                });
            }
        });
        return {
            message: `Selamat! Kamu mendapatkan +${xpReward} XP dan +${coinReward} Koin!`,
        };
    }
    async redeemItem(username, itemId) {
        const catalogItem = REDEEM_CATALOG[itemId];
        if (!catalogItem) {
            throw new common_1.NotFoundException('Item penukaran tidak ditemukan.');
        }
        const { name: itemName, cost } = catalogItem;
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { username },
                select: { coins: true },
            });
            if (!user) {
                throw new common_1.NotFoundException('Akun tidak ditemukan.');
            }
            const record = await tx.achievement.upsert({
                where: { username },
                update: {},
                create: { username },
            });
            if (record.redeemedItems.includes(itemId)) {
                throw new common_1.BadRequestException('Item ini sudah kamu miliki.');
            }
            if (user.coins < cost) {
                throw new common_1.BadRequestException('Saldo koin tidak mencukupi.');
            }
            const updatedUser = await tx.user.update({
                where: { username },
                data: { coins: { decrement: cost } },
                select: { coins: true },
            });
            await tx.achievement.update({
                where: { username },
                data: {
                    redeemedItems: [...record.redeemedItems, itemId],
                },
            });
            return {
                message: `Berhasil menukar "${itemName}"!`,
                newCoins: updatedUser.coins,
            };
        });
    }
    async claimDailyReward(username) {
        const today = new Date().toISOString().slice(0, 10);
        const reward = 500;
        return this.prisma.$transaction(async (tx) => {
            const user = await tx.user.findUnique({
                where: { username },
                select: { coins: true },
            });
            if (!user) {
                throw new common_1.NotFoundException('Akun tidak ditemukan.');
            }
            const record = await tx.achievement.upsert({
                where: { username },
                update: {},
                create: { username },
            });
            if (record.lastDailyClaimDate === today) {
                throw new common_1.BadRequestException('Bonus koin harian hari ini sudah diklaim.');
            }
            const updatedUser = await tx.user.update({
                where: { username },
                data: { coins: { increment: reward } },
                select: { coins: true },
            });
            const activeDates = record.activeDates.includes(today)
                ? record.activeDates
                : [...record.activeDates, today];
            await tx.achievement.update({
                where: { username },
                data: {
                    lastDailyClaimDate: today,
                    dailyClaims: { increment: 1 },
                    activeDates,
                },
            });
            return {
                message: `Klaim harian berhasil! +${reward} Koin ditambahkan.`,
                newCoins: updatedUser.coins,
            };
        });
    }
};
exports.AchievementsService = AchievementsService;
exports.AchievementsService = AchievementsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AchievementsService);
