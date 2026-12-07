import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, SchoolLevel } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  DAILY_CHALLENGE_BANK,
  DailyChallengeQuestion,
} from './daily-challenge.bank';
import { SubmitDailyChallengeDto } from './dto/daily-challenge.dto';

const DAILY_QUESTION_COUNT = 5;
const MAX_DAILY_REWARD_COINS = 50;

interface PreparedDailyQuestion {
  id: string;
  category: string;
  prompt: string;
  options: [string, string, string, string];
  correctOptionIndex: number;
  funFact: string;
}

@Injectable()
export class DailyChallengeService {
  constructor(private readonly prisma: PrismaService) {}

  private getIndonesiaDateInfo(): { dateKey: string; nextResetAt: string } {
    // Zona waktu Indonesia Barat (WIB / UTC+7) agar konsisten untuk seluruh pengguna
    const offsetMs = 7 * 60 * 60 * 1000;
    const nowWib = new Date(Date.now() + offsetMs);
    const year = nowWib.getUTCFullYear();
    const month = String(nowWib.getUTCMonth() + 1).padStart(2, '0');
    const day = String(nowWib.getUTCDate()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;
    const nextMidnightUtcMs =
      Date.UTC(year, nowWib.getUTCMonth(), nowWib.getUTCDate() + 1, 0, 0, 0) -
      offsetMs;

    return {
      dateKey,
      nextResetAt: new Date(nextMidnightUtcMs).toISOString(),
    };
  }

  private hashSeed(seedText: string): number {
    let h = 2166136261;
    for (let i = 0; i < seedText.length; i++) {
      h ^= seedText.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  private createPrng(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  private selectDailyQuestions(
    username: string,
    schoolLevel: SchoolLevel,
    dateKey: string,
  ): PreparedDailyQuestion[] {
    const levelPool: DailyChallengeQuestion[] = DAILY_CHALLENGE_BANK.filter(
      (q) => q.schoolLevel === schoolLevel,
    );
    const pool =
      levelPool.length >= DAILY_QUESTION_COUNT
        ? [...levelPool]
        : [...DAILY_CHALLENGE_BANK];

    const rand = this.createPrng(
      this.hashSeed(`${dateKey}:${schoolLevel}:${username.toLowerCase()}`),
    );

    // Fisher-Yates shuffle deterministik harian
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const picked = pool.slice(0, DAILY_QUESTION_COUNT);

    // Acak urutan opsi A-D secara deterministik per soal
    return picked.map((q) => {
      const perm = [0, 1, 2, 3];
      for (let i = perm.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [perm[i], perm[j]] = [perm[j], perm[i]];
      }

      const shuffledOptions = perm.map((oldIdx) => q.options[oldIdx]) as [
        string,
        string,
        string,
        string,
      ];
      const newCorrectIdx = perm.indexOf(q.correctOptionIndex);

      return {
        id: q.id,
        category: q.category,
        prompt: q.prompt,
        options: shuffledOptions,
        correctOptionIndex: newCorrectIdx,
        funFact: q.funFact,
      };
    });
  }

  async getTodayChallenge(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      select: {
        username: true,
        name: true,
        schoolLevel: true,
        coins: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Akun tidak ditemukan.');
    }

    const { dateKey, nextResetAt } = this.getIndonesiaDateInfo();
    const existing = await this.prisma.dailyChallengeAttempt.findUnique({
      where: {
        username_dateKey: {
          username,
          dateKey,
        },
      },
    });

    if (existing) {
      return {
        dateKey,
        nextResetAt,
        schoolLevel: user.schoolLevel,
        maxRewardCoins: MAX_DAILY_REWARD_COINS,
        totalQuestions: existing.totalQuestions,
        rewardPerCorrect: Math.round(
          MAX_DAILY_REWARD_COINS / Math.max(1, existing.totalQuestions),
        ),
        completedToday: true,
        currentCoins: user.coins,
        attempt: {
          correctCount: existing.correctCount,
          wrongCount: existing.wrongCount,
          totalQuestions: existing.totalQuestions,
          rewardCoins: existing.rewardCoins,
          completedAt: existing.completedAt.toISOString(),
          review: Array.isArray(existing.review) ? existing.review : [],
        },
        questions: [],
      };
    }

    const prepared = this.selectDailyQuestions(
      user.username,
      user.schoolLevel,
      dateKey,
    );

    return {
      dateKey,
      nextResetAt,
      schoolLevel: user.schoolLevel,
      maxRewardCoins: MAX_DAILY_REWARD_COINS,
      totalQuestions: prepared.length,
      rewardPerCorrect: Math.round(
        MAX_DAILY_REWARD_COINS / Math.max(1, prepared.length),
      ),
      completedToday: false,
      currentCoins: user.coins,
      attempt: null,
      questions: prepared.map((q) => ({
        id: q.id,
        category: q.category,
        prompt: q.prompt,
        options: q.options,
      })),
    };
  }

  async submitTodayChallenge(username: string, dto: SubmitDailyChallengeDto) {
    const { dateKey, nextResetAt } = this.getIndonesiaDateInfo();

    try {
      return await this.prisma.$transaction(async (tx) => {
        const user = await tx.user.findUnique({
          where: { username },
          select: {
            username: true,
            name: true,
            schoolLevel: true,
            coins: true,
          },
        });

        if (!user) {
          throw new NotFoundException('Akun tidak ditemukan.');
        }

        const existing = await tx.dailyChallengeAttempt.findUnique({
          where: {
            username_dateKey: {
              username,
              dateKey,
            },
          },
        });

        if (existing) {
          throw new BadRequestException(
            'Tantangan Harian hanya bisa dimainkan 1 kali sehari. Coba lagi besok ya!',
          );
        }

        const prepared = this.selectDailyQuestions(
          user.username,
          user.schoolLevel,
          dateKey,
        );
        const answerByQuestionId = new Map<string, number>();
        for (const ans of dto.answers) {
          answerByQuestionId.set(ans.questionId, ans.selectedIndex);
        }

        let correctCount = 0;
        let wrongCount = 0;

        const review = prepared.map((q) => {
          const selectedIndex = answerByQuestionId.has(q.id)
            ? answerByQuestionId.get(q.id)!
            : -1;
          const isCorrect = selectedIndex === q.correctOptionIndex;
          if (isCorrect) correctCount += 1;
          else wrongCount += 1;

          return {
            questionId: q.id,
            category: q.category,
            prompt: q.prompt,
            options: q.options,
            selectedIndex,
            correctOptionIndex: q.correctOptionIndex,
            isCorrect,
            funFact: q.funFact,
          };
        });

        const totalQuestions = prepared.length;
        // Hadiah maks. 50 Koin jika benar semua; proporsional berdasarkan jumlah benar & salah
        const rewardCoins = Math.max(
          0,
          Math.min(
            MAX_DAILY_REWARD_COINS,
            Math.round((correctCount / Math.max(1, totalQuestions)) * MAX_DAILY_REWARD_COINS),
          ),
        );

        const createdAttempt = await tx.dailyChallengeAttempt.create({
          data: {
            username,
            dateKey,
            schoolLevel: user.schoolLevel,
            correctCount,
            wrongCount,
            totalQuestions,
            rewardCoins,
            questionIds: prepared.map((q) => q.id),
            review: review as unknown as Prisma.InputJsonValue,
          },
        });

        let newCoins = user.coins;
        if (rewardCoins > 0) {
          const updatedUser = await tx.user.update({
            where: { username },
            data: { coins: { increment: rewardCoins } },
            select: { coins: true },
          });
          newCoins = updatedUser.coins;
        }

        const achievement = await tx.achievement.upsert({
          where: { username },
          update: {},
          create: { username },
        });
        if (!achievement.activeDates.includes(dateKey)) {
          await tx.achievement.update({
            where: { username },
            data: { activeDates: [...achievement.activeDates, dateKey] },
          });
        }

        return {
          message:
            correctCount === totalQuestions
              ? `Sempurna! Semua ${totalQuestions} soal benar — kamu mendapat +${rewardCoins} Koin!`
              : rewardCoins > 0
              ? `Bagus! Benar ${correctCount}, Salah ${wrongCount} — kamu mendapat +${rewardCoins} Koin!`
              : 'Belum ada jawaban benar hari ini (0 Koin). Coba lagi besok ya!',
          dateKey,
          nextResetAt,
          maxRewardCoins: MAX_DAILY_REWARD_COINS,
          newCoins,
          attempt: {
            correctCount,
            wrongCount,
            totalQuestions,
            rewardCoins,
            completedAt: createdAttempt.completedAt.toISOString(),
            review,
          },
        };
      });
    } catch (error: unknown) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new BadRequestException(
          'Tantangan Harian hanya bisa dimainkan 1 kali sehari. Coba lagi besok ya!',
        );
      }
      throw error;
    }
  }
}
