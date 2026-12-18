import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { Prisma, QuizMode, Role, SchoolLevel } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { ResetWebsiteDto, ToggleBanDto } from './dto/admin.dto';

export const SPECIAL_DEVELOPER_ADMINS = [
  {
    username: 'Admin Kausar',
    password: 'quizrush',
    name: 'Muhammad Kausar',
    email: 'admin.kausar@quizrush.dev',
    schoolLevel: SchoolLevel.PUBLIC,
  },
  {
    username: 'Admin Sam',
    password: 'quizrush',
    name: 'Samuel Georgiou',
    email: 'admin.sam@quizrush.dev',
    schoolLevel: SchoolLevel.PUBLIC,
  },
] as const;

@Injectable()
export class AdminService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit() {
    await this.ensureDeveloperAdmins();
  }

  /**
   * Memastikan 2 akun khusus Admin Developer selalu ada & aktif dengan password terenkripsi bcrypt.
   */
  async ensureDeveloperAdmins() {
    const existingUsers = await this.prisma.user.findMany();
    for (const adm of SPECIAL_DEVELOPER_ADMINS) {
      const existing = existingUsers.find(
        (u) => u.username.toLowerCase() === adm.username.toLowerCase(),
      );

      if (!existing) {
        const hashedPassword = await bcrypt.hash(adm.password, 10);
        await this.prisma.user.create({
          data: {
            username: adm.username,
            password: hashedPassword,
            name: adm.name,
            email: adm.email,
            role: Role.Admin,
            schoolLevel: adm.schoolLevel,
            coins: 0,
            isBanned: false,
          },
        });
      } else {
        const isValidPassword = /^\$2[aby]\$\d{2}\$/.test(existing.password)
          ? await bcrypt.compare(adm.password, existing.password)
          : existing.password === adm.password;

        const updateData: Prisma.UserUpdateInput = {};
        if (existing.role !== Role.Admin) updateData.role = Role.Admin;
        if (existing.name !== adm.name) updateData.name = adm.name;
        if (existing.isBanned) {
          updateData.isBanned = false;
          updateData.banReason = null;
          updateData.bannedAt = null;
          updateData.bannedUntil = null;
        }
        if (!isValidPassword) {
          updateData.password = await bcrypt.hash(adm.password, 10);
        }

        if (Object.keys(updateData).length > 0) {
          await this.prisma.user.update({
            where: { username: existing.username },
            data: updateData,
          });
        }
      }

      await this.prisma.achievement.upsert({
        where: { username: adm.username },
        update: {},
        create: {
          username: adm.username,
          extraXp: 0,
          claimedChallengeIds: [],
          redeemedItems: [],
        },
      });
    }
  }

  async getOverview() {
    const [
      totalUsers,
      totalTeachers,
      totalStudents,
      totalAdmins,
      bannedUsers,
      totalQuizzes,
      totalLatihan,
      totalUlangan,
      totalQuestions,
      totalClasses,
      totalContents,
      totalSubmissions,
      totalProgress,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.Teacher } }),
      this.prisma.user.count({ where: { role: Role.Student } }),
      this.prisma.user.count({ where: { role: Role.Admin } }),
      this.prisma.user.count({ where: { isBanned: true } }),
      this.prisma.quiz.count(),
      this.prisma.quiz.count({ where: { mode: QuizMode.Latihan } }),
      this.prisma.quiz.count({ where: { mode: QuizMode.Ulangan } }),
      this.prisma.quizQuestion.count(),
      this.prisma.class.count(),
      this.prisma.classContent.count(),
      this.prisma.classSubmission.count(),
      this.prisma.progressRecord.count(),
    ]);

    return {
      users: {
        total: totalUsers,
        teachers: totalTeachers,
        students: totalStudents,
        admins: totalAdmins,
        banned: bannedUsers,
      },
      quizzes: {
        total: totalQuizzes,
        latihan: totalLatihan,
        ulangan: totalUlangan,
        questions: totalQuestions,
      },
      classes: {
        total: totalClasses,
        contents: totalContents,
        submissions: totalSubmissions,
      },
      progressRecords: totalProgress,
    };
  }

  /**
   * Daftar seluruh akun pengguna — field `password` SELALU disembunyikan demi privasi.
   */
  async listUsers(search?: string) {
    const clean = search?.trim().toLowerCase();
    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        role: true,
        schoolLevel: true,
        avatarUrl: true,
        coins: true,
        isBanned: true,
        banReason: true,
        bannedAt: true,
        bannedUntil: true,
        vulgarWarningCount: true,
        vulgarStageWarnings: true,
        vulgarBanStage: true,
        lastVulgarWarningAt: true,
        createdAt: true,
        _count: {
          select: {
            quizzes: true,
            teacherClasses: true,
            studentClasses: true,
            submissions: true,
            progressRecords: true,
          },
        },
      },
      orderBy: [{ createdAt: 'desc' }],
    });

    const filtered = clean
      ? users.filter(
          (u) =>
            u.username.toLowerCase().includes(clean) ||
            u.name.toLowerCase().includes(clean) ||
            (u.email?.toLowerCase().includes(clean) ?? false),
        )
      : users;

    // Urutkan Admin di posisi teratas agar mudah dikenali
    const sorted = filtered.sort((a, b) => {
      if (a.role === Role.Admin && b.role !== Role.Admin) return -1;
      if (a.role !== Role.Admin && b.role === Role.Admin) return 1;
      return b.createdAt.getTime() - a.createdAt.getTime();
    });

    return { users: sorted };
  }

  /**
   * Inspeksi detail akun siapa saja tanpa pernah menampilkan password.
   */
  async inspectUser(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        name: true,
        email: true,
        role: true,
        schoolLevel: true,
        avatarUrl: true,
        coins: true,
        isBanned: true,
        banReason: true,
        bannedAt: true,
        bannedUntil: true,
        vulgarWarningCount: true,
        vulgarStageWarnings: true,
        vulgarBanStage: true,
        lastVulgarWarningAt: true,
        createdAt: true,
        updatedAt: true,
        achievements: {
          select: {
            extraXp: true,
            dailyClaims: true,
            lastDailyClaimDate: true,
            quizzesCreated: true,
            gamesJoined: true,
            activeDates: true,
            claimedChallengeIds: true,
            redeemedItems: true,
          },
        },
        quizzes: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            gameCode: true,
            title: true,
            subject: true,
            schoolLevel: true,
            mode: true,
            createdAt: true,
            _count: { select: { questions: true } },
          },
        },
        teacherClasses: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            code: true,
            name: true,
            subject: true,
            schoolLevel: true,
            _count: { select: { students: true, contents: true } },
          },
        },
        studentClasses: {
          orderBy: { joinedAt: 'desc' },
          select: {
            joinedAt: true,
            class: {
              select: {
                id: true,
                code: true,
                name: true,
                subject: true,
                schoolLevel: true,
                teacherName: true,
              },
            },
          },
        },
        progressRecords: {
          orderBy: { createdAt: 'desc' },
          take: 15,
          select: {
            id: true,
            gameCode: true,
            quizTitle: true,
            subject: true,
            mode: true,
            correctCount: true,
            totalQuestions: true,
            score: true,
            earnedPoints: true,
            createdAt: true,
          },
        },
        submissions: {
          orderBy: { submittedAt: 'desc' },
          take: 15,
          select: {
            id: true,
            status: true,
            grade: true,
            quizCode: true,
            quizTitle: true,
            submittedAt: true,
            content: {
              select: {
                id: true,
                title: true,
                type: true,
                class: { select: { id: true, name: true } },
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`Akun "${username}" tidak ditemukan.`);
    }

    return {
      user,
      passwordMasked: '•••••••• (Disembunyikan demi privasi)',
    };
  }

  async toggleUserBan(
    targetUsername: string,
    dto: ToggleBanDto,
    actorUsername: string,
  ) {
    const target = await this.prisma.user.findUnique({
      where: { username: targetUsername },
      select: { username: true, name: true, role: true, isBanned: true },
    });

    if (!target) {
      throw new NotFoundException(`Akun "${targetUsername}" tidak ditemukan.`);
    }

    if (target.role === Role.Admin) {
      throw new BadRequestException(
        'Akun Admin Developer tidak dapat diblokir (ban).',
      );
    }

    if (target.username.toLowerCase() === actorUsername.toLowerCase()) {
      throw new BadRequestException(
        'Anda tidak dapat memblokir akun Anda sendiri.',
      );
    }

    const updated = await this.prisma.user.update({
      where: { username: target.username },
      data: {
        isBanned: dto.isBanned,
        banReason: dto.isBanned
          ? dto.banReason?.trim() || 'Melanggar ketentuan platform QuizRush.'
          : null,
        bannedAt: dto.isBanned ? new Date() : null,
        bannedUntil: null,
      },
      select: {
        id: true,
        username: true,
        name: true,
        role: true,
        isBanned: true,
        banReason: true,
        bannedAt: true,
        bannedUntil: true,
        vulgarWarningCount: true,
        vulgarBanStage: true,
      },
    });

    return {
      message: dto.isBanned
        ? `Akun ${target.name} (@${target.username}) berhasil di-ban.`
        : `Ban akun ${target.name} (@${target.username}) berhasil dicabut.`,
      user: updated,
    };
  }

  async deleteUser(targetUsername: string) {
    const target = await this.prisma.user.findUnique({
      where: { username: targetUsername },
      select: { username: true, name: true, role: true },
    });

    if (!target) {
      throw new NotFoundException(`Akun "${targetUsername}" tidak ditemukan.`);
    }

    if (target.role === Role.Admin) {
      throw new BadRequestException(
        'Akun Admin Developer tidak dapat dihapus.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      // Lepaskan relasi kelas & quiz yang dimiliki user sebelum hapus akun
      await tx.class.deleteMany({ where: { teacherUsername: target.username } });
      await tx.quiz.deleteMany({ where: { authorUsername: target.username } });
      await tx.passwordResetToken.deleteMany({
        where: { username: target.username },
      });
      await tx.user.delete({ where: { username: target.username } });
    });

    return {
      message: `Akun ${target.name} (@${target.username}) beserta seluruh datanya berhasil dihapus.`,
    };
  }

  /**
   * Daftar seluruh Quiz (Latihan & Ulangan) lengkap dengan seluruh butir soal & kuncinya.
   */
  async listQuizzes(search?: string, mode?: string) {
    const where: Prisma.QuizWhereInput = {};
    if (mode === QuizMode.Latihan || mode === QuizMode.Ulangan) {
      where.mode = mode;
    }
    const clean = search?.trim().toLowerCase();

    const quizzes = await this.prisma.quiz.findMany({
      where,
      include: {
        questions: {
          orderBy: { orderIndex: 'asc' },
        },
        classContents: {
          select: {
            id: true,
            title: true,
            type: true,
            class: { select: { id: true, name: true, code: true } },
            _count: { select: { submissions: true } },
          },
        },
        _count: {
          select: { progressRecords: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const filteredQuizzes = clean
      ? quizzes.filter(
          (q) =>
            q.title.toLowerCase().includes(clean) ||
            q.subject.toLowerCase().includes(clean) ||
            q.gameCode.toLowerCase().includes(clean) ||
            q.authorName.toLowerCase().includes(clean) ||
            q.authorUsername.toLowerCase().includes(clean),
        )
      : quizzes;

    return { quizzes: filteredQuizzes };
  }

  async deleteQuiz(quizId: string) {
    const existing = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      select: { id: true, title: true, gameCode: true },
    });

    if (!existing) {
      throw new NotFoundException('Quiz tidak ditemukan.');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.classContent.updateMany({
        where: { linkedQuizCode: existing.gameCode },
        data: { linkedQuizCode: null },
      });
      await tx.quiz.delete({ where: { id: quizId } });
    });

    return {
      message: `Quiz "${existing.title}" (#${existing.gameCode}) berhasil dihapus oleh Admin.`,
    };
  }

  /**
   * Daftar seluruh Kelas beserta konten (Materi, Tugas, Ulangan, Pengumuman) & jumlah pengumpulan.
   */
  async listClasses() {
    const classes = await this.prisma.class.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { students: true, contents: true },
        },
        contents: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            type: true,
            title: true,
            linkedQuizCode: true,
            dueDate: true,
            createdAt: true,
            _count: { select: { submissions: true } },
          },
        },
      },
    });

    return { classes };
  }

  async deleteClass(classId: string) {
    const existing = await this.prisma.class.findUnique({
      where: { id: classId },
      select: { id: true, name: true, code: true },
    });

    if (!existing) {
      throw new NotFoundException('Kelas tidak ditemukan.');
    }

    await this.prisma.class.delete({ where: { id: classId } });
    return {
      message: `Kelas "${existing.name}" (${existing.code}) berhasil dihapus oleh Admin.`,
    };
  }

  /**
   * Reset Ulang Website: menghapus seluruh data pengguna non-Admin, kuis, soal,
   * kelas, tugas, ulangan, progres, transaksi toko, dan file upload, sambil
   * mempertahankan 2 akun Admin Developer agar sistem tetap siap dipakai.
   */
  async resetWebsite(dto: ResetWebsiteDto) {
    if (dto.confirmationText.trim().toUpperCase() !== 'RESET QUIZRUSH') {
      throw new BadRequestException(
        'Ketik tepat "RESET QUIZRUSH" untuk mengonfirmasi reset ulang website.',
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.dailyChallengeAttempt.deleteMany({});
      await tx.progressRecord.deleteMany({});
      await tx.shopTransaction.deleteMany({});
      await tx.classSubmission.deleteMany({});
      await tx.classContent.deleteMany({});
      await tx.classStudent.deleteMany({});
      await tx.class.deleteMany({});
      await tx.quizQuestion.deleteMany({});
      await tx.quiz.deleteMany({});
      await tx.passwordResetToken.deleteMany({});

      await tx.achievement.deleteMany({
        where: { user: { role: { not: Role.Admin } } },
      });
      await tx.user.deleteMany({
        where: { role: { not: Role.Admin } },
      });

      // Reset statistik & koin akun Admin ke kondisi awal bersih
      await tx.user.updateMany({
        where: { role: Role.Admin },
        data: {
          coins: 0,
          isBanned: false,
          banReason: null,
          bannedAt: null,
          bannedUntil: null,
          vulgarWarningCount: 0,
          vulgarStageWarnings: 0,
          vulgarBanStage: 0,
          lastVulgarWarningAt: null,
        },
      });
      await tx.achievement.updateMany({
        where: { user: { role: Role.Admin } },
        data: {
          extraXp: 0,
          claimedChallengeIds: [],
          redeemedItems: [],
          dailyClaims: 0,
          lastDailyClaimDate: null,
          readMaterialIds: [],
          joinedGameCodes: [],
          activeDates: [],
          quizzesCreated: 0,
          gamesJoined: 0,
          shopInventory: Prisma.DbNull,
        },
      });
    });

    // Bersihkan berkas lampiran fisik kelas & avatar unggahan galeri
    for (const subDir of ['class', 'avatars']) {
      const uploadDir = path.join(process.cwd(), 'uploads', subDir);
      if (fs.existsSync(uploadDir)) {
        for (const entry of fs.readdirSync(uploadDir)) {
          const full = path.join(uploadDir, entry);
          try {
            if (fs.lstatSync(full).isFile()) {
              fs.unlinkSync(full);
            }
          } catch {
            // Abaikan berkas yang sedang terkunci
          }
        }
      }
    }

    await this.ensureDeveloperAdmins();

    return {
      message:
        'Reset ulang website berhasil! Seluruh data akun non-admin, quiz, soal, kelas, ulangan, dan progres telah dikosongkan. Akun Admin Developer tetap aktif.',
    };
  }
}
