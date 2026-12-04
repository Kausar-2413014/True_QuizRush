'use client';

import React, {
  Suspense,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  EyeOff,
  Flag,
  Flame,
  Gamepad2,
  LayoutGrid,
  Loader2,
  Lock,
  Maximize2,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import {
  ALL_MINIGAMES,
  ALL_POWERUPS,
  CreatedQuizRecord,
  MiniGameDefinition,
  PowerUpDefinition,
  QuizQuestion,
} from '@/app/Createquiz/types';
import SpinningWheelModal from './components/SpinningWheelModal';
import LatihanMiniGameArena from './components/LatihanMiniGameArena';

/**
 * Mengacak mini-game menggunakan algoritma Shuffle-Bag per tipe soal (PG & Esai).
 */
function buildShuffledMiniGameAssignments(
  questions: QuizQuestion[],
  activePool: MiniGameDefinition[]
): Record<string, string | null> {
  const shuffleIds = (ids: string[], avoidFirst?: string | null): string[] => {
    const arr = [...ids];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (avoidFirst && arr.length > 1 && arr[0] === avoidFirst) {
      const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
      [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
    }
    return arr;
  };

  const pgPoolIds = activePool
    .filter((mg) => mg.targetType.toUpperCase() === 'PG')
    .map((mg) => mg.id);
  const esaiPoolIds = activePool
    .filter((mg) => mg.targetType.toUpperCase() === 'ESAI')
    .map((mg) => mg.id);

  let pgBag: string[] = [];
  let esaiBag: string[] = [];
  let lastPgId: string | null = null;
  let lastEsaiId: string | null = null;

  const result: Record<string, string | null> = {};

  for (const q of questions) {
    if (q.miniGameId === 'none') {
      result[q.id] = null;
      continue;
    }

    const isPg = q.type.toUpperCase() === 'PG';
    const poolIds = isPg ? pgPoolIds : esaiPoolIds;

    if (poolIds.length === 0) {
      result[q.id] = null;
      continue;
    }

    if (
      q.miniGameId &&
      q.miniGameId !== 'auto' &&
      poolIds.includes(q.miniGameId)
    ) {
      result[q.id] = q.miniGameId;
      if (isPg) {
        pgBag = pgBag.filter((id) => id !== q.miniGameId);
        lastPgId = q.miniGameId;
      } else {
        esaiBag = esaiBag.filter((id) => id !== q.miniGameId);
        lastEsaiId = q.miniGameId;
      }
      continue;
    }

    if (isPg) {
      if (pgBag.length === 0) {
        pgBag = shuffleIds(pgPoolIds, lastPgId);
      }
      const picked = pgBag.shift() || null;
      result[q.id] = picked;
      lastPgId = picked;
    } else {
      if (esaiBag.length === 0) {
        esaiBag = shuffleIds(esaiPoolIds, lastEsaiId);
      }
      const picked = esaiBag.shift() || null;
      result[q.id] = picked;
      lastEsaiId = picked;
    }
  }

  return result;
}

function RollingCounter({
  from,
  to,
  suffix = '',
  duration = 700,
}: {
  from?: number;
  to: number;
  suffix?: string;
  duration?: number;
}) {
  const prevRef = useRef<number>(from !== undefined ? from : to);
  const [displayValue, setDisplayValue] = useState<number>(
    from !== undefined ? from : to
  );

  useEffect(() => {
    const startVal = from !== undefined ? from : prevRef.current;
    const endVal = to;

    if (startVal === endVal) {
      setDisplayValue(endVal);
      return;
    }

    const startTime = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        prevRef.current = endVal;
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [from, to, duration]);

  return (
    <span>
      {displayValue}
      {suffix}
    </span>
  );
}

const OPTION_2D_THEMES = [
  {
    letter: 'A',
    card: 'bg-[#10223b]/95 border-cyan-500/45 hover:bg-[#152d4f] hover:border-cyan-400',
    badge: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300',
  },
  {
    letter: 'B',
    card: 'bg-[#1c1542]/95 border-violet-500/45 hover:bg-[#251c57] hover:border-violet-400',
    badge: 'bg-violet-500/20 border-violet-400/50 text-violet-300',
  },
  {
    letter: 'C',
    card: 'bg-[#131d47]/95 border-blue-500/45 hover:bg-[#19275e] hover:border-blue-400',
    badge: 'bg-blue-500/20 border-blue-400/50 text-blue-300',
  },
  {
    letter: 'D',
    card: 'bg-[#0f2638]/95 border-teal-500/45 hover:bg-[#14334b] hover:border-teal-400',
    badge: 'bg-teal-500/20 border-teal-400/50 text-teal-300',
  },
];

function PlayQuizLoadingFallback() {
  return (
    <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col items-center justify-center gap-3">
      <Background />
      <Loader2 className="relative z-10 w-10 h-10 text-cyan-400 animate-spin" />
      <p className="relative z-10 text-sm text-cyan-200 font-medium">
        Menyiapkan arena Quiz...
      </p>
    </div>
  );
}

function PlayQuizByCodeContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const code = String(params?.code || '');
  const classId = searchParams.get('classId') || '';
  const contentId = searchParams.get('contentId') || '';
  const isClassExamMode = Boolean(classId && contentId);

  const [quiz, setQuiz] = useState<CreatedQuizRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [alreadyAttemptedError, setAlreadyAttemptedError] = useState<
    string | null
  >(null);
  const [classGradePublished, setClassGradePublished] =
    useState<boolean>(false);
  const [currentUserInfo, setCurrentUserInfo] = useState<{
    username: string;
    name: string;
    role: string;
  } | null>(null);
  const hasSubmittedClassRef = useRef<boolean>(false);
  const hasRecordedProgressRef = useRef<boolean>(false);
  const quizStartedAtRef = useRef<number>(0);

  const [stage, setStage] = useState<'lobby' | 'playing' | 'finished'>('lobby');
  const [currentIdx, setCurrentIdx] = useState<number>(0);

  const [lobbyMiniGamesEnabled, setLobbyMiniGamesEnabled] =
    useState<boolean>(true);
  const [resolvedMiniGames, setResolvedMiniGames] = useState<
    Record<string, string | null>
  >({});

  const [slideState, setSlideState] = useState<'in' | 'out'>('in');

  const [pgAnswers, setPgAnswers] = useState<Record<string, number>>({});
  const [essayAnswers, setEssayAnswers] = useState<Record<string, string>>({});
  const [doubtfulIds, setDoubtfulIds] = useState<Record<string, boolean>>({});

  // State khusus Fullscreen & Anti-Cheat Mode Ujian
  const [fullscreenWarningSeconds, setFullscreenWarningSeconds] = useState<
    number | null
  >(null);
  const [disqualifiedByFullscreen, setDisqualifiedByFullscreen] =
    useState<boolean>(false);
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] =
    useState<boolean>(false);

  const [answerFeedback, setAnswerFeedback] = useState<{
    isCorrect: boolean;
    prevPoints: number;
    newPoints: number;
    pointsAdded: number;
    prevGrade: number;
    newGrade: number;
    gradeDelta: number;
    selectedOptionIndex?: number;
  } | null>(null);

  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [maxSecondsForBar, setMaxSecondsForBar] = useState<number>(30);
  const [freezeSecondsLeft, setFreezeSecondsLeft] = useState<number>(0);

  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [correctStreak, setCorrectStreak] = useState<number>(0);
  const [earnedPoints, setEarnedPoints] = useState<number>(0);
  const [dynamicGrade, setDynamicGrade] = useState<number>(0);
  const [pointMultiplier, setPointMultiplier] = useState<number>(1);
  const [multiplierSecLeft, setMultiplierSecLeft] = useState<number>(0);

  const [shieldActive, setShieldActive] = useState<boolean>(false);
  const [secondChanceActive, setSecondChanceActive] = useState<boolean>(false);
  const [secondChanceWrongOptions, setSecondChanceWrongOptions] = useState<
    Record<string, number[]>
  >({});

  const [inventory, setInventory] = useState<PowerUpDefinition[]>([]);
  const [inventoryToast, setInventoryToast] = useState<{
    msg: string;
    tone: 'info' | 'danger';
  } | null>(null);

  const [wheelOpen, setWheelOpen] = useState<boolean>(false);
  const [wheelReason, setWheelReason] = useState<string>('');
  const [pendingNextAfterWheel, setPendingNextAfterWheel] =
    useState<boolean>(false);

  const [hiddenOptions, setHiddenOptions] = useState<Record<string, number[]>>(
    {}
  );
  const [hintShown, setHintShown] = useState<Record<string, string>>({});

  const getQuestionDurationSeconds = useCallback(
    (idx: number): number => {
      if (!quiz) return 30;
      const qSec = Number(quiz.questions[idx]?.timeLimitSeconds);
      if (Number.isFinite(qSec) && qSec >= 5) return qSec;
      const defaultSec = Number(quiz.latihanSettings?.defaultQuestionSeconds);
      if (Number.isFinite(defaultSec) && defaultSec >= 5) return defaultSec;
      return 30;
    },
    [quiz]
  );

  const loadQuiz = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/quizzes?code=${encodeURIComponent(code)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();
      if (!res.ok || !data.quiz) {
        setError(data.error || 'Kode Quiz tidak valid.');
        return;
      }
      setQuiz(data.quiz);
      setLobbyMiniGamesEnabled(
        data.quiz.mode === 'Latihan' &&
          data.quiz.latihanSettings?.miniGamesEnabled !== false
      );
    } catch {
      setError('Gagal memuat data quiz.');
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    if (code) loadQuiz();
  }, [code, loadQuiz]);

  useEffect(() => {
    let active = true;

    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then(async (me) => {
        if (!active || !me) return;
        setCurrentUserInfo(me);

        if (!isClassExamMode) return;
        const classRes = await fetch(`/api/classes/${classId}`, {
          cache: 'no-store',
        });
        if (!active || !classRes.ok) return;
        const classData = await classRes.json();

        const content = (classData.contents || []).find(
          (c: any) => c.id === contentId
        );
        if (!content) return;

        setClassGradePublished(Boolean(content.isGradePublished));

        if (me.role !== 'Teacher') {
          const existing = (content.submissions || []).find(
            (s: any) =>
              s.studentUsername === me.username && s.status !== 'unsubmitted'
          );
          if (existing) {
            setAlreadyAttemptedError(
              'Ulangan kelas ini hanya dapat dikerjakan 1 kali dan jawabanmu sudah tercatat di sistem penilaian.'
            );
          }
        }
      })
      .catch((err) => {
        console.error('Gagal memeriksa status pengguna/ulangan kelas:', err);
      });

    return () => {
      active = false;
    };
  }, [isClassExamMode, classId, contentId]);

  const checkQuestionCorrect = useCallback(
    (
      qIdx: number,
      overridePgIdx?: number,
      overrideEssayText?: string
    ): boolean => {
      if (!quiz) return false;
      const q = quiz.questions[qIdx];
      if (!q) return false;
      if (q.type === 'PG') {
        const chosen =
          overridePgIdx !== undefined ? overridePgIdx : pgAnswers[q.id];
        return chosen === q.correctOptionIndex;
      }
      const rawEssay =
        overrideEssayText !== undefined
          ? overrideEssayText
          : essayAnswers[q.id] || '';
      const ans = rawEssay.toLowerCase().trim();
      if (!ans || q.referenceKeywords.length === 0) return false;
      if (q.keywordMatchMode === 'all') {
        return q.referenceKeywords.every((kw) =>
          ans.includes(kw.toLowerCase())
        );
      }
      return q.referenceKeywords.some((kw) => ans.includes(kw.toLowerCase()));
    },
    [quiz, pgAnswers, essayAnswers]
  );

  const finishQuiz = useCallback(
    async (forceZero = false) => {
      setShowSubmitConfirmModal(false);
      setFullscreenWarningSeconds(null);
      if (forceZero) {
        setDisqualifiedByFullscreen(true);
      }
      setStage('finished');

      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      const correctTotal = forceZero
        ? 0
        : quiz
        ? quiz.questions.reduce(
            (acc, _, idx) => acc + (checkQuestionCorrect(idx) ? 1 : 0),
            0
          )
        : 0;
      const gradeScore = forceZero
        ? 0
        : quiz && quiz.questions.length > 0
        ? Math.round((correctTotal / quiz.questions.length) * 100)
        : 0;

      if (quiz && currentUserInfo && !hasRecordedProgressRef.current) {
        hasRecordedProgressRef.current = true;
        const durationSeconds =
          quizStartedAtRef.current > 0
            ? Math.max(
                1,
                Math.round((Date.now() - quizStartedAtRef.current) / 1000)
              )
            : undefined;
        try {
          await fetch('/api/progress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              quizId: quiz.id,
              gameCode: quiz.gameCode,
              quizTitle: quiz.title,
              subject: quiz.subject,
              quizSchoolLevel: quiz.schoolLevel,
              mode: quiz.mode,
              correctCount: correctTotal,
              totalQuestions: quiz.questions.length,
              score: gradeScore,
              earnedPoints: quiz.mode === 'Latihan' ? earnedPoints : gradeScore,
              durationSeconds,
              classId: classId || undefined,
              contentId: contentId || undefined,
            }),
          });
        } catch (err) {
          console.error('Gagal mencatat progress quiz:', err);
        }
      }

      if (
        isClassExamMode &&
        quiz &&
        currentUserInfo &&
        currentUserInfo.role !== 'Teacher' &&
        !hasSubmittedClassRef.current
      ) {
        hasSubmittedClassRef.current = true;

        try {
          await fetch(`/api/classes/${classId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'submit_quiz_ulangan',
              contentId,
              studentUsername: currentUserInfo.username,
              studentName: currentUserInfo.name,
              grade: gradeScore,
              correctCount: correctTotal,
              totalQuestions: quiz.questions.length,
              quizCode: quiz.gameCode,
              quizTitle: quiz.title,
            }),
          });
        } catch (err) {
          console.error('Gagal mengirim nilai ulangan ke kelas:', err);
        }
      }
    },
    [
      isClassExamMode,
      quiz,
      currentUserInfo,
      classId,
      contentId,
      earnedPoints,
      checkQuestionCorrect,
    ]
  );

  const requestEnterFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (
        !document.fullscreenElement &&
        document.documentElement.requestFullscreen
      ) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn('Permintaan Fullscreen ditolak browser:', err);
    }
  }, []);

  // Pemantau Fullscreen wajib khusus Mode Ujian (Ulangan)
  useEffect(() => {
    if (stage !== 'playing' || !quiz || quiz.mode === 'Latihan') return;

    const handleFullscreenChange = () => {
      if (document.fullscreenElement) {
        setFullscreenWarningSeconds(null);
      } else {
        setFullscreenWarningSeconds((prev) => (prev === null ? 5 : prev));
      }
    };

    const initialCheckTimer = setTimeout(() => {
      if (!document.fullscreenElement) {
        setFullscreenWarningSeconds((prev) => (prev === null ? 5 : prev));
      }
    }, 450);

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      clearTimeout(initialCheckTimer);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [stage, quiz]);

  // Hitung mundur 5 detik jika keluar dari Fullscreen saat Ujian berlangsung
  useEffect(() => {
    if (
      stage !== 'playing' ||
      !quiz ||
      quiz.mode === 'Latihan' ||
      fullscreenWarningSeconds === null
    ) {
      return;
    }

    if (fullscreenWarningSeconds <= 0) {
      finishQuiz(true);
      return;
    }

    const countdown = setInterval(() => {
      setFullscreenWarningSeconds((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(countdown);
          finishQuiz(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [stage, quiz, fullscreenWarningSeconds, finishQuiz]);

  const showToast = useCallback(
    (msg: string, tone: 'info' | 'danger' = 'info') => {
      setInventoryToast({ msg, tone });
      setTimeout(() => {
        setInventoryToast((prev) => (prev?.msg === msg ? null : prev));
      }, 3400);
    },
    []
  );

  const handleMiniGamePenalty = useCallback(
    (penalty: number, reason: string) => {
      setEarnedPoints((prev) => Math.max(0, prev - penalty));
      showToast(reason, 'danger');
    },
    [showToast]
  );

  useEffect(() => {
    if (stage !== 'playing' || !quiz || answerFeedback || wheelOpen) return;

    const timer = setInterval(() => {
      if (multiplierSecLeft > 0) {
        setMultiplierSecLeft((prev) => {
          if (prev <= 1) {
            setPointMultiplier(1);
            return 0;
          }
          return prev - 1;
        });
      }

      if (freezeSecondsLeft > 0) {
        setFreezeSecondsLeft((prev) => Math.max(0, prev - 1));
        return;
      }

      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (
            quiz.mode === 'Latihan' &&
            quiz.latihanSettings?.timeMode === 'per_question'
          ) {
            if (currentIdx + 1 < quiz.questions.length) {
              setSlideState('out');
              setTimeout(() => {
                const nextSec = getQuestionDurationSeconds(currentIdx + 1);
                setCurrentIdx((idx) => idx + 1);
                setMaxSecondsForBar(nextSec);
                setSecondsLeft(nextSec);
                setSlideState('in');
              }, 300);
              return 0;
            }
            finishQuiz(false);
            return 0;
          }
          finishQuiz(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    stage,
    quiz,
    currentIdx,
    freezeSecondsLeft,
    multiplierSecLeft,
    answerFeedback,
    wheelOpen,
    finishQuiz,
    getQuestionDurationSeconds,
  ]);

  if (loading) {
    return <PlayQuizLoadingFallback />;
  }

  if (error || !quiz) {
    return (
      <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col items-center justify-center p-4">
        <Background />
        <div className="relative z-10 max-w-md w-full rounded-3xl bg-[#151c36] border border-rose-500/40 p-6 text-center space-y-4">
          <p className="text-base font-extrabold text-rose-300">
            {error || 'Quiz tidak ditemukan'}
          </p>
          <button
            type="button"
            onClick={() =>
              router.push(isClassExamMode ? `/Class/${classId}` : '/Dashboard')
            }
            className="px-5 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-xs font-bold cursor-pointer"
          >
            {isClassExamMode ? 'Kembali ke Kelas' : 'Kembali ke Beranda'}
          </button>
        </div>
      </div>
    );
  }

  if (alreadyAttemptedError) {
    return (
      <div className="relative min-h-screen bg-[#0b1026] text-white flex flex-col items-center justify-center p-4">
        <Background />
        <div className="relative z-10 max-w-md w-full rounded-3xl bg-[#151c36] border border-amber-400/45 p-7 text-center space-y-4 shadow-[0_0_30px_rgba(251,191,36,0.2)]">
          <Lock className="w-11 h-11 text-amber-300 mx-auto" />
          <h2 className="text-lg font-black text-white">
            Akses Ulangan Terkunci
          </h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            {alreadyAttemptedError}
          </p>
          <button
            type="button"
            onClick={() => router.push(`/Class/${classId}`)}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-extrabold cursor-pointer"
          >
            Kembali ke Kelas
          </button>
        </div>
      </div>
    );
  }

  const isLatihan = quiz.mode === 'Latihan';
  const currentQ = quiz.questions[currentIdx];

  const handleStartQuiz = async () => {
    setCurrentIdx(0);
    setSlideState('in');
    setPgAnswers({});
    setEssayAnswers({});
    setDoubtfulIds({});
    setAnswerFeedback(null);
    setAnsweredCount(0);
    setCorrectCount(0);
    setCorrectStreak(0);
    setEarnedPoints(0);
    setDynamicGrade(0);
    setPointMultiplier(1);
    setMultiplierSecLeft(0);
    setShieldActive(false);
    setSecondChanceActive(false);
    setSecondChanceWrongOptions({});
    setHiddenOptions({});
    setHintShown({});
    setInventory([]);
    setFullscreenWarningSeconds(null);
    setDisqualifiedByFullscreen(false);
    setShowSubmitConfirmModal(false);
    hasRecordedProgressRef.current = false;
    quizStartedAtRef.current = Date.now();

    if (!isLatihan) {
      await requestEnterFullscreen();
    }

    if (isLatihan && lobbyMiniGamesEnabled) {
      const disabledIds = quiz.latihanSettings?.disabledMiniGameIds || [];
      const activePool = ALL_MINIGAMES.filter(
        (mg) => !disabledIds.includes(mg.id)
      );
      setResolvedMiniGames(
        buildShuffledMiniGameAssignments(quiz.questions, activePool)
      );
    } else {
      const emptyMap: Record<string, string | null> = {};
      for (const q of quiz.questions) {
        emptyMap[q.id] = null;
      }
      setResolvedMiniGames(emptyMap);
    }

    if (isLatihan) {
      if (quiz.latihanSettings?.timeMode === 'per_question') {
        const initialSec = getQuestionDurationSeconds(0);
        setSecondsLeft(initialSec);
        setMaxSecondsForBar(initialSec);
      } else {
        const totalSec = (quiz.latihanSettings?.totalQuizMinutes || 15) * 60;
        setSecondsLeft(totalSec);
        setMaxSecondsForBar(totalSec);
      }
    } else {
      const totalSec = (quiz.ulanganSettings?.totalQuizMinutes || 45) * 60;
      setSecondsLeft(totalSec);
      setMaxSecondsForBar(totalSec);
    }

    setStage('playing');
  };

  const slideToQuestionIndex = (targetIdx: number) => {
    if (targetIdx === currentIdx) return;

    if (!isLatihan) {
      setAnswerFeedback(null);
      setCurrentIdx(targetIdx);
      return;
    }

    if (slideState === 'out') return;
    setSlideState('out');

    setTimeout(() => {
      setAnswerFeedback(null);
      setCurrentIdx(targetIdx);
      if (quiz.latihanSettings?.timeMode === 'per_question') {
        const nextSec = getQuestionDurationSeconds(targetIdx);
        setSecondsLeft(nextSec);
        setMaxSecondsForBar(nextSec);
      }
      setSlideState('in');
    }, 300);
  };

  const handleSubmitLatihanAnswer = (
    selectedOptionIdx?: number,
    overrideEssayText?: string
  ) => {
    if (answerFeedback || slideState === 'out') return;

    const isCorrect = checkQuestionCorrect(
      currentIdx,
      selectedOptionIdx,
      overrideEssayText
    );

    if (!isCorrect && secondChanceActive) {
      setSecondChanceActive(false);

      if (currentQ.type === 'PG' && selectedOptionIdx !== undefined) {
        setSecondChanceWrongOptions((prev) => {
          const existing = prev[currentQ.id] || [];
          return {
            ...prev,
            [currentQ.id]: existing.includes(selectedOptionIdx)
              ? existing
              : [...existing, selectedOptionIdx],
          };
        });
        showToast(
          '🔄 Second Chance aktif! Pilihan itu salah — silakan pilih 1 jawaban lagi!'
        );
      } else {
        showToast(
          '🔄 Second Chance aktif! Kata kunci belum tepat — coba perbaiki jawabanmu!'
        );
      }
      return;
    }

    if (selectedOptionIdx !== undefined) {
      setPgAnswers((prev) => ({
        ...prev,
        [currentQ.id]: selectedOptionIdx,
      }));
    }

    if (overrideEssayText !== undefined) {
      setEssayAnswers((prev) => ({
        ...prev,
        [currentQ.id]: overrideEssayText,
      }));
    }

    const nextAnswered = answeredCount + 1;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;

    let nextStreak = correctStreak;
    if (isCorrect) {
      nextStreak = correctStreak + 1;
    } else if (shieldActive) {
      setShieldActive(false);
      showToast('🛡️ Perisai Streak melindungi Streak kamu!');
    } else {
      nextStreak = 0;
    }

    const prevPoints = earnedPoints;
    const prevGrade = dynamicGrade;

    const speedBonus = Math.round(
      (secondsLeft / Math.max(1, maxSecondsForBar)) * 50
    );
    const pointsAdded = isCorrect ? (100 + speedBonus) * pointMultiplier : 0;
    const newPoints = prevPoints + pointsAdded;
    const newGrade = Math.round((nextCorrect / quiz.questions.length) * 100);
    const gradeDelta = newGrade - prevGrade;

    setAnsweredCount(nextAnswered);
    setCorrectCount(nextCorrect);
    setCorrectStreak(nextStreak);
    setEarnedPoints(newPoints);
    setDynamicGrade(newGrade);

    setAnswerFeedback({
      isCorrect,
      prevPoints,
      newPoints,
      pointsAdded,
      prevGrade,
      newGrade,
      gradeDelta,
      selectedOptionIndex: selectedOptionIdx,
    });
  };

  const handleContinueAfterFeedback = () => {
    const allowedPowerUps = ALL_POWERUPS.filter(
      (p) => !(quiz.latihanSettings?.bannedPowerUpIds || []).includes(p.id)
    );

    const hitThreeStreak =
      answerFeedback?.isCorrect &&
      correctStreak > 0 &&
      correctStreak % 3 === 0;
    const hitFiveQuestions = answeredCount > 0 && answeredCount % 5 === 0;

    if (
      isLatihan &&
      quiz.latihanSettings?.powerUpsEnabled &&
      allowedPowerUps.length > 0 &&
      (hitThreeStreak || hitFiveQuestions)
    ) {
      setSlideState('out');
      setTimeout(() => {
        setWheelReason(
          hitThreeStreak
            ? `🔥 ${correctStreak}x Jawaban Benar Beruntun!`
            : `🎯 Milestone ${answeredCount} Soal Terjawab!`
        );
        setPendingNextAfterWheel(true);
        setWheelOpen(true);
      }, 260);
      return;
    }

    if (currentIdx + 1 < quiz.questions.length) {
      slideToQuestionIndex(currentIdx + 1);
    } else {
      finishQuiz(false);
    }
  };

  const handleClaimFromWheel = (won: PowerUpDefinition) => {
    setInventory((prev) => {
      if (prev.length >= 3) {
        const replaced = prev[0];
        showToast(
          `Slot penuh! "${replaced.name}" ditimpa dengan "${won.name}"`
        );
        return [...prev.slice(1), won];
      }
      showToast(`"${won.name}" disimpan ke Inventory (${prev.length + 1}/3)`);
      return [...prev, won];
    });

    setWheelOpen(false);
    if (pendingNextAfterWheel) {
      setPendingNextAfterWheel(false);
      if (currentIdx + 1 < quiz.questions.length) {
        setAnswerFeedback(null);
        const nextIdx = currentIdx + 1;
        setCurrentIdx(nextIdx);
        if (isLatihan && quiz.latihanSettings?.timeMode === 'per_question') {
          const nextSec = getQuestionDurationSeconds(nextIdx);
          setSecondsLeft(nextSec);
          setMaxSecondsForBar(nextSec);
        }
        setSlideState('in');
      } else {
        finishQuiz(false);
      }
    }
  };

  const handleActivateInventorySlot = (slotIdx: number) => {
    const pu = inventory[slotIdx];
    if (!pu || answerFeedback) return;

    const key = `${pu.id.toLowerCase()} ${pu.name.toLowerCase()}`;
    setInventory((prev) => prev.filter((_, idx) => idx !== slotIdx));

    if (
      key.includes('second') ||
      key.includes('chance') ||
      key.includes('kesempatan')
    ) {
      setSecondChanceActive(true);
      showToast(
        '🔄 Second Chance aktif! Jika jawabanmu salah, kamu bisa memilih 1 kali lagi.'
      );
    } else if (key.includes('fifty') || key.includes('50')) {
      if (currentQ.type === 'PG') {
        const wrongIndices = [0, 1, 2, 3].filter(
          (i) => i !== currentQ.correctOptionIndex
        );
        setHiddenOptions((prev) => ({
          ...prev,
          [currentQ.id]: wrongIndices.slice(0, 2),
        }));
        showToast('✂️ 50:50 aktif! 2 pilihan salah dihilangkan.');
      } else {
        const kw = currentQ.referenceKeywords[0] || '';
        setHintShown((prev) => ({
          ...prev,
          [currentQ.id]: `50:50 Esai: Kata kunci terdiri dari ${kw.length} huruf (${kw.slice(0, Math.ceil(kw.length / 2))}...)`,
        }));
        showToast('✂️ 50:50 Esai: Separuh kata kunci ditampilkan!');
      }
    } else if (key.includes('freeze') || key.includes('beku')) {
      setFreezeSecondsLeft(pu.durationSeconds || 15);
      showToast('❄️ Freeze Time! Waktu dibekukan selama 15 detik.');
    } else if (
      key.includes('extra') ||
      key.includes('time') ||
      key.includes('waktu')
    ) {
      setSecondsLeft((prev) => prev + 15);
      setMaxSecondsForBar((prev) => prev + 15);
      showToast('⏱️ Extra Time! +15 detik ditambahkan.');
    } else if (key.includes('triple') || key.includes('3x')) {
      setPointMultiplier(3);
      setMultiplierSecLeft(pu.durationSeconds || 20);
      showToast('🚀 Triple Points! Poin jawaban benar dikali 3x selama 20 detik.');
    } else if (key.includes('double') || key.includes('2x')) {
      setPointMultiplier(2);
      setMultiplierSecLeft(pu.durationSeconds || 30);
      showToast('⚡ Double Points! Poin jawaban benar dikali 2x selama 30 detik.');
    } else if (key.includes('shield') || key.includes('perisai')) {
      setShieldActive(true);
      showToast('🛡️ Streak Shield aktif! Melindungi Streak dari 1 jawaban salah.');
    } else if (
      key.includes('auto') ||
      key.includes('solve') ||
      key.includes('instan')
    ) {
      showToast('🤖 Auto Solve! Menyelesaikan soal secara otomatis...');
      if (currentQ.type === 'PG') {
        handleSubmitLatihanAnswer(currentQ.correctOptionIndex);
      } else {
        const autoAnswer = currentQ.referenceKeywords.join(' ');
        handleSubmitLatihanAnswer(undefined, autoAnswer);
      }
    } else if (key.includes('skip') || key.includes('lewati')) {
      showToast('⏭️ Tactical Skip! Melewati soal tanpa memutus Streak.');
      if (currentIdx + 1 < quiz.questions.length) {
        slideToQuestionIndex(currentIdx + 1);
      } else {
        finishQuiz(false);
      }
    } else if (key.includes('bonus') || key.includes('250')) {
      setEarnedPoints((prev) => prev + 250);
      showToast('💎 Bonus Points! +250 Poin langsung ditambahkan ke skormu!');
    } else if (key.includes('boost') || key.includes('streak')) {
      setCorrectStreak((prev) => prev + 1);
      setSecondsLeft((prev) => prev + 10);
      setMaxSecondsForBar((prev) => prev + 10);
      showToast('🔥 Streak Booster! +1 Streak beruntun dan +10 detik waktu!');
    } else {
      const hint =
        currentQ.type === 'PG'
          ? `💡 Petunjuk: Jawaban benar diawali "${currentQ.options[
              currentQ.correctOptionIndex
            ]?.slice(0, 4)}..."`
          : `💡 Petunjuk kata kunci: "${currentQ.referenceKeywords[0] || '-'}"`;
      setHintShown((prev) => ({ ...prev, [currentQ.id]: hint }));
      showToast('💡 Smart Hint ditampilkan di bawah soal!');
    }
  };

  const isQuestionAnswered = (q: QuizQuestion): boolean => {
    if (q.type === 'PG') {
      return pgAnswers[q.id] !== undefined;
    }
    return (essayAnswers[q.id] || '').trim().length > 0;
  };

  const allowedWheelPowerUps = ALL_POWERUPS.filter(
    (p) => !(quiz.latihanSettings?.bannedPowerUpIds || []).includes(p.id)
  );

  const timePercentage = Math.min(
    100,
    Math.max(0, (secondsLeft / Math.max(1, maxSecondsForBar)) * 100)
  );

  const finalCorrectTotal = disqualifiedByFullscreen
    ? 0
    : quiz.questions.reduce(
        (acc, _, idx) => acc + (checkQuestionCorrect(idx) ? 1 : 0),
        0
      );
  const finalGrade = disqualifiedByFullscreen
    ? 0
    : Math.round((finalCorrectTotal / quiz.questions.length) * 100);

  const activeMiniGameId =
    isLatihan && currentQ ? resolvedMiniGames[currentQ.id] || null : null;
  const activeMiniGameMeta = activeMiniGameId
    ? ALL_MINIGAMES.find((mg) => mg.id === activeMiniGameId) || null
    : null;

  const currentHiddenOptions = currentQ
    ? hiddenOptions[currentQ.id] || []
    : [];
  const currentWrongAttempts = currentQ
    ? secondChanceWrongOptions[currentQ.id] || []
    : [];

  // Statistik progres untuk panel Ujian formal
  const totalAnsweredUlangan = quiz.questions.filter((q) =>
    isQuestionAnswered(q)
  ).length;
  const totalDoubtfulUlangan = quiz.questions.filter(
    (q) => Boolean(doubtfulIds[q.id])
  ).length;
  const totalUnansweredUlangan =
    quiz.questions.length - totalAnsweredUlangan;

  return (
    <div className="relative min-h-screen bg-[#0c0924] text-white overflow-x-hidden flex flex-col">
      <style jsx global>{`
        @keyframes slideInRight {
          0% {
            opacity: 0;
            transform: translateX(80px);
          }
          100% {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideOutLeft {
          0% {
            opacity: 1;
            transform: translateX(0);
          }
          100% {
            opacity: 0;
            transform: translateX(-80px);
          }
        }
        @keyframes shakeCard {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-7px); }
          40% { transform: translateX(7px); }
          60% { transform: translateX(-5px); }
          80% { transform: translateX(5px); }
        }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.92) translateY(6px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .animate-slideInRight {
          animation: slideInRight 0.34s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .animate-slideOutLeft {
          animation: slideOutLeft 0.28s cubic-bezier(0.4, 0, 1, 1) forwards;
        }
        .animate-shake {
          animation: shakeCard 0.4s ease-in-out;
        }
        .animate-popIn {
          animation: popIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .cbt-nav-scroll::-webkit-scrollbar {
          width: 6px;
        }
        .cbt-nav-scroll::-webkit-scrollbar-track {
          background: rgba(11, 9, 32, 0.5);
          border-radius: 9999px;
        }
        .cbt-nav-scroll::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.45);
          border-radius: 9999px;
        }
        .cbt-nav-scroll::-webkit-scrollbar-thumb:hover {
          background: rgba(34, 211, 238, 0.7);
        }
      `}</style>

      <div
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99,102,241,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.16) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />
      <Background />

      {/* MODAL PERINGATAN FULLSCREEN 5 DETIK (KHUSUS MODE UJIAN) */}
      {stage === 'playing' &&
        !isLatihan &&
        fullscreenWarningSeconds !== null && (
          <div className="fixed inset-0 z-50 bg-[#070517]/95 backdrop-blur-md flex items-center justify-center p-4">
            <div className="max-w-md w-full rounded-3xl bg-[#151238] border-2 border-rose-500 p-7 text-center space-y-5 shadow-[0_0_50px_rgba(244,63,94,0.45)] animate-popIn">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-400/60 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-9 h-9 text-rose-400 animate-pulse" />
              </div>

              <div className="space-y-1.5">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-[11px] font-black uppercase tracking-wider text-rose-200">
                  Peringatan Pengawas Ujian
                </span>
                <h2 className="text-xl font-black text-white">
                  Anda Keluar dari Layar Penuh!
                </h2>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Ujian wajib dikerjakan dalam mode{' '}
                  <strong className="text-white">Fullscreen</strong>. Segera
                  kembali ke layar penuh sebelum waktu habis atau ujian akan{' '}
                  <strong className="text-rose-300">
                    dihentikan otomatis dengan nilai 0
                  </strong>
                  .
                </p>
              </div>

              <div className="py-4 px-6 rounded-2xl bg-[#0b0920] border border-rose-500/40">
                <span className="text-[11px] uppercase tracking-widest text-rose-300/80 font-bold block">
                  Batas Waktu Kembali
                </span>
                <span className="text-5xl font-black text-rose-400 tabular-nums">
                  {fullscreenWarningSeconds}
                </span>
                <span className="text-xs text-gray-400 block mt-0.5">
                  detik tersisa
                </span>
              </div>

              <button
                type="button"
                onClick={requestEnterFullscreen}
                className="w-full py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-sm font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span>Kembali ke Fullscreen Sekarang</span>
              </button>
            </div>
          </div>
        )}

      {/* MODAL KONFIRMASI PENGUMPULAN UJIAN FORMAL */}
      {stage === 'playing' && !isLatihan && showSubmitConfirmModal && (
        <div className="fixed inset-0 z-40 bg-[#070517]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#131033] border border-indigo-400/45 p-6 sm:p-7 space-y-5 animate-popIn">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">
                Konfirmasi Pengumpulan Ujian
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Pastikan seluruh jawaban telah diperiksa sebelum mengakhiri sesi
                ujian.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/40">
                <span className="text-lg font-black text-emerald-300 block">
                  {totalAnsweredUlangan}
                </span>
                <span className="text-[11px] text-emerald-200/80 font-semibold">
                  Sudah Diisi
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-400/15 border border-amber-400/40">
                <span className="text-lg font-black text-amber-300 block">
                  {totalDoubtfulUlangan}
                </span>
                <span className="text-[11px] text-amber-200/80 font-semibold">
                  Ragu-ragu
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/15">
                <span className="text-lg font-black text-gray-200 block">
                  {totalUnansweredUlangan}
                </span>
                <span className="text-[11px] text-gray-400 font-semibold">
                  Belum Diisi
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(false)}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-gray-200 cursor-pointer"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={() => finishQuiz(false)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs font-black cursor-pointer"
              >
                Ya, Kumpulkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 1: LOBBY */}
      {stage === 'lobby' && (
        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-3xl bg-[#131033]/95 border border-indigo-400/35 p-7 md:p-9 space-y-6 animate-popIn">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  router.push(
                    isClassExamMode ? `/Class/${classId}` : '/Dashboard'
                  )
                }
                className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isClassExamMode ? 'Kembali ke Kelas' : 'Beranda'}</span>
              </button>

              <span className="px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-xs font-black tracking-wider">
                KODE: {quiz.gameCode}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                    isLatihan
                      ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-300'
                      : 'bg-purple-500/20 border-purple-400/50 text-purple-300'
                  }`}
                >
                  {isLatihan ? (
                    <BookOpen className="w-3.5 h-3.5" />
                  ) : (
                    <ClipboardCheck className="w-3.5 h-3.5" />
                  )}
                  QUIZ {quiz.mode.toUpperCase()}
                </span>

                {isLatihan && (
                  <button
                    type="button"
                    onClick={() => setLobbyMiniGamesEnabled((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                      lobbyMiniGamesEnabled
                        ? 'bg-purple-500/25 border-purple-400 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                        : 'bg-white/5 border-white/15 text-gray-400 hover:text-white'
                    }`}
                  >
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>
                      Mini-Game (13 Mode):{' '}
                      {lobbyMiniGamesEnabled ? 'AKTIF' : 'NONAKTIF'}
                    </span>
                  </button>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-black text-white">
                {quiz.title}
              </h1>
              <p className="text-xs text-gray-300">
                Mata Pelajaran:{' '}
                <strong className="text-white">{quiz.subject}</strong> • Jenjang{' '}
                <strong className="text-white">{quiz.schoolLevel}</strong> •
                Oleh <strong className="text-cyan-300">{quiz.authorName}</strong>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
                <span className="text-gray-400 block">Jumlah Soal</span>
                <span className="text-base font-black text-white">
                  {quiz.questions.length} Soal
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
                <span className="text-gray-400 block">Waktu</span>
                <span className="text-base font-black text-cyan-300">
                  {isLatihan
                    ? quiz.latihanSettings?.timeMode === 'per_question'
                      ? 'Per Soal'
                      : `${quiz.latihanSettings?.totalQuizMinutes} Menit`
                    : `${quiz.ulanganSettings?.totalQuizMinutes} Menit`}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
                <span className="text-gray-400 block">
                  {isClassExamMode ? 'Batas Pengerjaan' : 'Mode Arena'}
                </span>
                <span className="text-base font-black text-amber-300">
                  {isClassExamMode
                    ? '1 Kali'
                    : isLatihan
                    ? lobbyMiniGamesEnabled
                      ? '13 Mini-Game'
                      : '12 Buff Cards'
                    : 'Fullscreen CBT'}
                </span>
              </div>
            </div>

            {!isLatihan && (
              <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/35 space-y-1.5 text-xs text-indigo-100 leading-relaxed">
                <p className="font-extrabold text-cyan-300 flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Tata Tertib Ujian Layar Penuh (Fullscreen)</span>
                </p>
                <p className="text-gray-300">
                  Saat ujian dimulai, browser akan otomatis masuk ke mode{' '}
                  <strong className="text-white">Fullscreen</strong>. Menekan{' '}
                  <strong className="text-amber-300">ESC</strong> atau keluar
                  dari layar penuh memicu peringatan selama{' '}
                  <strong className="text-rose-300">5 detik</strong>; jika tidak
                  kembali ke Fullscreen, ujian otomatis berakhir dengan{' '}
                  <strong className="text-rose-300">nilai 0</strong>.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={handleStartQuiz}
              className="w-full py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>
                {isLatihan
                  ? 'Mulai Bermain Sekarang'
                  : 'Mulai Ujian (Mode Fullscreen)'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2A: ARENA FORMAL CBT FULL-SCREEN WORKSPACE (KHUSUS MODE UJIAN / ULANGAN) */}
      {stage === 'playing' && !isLatihan && currentQ && (
        <div className="relative z-10 flex-1 flex flex-col w-full min-h-screen px-4 sm:px-6 lg:px-8 py-4 gap-3.5">
          {/* TOP FORMAL EXAM HEADER */}
          <header className="w-full rounded-2xl bg-[#131033]/95 backdrop-blur-md border border-indigo-400/35 px-5 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-400/45 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-6 h-6 text-purple-300" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/40 text-[10px] font-extrabold uppercase tracking-wider text-purple-200">
                    Ujian Resmi • CBT
                  </span>
                  <span className="text-xs text-gray-300 font-semibold">
                    {quiz.subject} • Jenjang {quiz.schoolLevel}
                  </span>
                </div>
                <h1 className="text-base sm:text-lg font-extrabold text-white truncate">
                  {quiz.title}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/35 text-xs font-bold text-cyan-200">
                <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />
                <span>Fullscreen Terkunci</span>
              </span>

              <div
                className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center gap-2 tabular-nums ${
                  secondsLeft <= 60
                    ? 'bg-rose-950/80 border-rose-400 text-rose-200 animate-pulse'
                    : 'bg-[#0b0920] border-indigo-400/40 text-white'
                }`}
              >
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>
                  Sisa Waktu: {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, '0')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitConfirmModal(true)}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs sm:text-sm font-black transition-colors cursor-pointer"
              >
                Selesai Ujian
              </button>
            </div>
          </header>

          {/* PROGRESS BAR WAKTU */}
          <div className="w-full h-2 rounded-full bg-[#09071c] border border-white/10 overflow-hidden shrink-0">
            <div
              className={`h-full transition-all duration-700 ease-linear ${
                timePercentage > 50
                  ? 'bg-cyan-400'
                  : timePercentage > 20
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${timePercentage}%` }}
            />
          </div>

          {/* WORKSPACE 2 KOLOM PENUH TINGGI & LEBAR LAYAR */}
          <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* KOLOM KIRI: LEMBAR SOAL & PILIHAN JAWABAN FORMAL */}
            <section className="lg:col-span-8 xl:col-span-9 rounded-3xl bg-[#131033]/95 backdrop-blur-md border border-indigo-400/35 flex flex-col justify-between h-full">
              {/* Sub-header Nomor Soal & Status */}
              <div className="px-6 sm:px-8 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5">
                  <span className="px-4 py-1.5 rounded-xl bg-blue-600/25 border border-blue-400/60 text-xs sm:text-sm font-black text-blue-200">
                    SOAL NO. {currentIdx + 1} / {quiz.questions.length}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-gray-300">
                    {currentQ.type === 'PG' ? 'Pilihan Ganda' : 'Uraian / Esai'}
                  </span>
                </div>

                <div>
                  {doubtfulIds[currentQ.id] ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-xs font-bold text-amber-200">
                      <Flag className="w-3.5 h-3.5" /> Ditandai Ragu-ragu
                    </span>
                  ) : isQuestionAnswered(currentQ) ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-xs font-bold text-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Diisi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-gray-400">
                      Belum Diisi
                    </span>
                  )}
                </div>
              </div>

              {/* Isi Pertanyaan & Lembar Jawaban (Mengisi Tinggi Card) */}
              <div className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                <div className="text-lg sm:text-xl md:text-2xl font-semibold text-white leading-relaxed whitespace-pre-line">
                  {currentQ.prompt}
                </div>

                {currentQ.type === 'PG' ? (
                  <div className="grid grid-cols-1 gap-3.5 my-auto">
                    {currentQ.options.map((opt, optIdx) => {
                      const letter = ['A', 'B', 'C', 'D'][optIdx] || 'A';
                      const isSelected = pgAnswers[currentQ.id] === optIdx;

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setPgAnswers((prev) => ({
                              ...prev,
                              [currentQ.id]: optIdx,
                            }))
                          }
                          className={`w-full p-4 sm:p-5 rounded-2xl border text-left flex items-center gap-4 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-blue-600/20 border-blue-400 text-white shadow-[0_0_24px_rgba(59,130,246,0.2)]'
                              : 'bg-[#0b0920]/90 border-white/15 text-gray-200 hover:border-indigo-400/55 hover:bg-[#181442]'
                          }`}
                        >
                          <span
                            className={`w-10 h-10 rounded-xl border text-sm font-black flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'bg-blue-500 border-blue-300 text-white'
                                : 'bg-white/5 border-white/20 text-gray-300'
                            }`}
                          >
                            {letter}
                          </span>

                          <span className="text-base sm:text-lg font-medium leading-snug flex-1">
                            {opt}
                          </span>

                          {isSelected && (
                            <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col gap-2.5">
                    <label className="block text-xs sm:text-sm font-bold text-gray-300">
                      Lembar Jawaban Uraian:
                    </label>
                    <textarea
                      value={essayAnswers[currentQ.id] || ''}
                      onChange={(e) =>
                        setEssayAnswers((prev) => ({
                          ...prev,
                          [currentQ.id]: e.target.value,
                        }))
                      }
                      placeholder="Tuliskan jawaban uraian Anda dengan jelas dan lengkap..."
                      className="w-full flex-1 min-h-[220] p-5 rounded-2xl bg-[#0b0920] border border-indigo-400/35 focus:border-blue-400 text-base sm:text-lg text-white leading-relaxed focus:outline-none resize-none"
                    />
                  </div>
                )}
              </div>

              {/* Footer Navigasi Bawah Kartu Soal */}
              <div className="px-6 sm:px-8 py-4 border-t border-white/10 bg-[#0e0b29]/75 rounded-b-3xl flex flex-wrap items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() =>
                    slideToQuestionIndex(Math.max(0, currentIdx - 1))
                  }
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-bold text-gray-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Soal Sebelumnya</span>
                </button>

                {quiz.ulanganSettings?.allowDoubtfulMark !== false && (
                  <button
                    type="button"
                    onClick={() =>
                      setDoubtfulIds((prev) => ({
                        ...prev,
                        [currentQ.id]: !prev[currentQ.id],
                      }))
                    }
                    className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                      doubtfulIds[currentQ.id]
                        ? 'bg-amber-400/25 border-amber-400 text-amber-200'
                        : 'bg-[#0b0920] border-white/20 text-gray-300 hover:border-amber-400/50'
                    }`}
                  >
                    <Flag className="w-4 h-4" />
                    <span>
                      {doubtfulIds[currentQ.id]
                        ? 'Ragu-ragu (Aktif)'
                        : 'Tandai Ragu-ragu'}
                    </span>
                  </button>
                )}

                {currentIdx + 1 < quiz.questions.length ? (
                  <button
                    type="button"
                    onClick={() => slideToQuestionIndex(currentIdx + 1)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600/30 hover:bg-blue-600/45 border border-blue-400/60 text-blue-100 text-xs sm:text-sm font-extrabold cursor-pointer"
                  >
                    <span>Soal Selanjutnya</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirmModal(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs sm:text-sm font-black cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Kumpulkan Ujian</span>
                  </button>
                )}
              </div>
            </section>

            {/* KOLOM KANAN: PANEL NAVIGASI NOMOR SOAL & LEGENDA WARNA */}
            <aside className="lg:col-span-4 xl:col-span-3 rounded-3xl bg-[#131033]/95 backdrop-blur-md border border-indigo-400/35 p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
              <div className="flex flex-col gap-4 flex-1 min-h-0">
                {/* Header Panel Navigasi */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3.5 shrink-0">
                  <div className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4 text-blue-400" />
                    <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
                      Navigasi Soal
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-xs font-extrabold text-emerald-300 tabular-nums">
                    {totalAnsweredUlangan} / {quiz.questions.length} Diisi
                  </span>
                </div>

                {/* Kisi Angka Soal (1 sampai N) */}
                <div className="grid grid-cols-5 gap-2.5 content-start flex-1 overflow-y-auto pr-1 cbt-nav-scroll">
                  {quiz.questions.map((qItem, idx) => {
                    const isCurrent = idx === currentIdx;
                    const isDoubtful = Boolean(doubtfulIds[qItem.id]);
                    const isFilled = isQuestionAnswered(qItem);

                    // Prioritas Warna:
                    // 1. Biru = Soal yang sedang tampil/dipilih saat ini
                    // 2. Kuning = Ragu-ragu
                    // 3. Hijau = Sudah diisi
                    // 4. Tidak berwarna = Belum diisi
                    let tileStyle =
                      'bg-transparent border-white/20 text-gray-300 hover:border-white/50 hover:bg-white/5';
                    if (isCurrent) {
                      tileStyle =
                        'bg-blue-600 border-blue-300 text-white shadow-[0_0_16px_rgba(37,99,235,0.6)]';
                    } else if (isDoubtful) {
                      tileStyle =
                        'bg-amber-400/25 border-amber-400 text-amber-200 hover:bg-amber-400/35';
                    } else if (isFilled) {
                      tileStyle =
                        'bg-emerald-500/25 border-emerald-400 text-emerald-200 hover:bg-emerald-500/35';
                    }

                    return (
                      <button
                        key={qItem.id}
                        type="button"
                        onClick={() => slideToQuestionIndex(idx)}
                        title={`Soal ${idx + 1} — ${
                          isCurrent
                            ? 'Sedang Dibuka'
                            : isDoubtful
                            ? 'Ragu-ragu'
                            : isFilled
                            ? 'Sudah Diisi'
                            : 'Belum Diisi'
                        }`}
                        className={`h-11 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center justify-center transition-all cursor-pointer tabular-nums ${tileStyle}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Footer Panel Navigasi: Legenda 4 Warna & Tombol Kumpulkan */}
              <div className="pt-4 border-t border-white/10 space-y-4 shrink-0">
                <div className="space-y-2">
                  <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">
                    Keterangan Warna Nomor:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                      <span className="w-3.5 h-3.5 rounded bg-blue-600 border border-blue-300 shrink-0" />
                      <span className="text-blue-200 font-bold truncate">
                        Aktif ({currentIdx + 1})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                      <span className="w-3.5 h-3.5 rounded bg-emerald-500/25 border border-emerald-400 shrink-0" />
                      <span className="text-emerald-200 font-semibold truncate">
                        Diisi ({totalAnsweredUlangan})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                      <span className="w-3.5 h-3.5 rounded bg-amber-400/25 border border-amber-400 shrink-0" />
                      <span className="text-amber-200 font-semibold truncate">
                        Ragu ({totalDoubtfulUlangan})
                      </span>
                    </div>

                    <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                      <span className="w-3.5 h-3.5 rounded bg-transparent border border-white/25 shrink-0" />
                      <span className="text-gray-300 font-semibold truncate">
                        Kosong ({totalUnansweredUlangan})
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSubmitConfirmModal(true)}
                  className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs sm:text-sm font-black transition-colors cursor-pointer"
                >
                  Kumpulkan Jawaban Ujian
                </button>
              </div>
            </aside>
          </div>
        </div>
      )}

      {/* STAGE 2B: ARENA INTERAKTIF (KHUSUS MODE LATIHAN) */}
      {stage === 'playing' && isLatihan && currentQ && (
        <div className="relative z-10 flex-1 flex flex-col w-full px-3 sm:px-6 md:px-8 pt-3 pb-24">
          {/* TOP HUD & TIME PROGRESS BAR */}
          <div className="w-full space-y-2.5 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      isClassExamMode ? `/Class/${classId}` : '/Dashboard'
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-gray-200 cursor-pointer"
                >
                  Keluar
                </button>

                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500/15 border border-orange-400/40 text-orange-300 text-xs font-black">
                  <Flame className="w-3.5 h-3.5" />
                  Streak: {correctStreak}
                </span>

                {shieldActive && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 text-xs font-bold">
                    <Shield className="w-3.5 h-3.5" /> Perisai
                  </span>
                )}

                {secondChanceActive && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-200 text-xs font-black animate-pulse">
                    <RotateCcw className="w-3.5 h-3.5" /> Second Chance Siap
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/45 text-amber-300 text-xs font-black flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>
                    Poin: <RollingCounter to={earnedPoints} />
                  </span>
                  {pointMultiplier > 1 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[10px] font-black">
                      {pointMultiplier}x
                    </span>
                  )}
                </div>

                <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-xs font-black flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>
                    Nilai: <RollingCounter to={dynamicGrade} />
                  </span>
                </div>

                <div className="px-3.5 py-1.5 rounded-xl bg-[#0b0920] border border-indigo-400/40 text-white text-xs font-black flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>
                    {Math.floor(secondsLeft / 60)}:
                    {String(secondsLeft % 60).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full h-3 rounded-full bg-[#09071c] border border-white/15 overflow-hidden p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-700 ease-linear ${
                  freezeSecondsLeft > 0
                    ? 'bg-sky-400'
                    : timePercentage > 50
                    ? 'bg-cyan-400'
                    : timePercentage > 25
                    ? 'bg-amber-400'
                    : 'bg-rose-500 animate-pulse'
                }`}
                style={{ width: `${timePercentage}%` }}
              />
            </div>
          </div>

          {/* KONTAINER SOAL & JAWABAN */}
          <div
            key={currentIdx}
            className={`flex-1 flex flex-col justify-between gap-4 md:gap-5 pt-6 ${
              slideState === 'out'
                ? 'animate-slideOutLeft'
                : 'animate-slideInRight'
            }`}
          >
            <div className="relative flex-[0.44] min-h-40 md:min-h-48 w-full rounded-3xl bg-[#131033]/92 backdrop-blur-md border-2 border-indigo-400/35 px-6 sm:px-10 py-7 flex flex-col items-center justify-center text-center">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                <span className="px-5 py-1 rounded-full bg-[#0b0920] border-2 border-indigo-400/50 text-sm md:text-base font-black tracking-wider text-cyan-200">
                  {currentIdx + 1}/{quiz.questions.length}
                </span>

                {activeMiniGameMeta && (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-950 border-2 border-purple-400/60 text-xs font-black text-purple-200">
                    <Gamepad2 className="w-3.5 h-3.5 text-purple-300" />
                    {activeMiniGameMeta.name}
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white leading-snug max-w-5xl mx-auto">
                {currentQ.prompt}
              </h2>

              {hintShown[currentQ.id] && (
                <div className="mt-4 inline-block px-4 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 text-xs sm:text-sm text-cyan-200 font-semibold">
                  {hintShown[currentQ.id]}
                </div>
              )}
            </div>

            {answerFeedback && (
              <div
                className={`w-full rounded-3xl p-4 sm:p-5 border-2 flex flex-col lg:flex-row items-center justify-between gap-4 animate-popIn ${
                  answerFeedback.isCorrect
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
                    : 'bg-rose-950/90 border-rose-400 text-rose-100 animate-shake'
                }`}
              >
                <div className="flex items-center gap-3.5 text-left">
                  {answerFeedback.isCorrect ? (
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-10 h-10 text-rose-400 shrink-0" />
                  )}
                  <div>
                    <p className="text-lg sm:text-xl font-black tracking-wide">
                      {answerFeedback.isCorrect
                        ? 'JAWABAN BENAR!'
                        : 'JAWABAN SALAH!'}
                    </p>
                    <p className="text-xs sm:text-sm opacity-90">
                      {answerFeedback.isCorrect
                        ? 'Luar biasa! Skor dan nilaimu meningkat.'
                        : currentQ.type === 'PG'
                        ? `Jawaban benar: ${
                            ['A', 'B', 'C', 'D'][currentQ.correctOptionIndex]
                          }. ${currentQ.options[currentQ.correctOptionIndex]}`
                        : `Kata kunci acuan: ${currentQ.referenceKeywords.join(', ')}`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                  <div className="px-5 py-2.5 rounded-2xl bg-[#09071c] border-2 border-amber-400/60 flex items-center gap-3">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200/80 block">
                        Total Point
                      </span>
                      <div className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-300 leading-none tracking-tight">
                        <RollingCounter
                          from={answerFeedback.prevPoints}
                          to={answerFeedback.newPoints}
                          duration={750}
                        />
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black ${
                        answerFeedback.pointsAdded > 0
                          ? 'bg-amber-400 text-black'
                          : 'bg-white/10 text-gray-400'
                      }`}
                    >
                      +{answerFeedback.pointsAdded}
                    </span>
                  </div>

                  <div className="px-5 py-2.5 rounded-2xl bg-[#09071c] border-2 border-emerald-400/60 flex items-center gap-3">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-200/80 block">
                        Nilai Akhir
                      </span>
                      <div className="text-3xl sm:text-4xl md:text-5xl font-black text-emerald-300 leading-none tracking-tight">
                        <RollingCounter
                          from={answerFeedback.prevGrade}
                          to={answerFeedback.newGrade}
                          duration={750}
                        />
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black ${
                        answerFeedback.gradeDelta > 0
                          ? 'bg-emerald-400 text-black'
                          : 'bg-white/10 text-gray-400'
                      }`}
                    >
                      +{answerFeedback.gradeDelta}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleContinueAfterFeedback}
                  className="px-6 py-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-[#071324] text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <span>
                    {currentIdx + 1 < quiz.questions.length
                      ? 'Soal Berikutnya'
                      : 'Lihat Hasil'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {activeMiniGameId ? (
              <LatihanMiniGameArena
                miniGameId={activeMiniGameId}
                question={currentQ}
                hiddenOptions={currentHiddenOptions}
                wrongAttemptOptions={currentWrongAttempts}
                disabled={Boolean(answerFeedback)}
                selectedOptionIndex={answerFeedback?.selectedOptionIndex}
                essayValue={essayAnswers[currentQ.id] || ''}
                onChangeEssay={(val) =>
                  setEssayAnswers((prev) => ({
                    ...prev,
                    [currentQ.id]: val,
                  }))
                }
                onSelectPgOption={(optIdx) =>
                  handleSubmitLatihanAnswer(optIdx)
                }
                onSubmitEssay={(finalText) =>
                  handleSubmitLatihanAnswer(undefined, finalText)
                }
                onPenaltyPoints={handleMiniGamePenalty}
              />
            ) : currentQ.type === 'PG' ? (
              <div className="flex-[0.56] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 w-full">
                {currentQ.options.map((opt, optIdx) => {
                  const isHidden = currentHiddenOptions.includes(optIdx);
                  const isSecondChanceWrong =
                    currentWrongAttempts.includes(optIdx);

                  if (isHidden) {
                    return (
                      <div
                        key={optIdx}
                        className="h-full min-h-32 md:min-h-56 rounded-2xl border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center text-xs text-gray-500 font-bold"
                      >
                        Dihilangkan (50:50)
                      </div>
                    );
                  }

                  const theme = OPTION_2D_THEMES[optIdx % 4];
                  let cardClass = `${theme.card}`;
                  let badgeClass = `${theme.badge}`;
                  let stateMod = '';

                  if (isSecondChanceWrong && !answerFeedback) {
                    cardClass =
                      'bg-rose-950/85 border-rose-400 text-rose-100 opacity-70';
                    badgeClass =
                      'bg-rose-500/25 border-rose-400 text-rose-200';
                  } else if (answerFeedback) {
                    if (optIdx === currentQ.correctOptionIndex) {
                      cardClass =
                        'bg-emerald-950/90 border-emerald-400 text-emerald-100';
                      badgeClass =
                        'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                    } else if (optIdx === answerFeedback.selectedOptionIndex) {
                      cardClass =
                        'bg-rose-950/90 border-rose-400 text-rose-100 animate-shake';
                      badgeClass =
                        'bg-rose-500/25 border-rose-400 text-rose-200';
                    } else {
                      stateMod = 'opacity-35';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={Boolean(answerFeedback) || isSecondChanceWrong}
                      onClick={() => handleSubmitLatihanAnswer(optIdx)}
                      className={`relative h-full min-h-32 md:min-h-56 p-6 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-colors duration-200 cursor-pointer ${cardClass} ${stateMod}`}
                    >
                      <span
                        className={`absolute top-3.5 left-3.5 w-8 h-8 rounded-lg border text-xs font-black flex items-center justify-center ${badgeClass}`}
                      >
                        {theme.letter}
                      </span>

                      <span className="text-lg sm:text-xl md:text-2xl font-bold text-white leading-snug px-2">
                        {opt}
                      </span>

                      {isSecondChanceWrong && !answerFeedback && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200">
                          <RotateCcw className="w-3.5 h-3.5" /> SALAH (Pilih Lagi)
                        </span>
                      )}

                      {answerFeedback &&
                        optIdx === currentQ.correctOptionIndex && (
                          <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-xs font-black text-emerald-200">
                            <CheckCircle2 className="w-4 h-4" /> BENAR
                          </span>
                        )}

                      {answerFeedback &&
                        optIdx === answerFeedback.selectedOptionIndex &&
                        optIdx !== currentQ.correctOptionIndex && (
                          <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200">
                            <XCircle className="w-4 h-4" /> SALAH
                          </span>
                        )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="flex-[0.56] w-full flex flex-col justify-center gap-3">
                <textarea
                  rows={5}
                  disabled={Boolean(answerFeedback)}
                  value={essayAnswers[currentQ.id] || ''}
                  onChange={(e) =>
                    setEssayAnswers((prev) => ({
                      ...prev,
                      [currentQ.id]: e.target.value,
                    }))
                  }
                  placeholder="Ketik jawaban esai kamu di sini..."
                  className={`w-full flex-1 p-6 rounded-2xl border-2 text-lg text-white focus:outline-none transition-colors ${
                    answerFeedback
                      ? answerFeedback.isCorrect
                        ? 'bg-emerald-950/60 border-emerald-400'
                        : 'bg-rose-950/60 border-rose-400'
                      : 'bg-[#131033] border-indigo-400/40 focus:border-cyan-400'
                  }`}
                />
                {!answerFeedback && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!(essayAnswers[currentQ.id] || '').trim()}
                      onClick={() => handleSubmitLatihanAnswer()}
                      className="px-7 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-sm font-black disabled:opacity-45 cursor-pointer"
                    >
                      Periksa Jawaban Esai
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3-SLOT POWER-UP INVENTORY DI POJOK LAYAR */}
      {stage === 'playing' &&
        isLatihan &&
        quiz.latihanSettings?.powerUpsEnabled && (
          <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-1.5">
            {inventoryToast && (
              <div
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold animate-popIn ${
                  inventoryToast.tone === 'danger'
                    ? 'bg-rose-950/95 border-rose-400 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.4)]'
                    : 'bg-[#0b1026]/95 border-cyan-400/60 text-cyan-200'
                }`}
              >
                {inventoryToast.msg}
              </div>
            )}

            <div className="rounded-2xl bg-[#100d29]/95 backdrop-blur-md border border-indigo-400/35 px-2.5 py-2">
              <div className="flex items-center justify-between px-1 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Inventory ({inventory.length}/3)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((slotIndex) => {
                  const item = inventory[slotIndex];
                  return item ? (
                    <button
                      key={`${item.id}-${slotIndex}`}
                      type="button"
                      disabled={Boolean(answerFeedback)}
                      onClick={() => handleActivateInventorySlot(slotIndex)}
                      title={`${item.name}: ${item.description} (Klik untuk pakai)`}
                      className="w-20 h-14 p-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/55 flex flex-col items-center justify-center text-center transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-cyan-300 mb-0.5 shrink-0" />
                      <span className="text-[10px] font-extrabold text-white leading-tight line-clamp-2">
                        {item.name}
                      </span>
                    </button>
                  ) : (
                    <div
                      key={`empty-${slotIndex}`}
                      className="w-20 h-14 rounded-xl border border-dashed border-white/15 bg-white/5 flex items-center justify-center text-[10px] text-gray-500 font-semibold"
                    >
                      Slot {slotIndex + 1}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

      <SpinningWheelModal
        isOpen={wheelOpen}
        availablePowerUps={allowedWheelPowerUps}
        currentInventory={inventory}
        triggerReason={wheelReason}
        onClaimPowerUp={handleClaimFromWheel}
      />

      {/* STAGE 3: SELESAI */}
      {stage === 'finished' && (
        <div className="relative z-10 flex-1 flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-3xl bg-[#131033]/95 border border-emerald-400/45 p-8 text-center space-y-5 animate-popIn">
            {disqualifiedByFullscreen ? (
              <>
                <AlertTriangle className="w-12 h-12 text-rose-400 mx-auto" />
                <h2 className="text-2xl font-black text-rose-300">
                  Ujian Dihentikan Otomatis
                </h2>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Anda keluar dari mode{' '}
                  <strong className="text-white">Fullscreen</strong> selama
                  lebih dari 5 detik. Sesuai tata tertib ujian, sesi otomatis
                  berakhir dan nilai ditetapkan sebesar{' '}
                  <strong className="text-rose-300">0</strong>.
                </p>
                <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-400/50 max-w-xs mx-auto">
                  <span className="text-xs text-rose-200/80 block">
                    Nilai Akhir Ujian
                  </span>
                  <span className="text-4xl font-black text-rose-300">
                    0 / 100
                  </span>
                </div>
              </>
            ) : (
              <>
                <Sparkles className="w-11 h-11 text-emerald-400 mx-auto" />
                <h2 className="text-2xl font-black text-white">
                  {isLatihan
                    ? 'Quiz Selesai Dikerjakan!'
                    : 'Ujian Telah Dikumpulkan!'}
                </h2>

                {isLatihan ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 rounded-2xl bg-[#0b0920] border border-amber-400/40">
                      <span className="text-xs text-gray-400 block">
                        Total Poin
                      </span>
                      <span className="text-3xl font-black text-amber-300">
                        <RollingCounter
                          from={0}
                          to={earnedPoints}
                          duration={900}
                        />
                      </span>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#0b0920] border border-emerald-400/40">
                      <span className="text-xs text-gray-400 block">
                        Nilai Akhir
                      </span>
                      <span className="text-3xl font-black text-emerald-300">
                        <RollingCounter
                          from={0}
                          to={finalGrade}
                          suffix="/100"
                          duration={900}
                        />
                      </span>
                    </div>
                  </div>
                ) : isClassExamMode ? (
                  classGradePublished ? (
                    <div className="p-4 rounded-2xl bg-[#0b0920] border border-emerald-400/40 max-w-xs mx-auto">
                      <Award className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                      <span className="text-xs text-gray-400 block">
                        Nilai Ulangan Anda
                      </span>
                      <span className="text-3xl font-black text-emerald-300">
                        {finalGrade} / 100
                      </span>
                    </div>
                  ) : (
                    <div className="p-4 rounded-2xl bg-[#0b0920] border border-indigo-400/40 flex items-center justify-center gap-2 text-xs text-indigo-200">
                      <EyeOff className="w-4 h-4 text-indigo-300 shrink-0" />
                      <span>
                        Jawaban telah direkam otomatis ke Penilaian Pengajar.
                        Nilai akan tampil setelah dipublikasikan oleh Pengajar.
                      </span>
                    </div>
                  )
                ) : quiz.ulanganSettings?.allowStudentViewGradeAfterFinish ? (
                  <div className="p-4 rounded-2xl bg-[#0b0920] border border-emerald-400/40 max-w-xs mx-auto">
                    <Award className="w-6 h-6 text-emerald-400 mx-auto mb-1" />
                    <span className="text-xs text-gray-400 block">
                      Nilai Ulangan Anda
                    </span>
                    <span className="text-3xl font-black text-emerald-300">
                      {finalGrade} / 100
                    </span>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#0b0920] border border-indigo-400/40 flex items-center justify-center gap-2 text-xs text-indigo-200">
                    <EyeOff className="w-4 h-4 text-indigo-300 shrink-0" />
                    <span>
                      Jawaban telah direkam. Nilai ulangan hanya dapat dilihat
                      oleh Pengajar.
                    </span>
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() =>
                router.push(
                  isClassExamMode ? `/Class/${classId}` : '/Dashboard'
                )
              }
              className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-extrabold cursor-pointer"
            >
              {isClassExamMode ? 'Kembali ke Kelas' : 'Kembali ke Beranda'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PlayQuizByCodePage() {
  return (
    <Suspense fallback={<PlayQuizLoadingFallback />}>
      <PlayQuizByCodeContent />
    </Suspense>
  );
}