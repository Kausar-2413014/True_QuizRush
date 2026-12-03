import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import {
  ALL_MINIGAMES,
  ALL_POWERUPS,
  CreatedQuizRecord,
  QuizQuestion,
  SchoolLevel,
} from '@/app/Createquiz/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const QUIZZES_FILE = path.join(DATA_DIR, 'quizzes.json');

function generateUniqueGameCode(existing: CreatedQuizRecord[]): string {
  const usedCodes = new Set(existing.map((q) => q.gameCode).filter(Boolean));
  let code = '';
  do {
    code = String(Math.floor(100000 + Math.random() * 900000));
  } while (usedCodes.has(code));
  return code;
}

async function readQuizzes(): Promise<CreatedQuizRecord[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(QUIZZES_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as CreatedQuizRecord[];

    let updated = false;
    for (const q of parsed) {
      if (!q.gameCode || !/^\d{6}$/.test(q.gameCode)) {
        q.gameCode = generateUniqueGameCode(parsed);
        updated = true;
      }
    }

    if (updated) {
      await writeQuizzes(parsed);
    }

    return parsed;
  } catch {
    return [];
  }
}

async function writeQuizzes(quizzes: CreatedQuizRecord[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(QUIZZES_FILE, JSON.stringify(quizzes, null, 2), 'utf-8');
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code')?.trim();
  const author = searchParams.get('author')?.trim();

  const quizzes = await readQuizzes();

  if (code) {
    const found = quizzes.find((q) => q.gameCode === code);
    if (!found) {
      return NextResponse.json(
        { error: `Kode Quiz "${code}" tidak ditemukan.` },
        { status: 404 }
      );
    }
    return NextResponse.json({ quiz: found });
  }

  if (author) {
    const userQuizzes = quizzes.filter(
      (q) => q.authorUsername.toLowerCase() === author.toLowerCase()
    );
    return NextResponse.json({ quizzes: userQuizzes });
  }

  return NextResponse.json({ quizzes });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      subject,
      schoolLevel,
      mode,
      authorUsername,
      authorName,
      authorRole,
      questions,
      latihanSettings,
      ulanganSettings,
    } = body;

    if (!title || !subject || !authorUsername || !Array.isArray(questions)) {
      return NextResponse.json(
        { error: 'Data quiz tidak lengkap.' },
        { status: 400 }
      );
    }

    if (questions.length < 1) {
      return NextResponse.json(
        { error: 'Minimal harus ada 1 soal.' },
        { status: 400 }
      );
    }

    const safeMode =
      mode === 'Ulangan' && authorRole === 'Teacher' ? 'Ulangan' : 'Latihan';

    const validSchoolLevels: SchoolLevel[] = ['SD', 'SMP', 'SMA'];
    const safeSchoolLevel: SchoolLevel = validSchoolLevels.includes(
      schoolLevel as SchoolLevel
    )
      ? (schoolLevel as SchoolLevel)
      : 'SMP';

    const validPowerUpIds = new Set(ALL_POWERUPS.map((p) => p.id));
    const validMiniGameIds = new Set(ALL_MINIGAMES.map((mg) => mg.id));

    const fallbackDefaultQuestionSeconds = Math.max(
      5,
      Number(latihanSettings?.defaultQuestionSeconds) || 30
    );

    const sanitizedQuestions: QuizQuestion[] = questions.map(
      (q: QuizQuestion, idx: number) => {
        const parsedSec = Number(q.timeLimitSeconds);
        const safeQuestionSeconds =
          Number.isFinite(parsedSec) && parsedSec >= 5
            ? parsedSec
            : fallbackDefaultQuestionSeconds;

        return {
          id: q.id || `q-${Date.now()}-${idx}`,
          type: q.type === 'Esai' ? 'Esai' : 'PG',
          prompt: String(q.prompt || '').trim(),
          options:
            Array.isArray(q.options) && q.options.length === 4
              ? [
                  String(q.options[0] || ''),
                  String(q.options[1] || ''),
                  String(q.options[2] || ''),
                  String(q.options[3] || ''),
                ]
              : ['', '', '', ''],
          correctOptionIndex:
            typeof q.correctOptionIndex === 'number' &&
            q.correctOptionIndex >= 0 &&
            q.correctOptionIndex <= 3
              ? q.correctOptionIndex
              : 0,
          referenceKeywords: Array.isArray(q.referenceKeywords)
            ? q.referenceKeywords.map((k) => String(k).trim()).filter(Boolean)
            : [],
          keywordMatchMode:
            q.keywordMatchMode === 'all' ||
            q.keywordMatchMode === 'proportional'
              ? q.keywordMatchMode
              : 'any',
          essaySampleAnswer: q.essaySampleAnswer
            ? String(q.essaySampleAnswer).trim()
            : '',
          timeLimitSeconds: safeQuestionSeconds,
          basePoints: safeMode === 'Latihan' ? 100 : 0,
          miniGameId:
            q.miniGameId === 'none' ||
            q.miniGameId === 'auto' ||
            (q.miniGameId && validMiniGameIds.has(q.miniGameId))
              ? q.miniGameId
              : 'auto',
        };
      }
    );

    const existing = await readQuizzes();
    const gameCode = generateUniqueGameCode(existing);

    const newQuiz: CreatedQuizRecord = {
      id: `quiz-${Date.now()}`,
      gameCode,
      title: String(title).trim(),
      subject: String(subject).trim(),
      schoolLevel: safeSchoolLevel,
      mode: safeMode,
      authorUsername: String(authorUsername),
      authorName: String(authorName || authorUsername),
      authorRole: authorRole === 'Teacher' ? 'Teacher' : 'Student',
      questions: sanitizedQuestions,
      latihanSettings:
        safeMode === 'Latihan'
          ? {
              timeMode:
                latihanSettings?.timeMode === 'total_quiz'
                  ? 'total_quiz'
                  : 'per_question',
              defaultQuestionSeconds: fallbackDefaultQuestionSeconds,
              totalQuizMinutes: Math.max(
                1,
                Number(latihanSettings?.totalQuizMinutes) || 15
              ),
              powerUpsEnabled: Boolean(latihanSettings?.powerUpsEnabled ?? true),
              bannedPowerUpIds: Array.isArray(latihanSettings?.bannedPowerUpIds)
                ? latihanSettings.bannedPowerUpIds.filter((id: string) =>
                    validPowerUpIds.has(id)
                  )
                : [],
              correctStreakInterval: 3,
              wrongPenaltyInterval: 5,
              allowInventorySave: true,
              hasPoints: true,
              hasGrade: true,
              miniGamesEnabled: Boolean(
                latihanSettings?.miniGamesEnabled ?? true
              ),
              miniGameMode:
                latihanSettings?.miniGameMode === 'manual_per_question'
                  ? 'manual_per_question'
                  : 'random_pool',
              disabledMiniGameIds: Array.isArray(
                latihanSettings?.disabledMiniGameIds
              )
                ? latihanSettings.disabledMiniGameIds.filter((id: string) =>
                    validMiniGameIds.has(id)
                  )
                : [],
            }
          : undefined,
      ulanganSettings:
        safeMode === 'Ulangan'
          ? {
              totalQuizMinutes: Math.max(
                5,
                Number(ulanganSettings?.totalQuizMinutes) || 45
              ),
              powerUpsEnabled: false,
              allowSkipQuestion: Boolean(
                ulanganSettings?.allowSkipQuestion ?? true
              ),
              allowDoubtfulMark: Boolean(
                ulanganSettings?.allowDoubtfulMark ?? true
              ),
              allowStudentViewGradeAfterFinish: Boolean(
                ulanganSettings?.allowStudentViewGradeAfterFinish ?? false
              ),
              hasPoints: false,
              hasGrade: true,
            }
          : undefined,
      createdAt: new Date().toISOString(),
    };

    existing.unshift(newQuiz);
    await writeQuizzes(existing);

    return NextResponse.json({ quiz: newQuiz }, { status: 201 });
  } catch (error) {
    console.error('POST /api/quizzes error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menyimpan quiz.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const username = searchParams.get('username');

    if (!id || !username) {
      return NextResponse.json(
        { error: 'Parameter id dan username wajib disertakan.' },
        { status: 400 }
      );
    }

    const quizzes = await readQuizzes();
    const targetIndex = quizzes.findIndex(
      (q) => q.id === id && q.authorUsername === username
    );

    if (targetIndex === -1) {
      return NextResponse.json(
        { error: 'Quiz tidak ditemukan atau bukan milik akun ini.' },
        { status: 404 }
      );
    }

    quizzes.splice(targetIndex, 1);
    await writeQuizzes(quizzes);

    return NextResponse.json({ message: 'Quiz berhasil dihapus.' });
  } catch (error) {
    console.error('DELETE /api/quizzes error:', error);
    return NextResponse.json(
      { error: 'Gagal menghapus quiz.' },
      { status: 500 }
    );
  }
}