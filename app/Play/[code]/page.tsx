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
  ArrowLeft,
  Loader2,
  Lock,
  XCircle,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import type {
  ClassContentItem,
  StudentSubmission,
} from '@/app/types/api';
import {
  ALL_MINIGAMES,
  ALL_POWERUPS,
  CreatedQuizRecord,
  MiniGameDefinition,
  PowerUpDefinition,
  QuizQuestion,
} from '@/app/Createquiz/types';
import SpinningWheelModal from './components/SpinningWheelModal';
import QuizLobbyView from './components/QuizLobbyView';
import UlanganArenaView from './components/UlanganArenaView';
import { apiClient } from '@/app/lib/api-client';
import LatihanArenaView, {
  AnswerFeedbackState,
} from './components/LatihanArenaView';
import QuizFinishedView from './components/QuizFinishedView';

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
  const MAX_CHEAT_VIOLATIONS = 3;
  const [fullscreenWarningSeconds, setFullscreenWarningSeconds] = useState<
    number | null
  >(null);
  const [antiCheatReason, setAntiCheatReason] = useState<string>('');
  const [cheatViolations, setCheatViolations] = useState<number>(0);
  const cheatViolationsRef = useRef<number>(0);
  const lastViolationAtRef = useRef<number>(0);
  const [disqualifiedByFullscreen, setDisqualifiedByFullscreen] =
    useState<boolean>(false);
  const [disqualificationReason, setDisqualificationReason] =
    useState<string>('');
  const [showSubmitConfirmModal, setShowSubmitConfirmModal] =
    useState<boolean>(false);

  const [answerFeedback, setAnswerFeedback] =
    useState<AnswerFeedbackState | null>(null);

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

  useEffect(() => {
    if (!code) return;
    let active = true;

    const init = async () => {
      try {
        const data = await apiClient.getQuizByCode(code);
        const loadedQuiz = data?.quiz ?? data;
        if (!active) return;
        if (!loadedQuiz?.id) {
          setError('Kode Quiz tidak valid.');
          return;
        }
        setQuiz(loadedQuiz);
        setLobbyMiniGamesEnabled(
          loadedQuiz.mode === 'Latihan' &&
            loadedQuiz.latihanSettings?.miniGamesEnabled !== false
        );
      } catch (err: unknown) {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Gagal memuat data quiz.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    let active = true;

    const loadUserAndClass = async () => {
      try {
        const me = await apiClient.getCurrentUser().catch(() => null);
        if (!active || !me) return;
        setCurrentUserInfo(me);

        if (!isClassExamMode) return;
        const classData = await apiClient.getClassById(classId).catch(() => null);
        if (!active || !classData) return;

        const content = ((classData.contents || []) as ClassContentItem[]).find(
          (c) => c.id === contentId
        );
        if (!content) return;

        setClassGradePublished(Boolean(content.isGradePublished));

        if (me.role !== 'Teacher') {
          const existing = (content.submissions || []).find(
            (s: StudentSubmission) =>
              s.studentUsername === me.username && s.status !== 'unsubmitted'
          );
          if (existing) {
            setAlreadyAttemptedError(
              'Ulangan kelas ini hanya dapat dikerjakan 1 kali dan jawabanmu sudah tercatat di sistem penilaian.'
            );
          }
        }
      } catch (err) {
        console.error('Gagal memeriksa status ulangan kelas:', err);
      }
    };

    void loadUserAndClass();
    return () => {
      active = false;
    };
  }, [isClassExamMode, classId, contentId]);

  const getQuestionEvaluation = useCallback(
    (
      qIdx: number,
      overridePgIdx?: number,
      overrideEssayText?: string
    ): {
      scoreRatio: number;
      matchedKeywords?: number;
      totalKeywords?: number;
    } => {
      if (!quiz) return { scoreRatio: 0 };
      const q = quiz.questions[qIdx];
      if (!q) return { scoreRatio: 0 };
      if (q.type === 'PG') {
        const chosen =
          overridePgIdx !== undefined ? overridePgIdx : pgAnswers[q.id];
        return { scoreRatio: chosen === q.correctOptionIndex ? 1 : 0 };
      }
      const rawEssay =
        overrideEssayText !== undefined
          ? overrideEssayText
          : essayAnswers[q.id] || '';
      const ans = rawEssay.toLowerCase().trim();
      const totalKeywords = q.referenceKeywords.length;
      if (!ans || totalKeywords === 0) {
        return { scoreRatio: 0, matchedKeywords: 0, totalKeywords };
      }

      const matchedKeywords = q.referenceKeywords.filter((kw) =>
        ans.includes(kw.toLowerCase())
      ).length;

      if (q.keywordMatchMode === 'all') {
        return {
          scoreRatio: matchedKeywords === totalKeywords ? 1 : 0,
          matchedKeywords,
          totalKeywords,
        };
      }
      if (q.keywordMatchMode === 'proportional') {
        return {
          scoreRatio: matchedKeywords / totalKeywords,
          matchedKeywords,
          totalKeywords,
        };
      }
      return {
        scoreRatio: matchedKeywords > 0 ? 1 : 0,
        matchedKeywords,
        totalKeywords,
      };
    },
    [quiz, pgAnswers, essayAnswers]
  );

  const getQuestionScoreRatio = useCallback(
    (
      qIdx: number,
      overridePgIdx?: number,
      overrideEssayText?: string
    ): number => {
      return getQuestionEvaluation(qIdx, overridePgIdx, overrideEssayText)
        .scoreRatio;
    },
    [getQuestionEvaluation]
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

      if (quiz && currentUserInfo && !hasSubmittedClassRef.current) {
        const scoreSum = forceZero
          ? 0
          : quiz.questions.reduce(
              (acc, _, idx) => acc + getQuestionScoreRatio(idx),
              0
            );
        const correctTotal = Math.round(scoreSum);
        const gradeScore = forceZero
          ? 0
          : quiz.questions.length > 0
            ? Math.round((scoreSum / quiz.questions.length) * 100)
            : 0;

        if (isClassExamMode && currentUserInfo.role !== 'Teacher') {
          hasSubmittedClassRef.current = true;
          try {
            await apiClient.submitQuizUlangan(classId, contentId, {
              quizCode: quiz.gameCode,
              quizTitle: quiz.title,
              grade: gradeScore,
              correctCount: correctTotal,
              totalQuestions: quiz.questions.length,
              essayAnswers,
            });
          } catch (err) {
            console.error('Gagal mengirim nilai ulangan ke kelas:', err);
          }
        }

        try {
          await apiClient.recordProgress({
            quizId: quiz.id,
            gameCode: quiz.gameCode,
            quizTitle: quiz.title,
            subject: quiz.subject,
            quizSchoolLevel: quiz.schoolLevel,
            mode: quiz.mode,
            correctCount: forceZero ? 0 : Math.max(correctCount, correctTotal),
            totalQuestions: quiz.questions.length,
            score: gradeScore,
            earnedPoints: forceZero ? 0 : earnedPoints,
            classId: isClassExamMode ? classId : undefined,
            contentId: isClassExamMode ? contentId : undefined,
          });
        } catch (err) {
          console.error('Gagal menyimpan progress quiz:', err);
        }
      }
    },
    [
      isClassExamMode,
      quiz,
      currentUserInfo,
      classId,
      contentId,
      correctCount,
      earnedPoints,
      essayAnswers,
      getQuestionScoreRatio,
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
      if (document.fullscreenElement && document.hasFocus()) {
        setFullscreenWarningSeconds(null);
        setAntiCheatReason('');
      }
    } catch (err) {
      console.warn('Permintaan Fullscreen ditolak browser:', err);
    }
  }, []);

  // Pemantau Fullscreen, Perpindahan Tab, & Perpindahan Desktop/Aplikasi (Khusus Mode Ulangan)
  useEffect(() => {
    if (stage !== 'playing' || !quiz || quiz.mode === 'Latihan') return;

    const triggerViolation = (reason: string) => {
      const now = Date.now();
      if (now - lastViolationAtRef.current < 750) {
        setAntiCheatReason((prev) => prev || reason);
        setFullscreenWarningSeconds((prev) => (prev === null ? 5 : prev));
        return;
      }
      lastViolationAtRef.current = now;

      const nextCount = cheatViolationsRef.current + 1;
      cheatViolationsRef.current = nextCount;
      setCheatViolations(nextCount);
      setAntiCheatReason(reason);

      if (nextCount >= MAX_CHEAT_VIOLATIONS) {
        setDisqualificationReason(
          `Terdeteksi ${MAX_CHEAT_VIOLATIONS}x pelanggaran anti-curang (${reason}). Ujian otomatis dihentikan dengan nilai 0.`
        );
        finishQuiz(true);
        return;
      }

      setFullscreenWarningSeconds((prev) => (prev === null ? 5 : prev));
    };

    const handleFullscreenChange = () => {
      if (document.fullscreenElement) {
        if (document.hasFocus() && !document.hidden) {
          setFullscreenWarningSeconds(null);
          setAntiCheatReason('');
        }
      } else {
        triggerViolation('Keluar dari Layar Penuh (Fullscreen)');
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerViolation('Terdeteksi Pindah Tab Browser');
      }
    };

    let blurCheckTimer: ReturnType<typeof setTimeout> | null = null;
    const handleWindowBlur = () => {
      if (blurCheckTimer) clearTimeout(blurCheckTimer);
      blurCheckTimer = setTimeout(() => {
        if (document.hidden || !document.hasFocus()) {
          triggerViolation('Terdeteksi Pindah Aplikasi / Desktop');
        }
      }, 90);
    };

    const handleKeyDownCapture = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const isBlockedShortcut =
        e.key === 'F12' ||
        (ctrlOrMeta && e.shiftKey && (key === 'i' || key === 'j' || key === 'c')) ||
        (ctrlOrMeta &&
          (key === 'u' ||
            key === 't' ||
            key === 'n' ||
            key === 'w' ||
            key === 'c' ||
            key === 'x' ||
            key === 'tab')) ||
        (e.altKey && key === 'tab');

      if (isBlockedShortcut) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handlePreventDefault = (e: Event) => {
      e.preventDefault();
    };

    const initialCheckTimer = setTimeout(() => {
      if (!document.fullscreenElement) {
        triggerViolation('Keluar dari Layar Penuh (Fullscreen)');
      }
    }, 450);

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('keydown', handleKeyDownCapture, { capture: true });
    document.addEventListener('contextmenu', handlePreventDefault);
    document.addEventListener('copy', handlePreventDefault);

    return () => {
      clearTimeout(initialCheckTimer);
      if (blurCheckTimer) clearTimeout(blurCheckTimer);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('keydown', handleKeyDownCapture, {
        capture: true,
      });
      document.removeEventListener('contextmenu', handlePreventDefault);
      document.removeEventListener('copy', handlePreventDefault);
    };
  }, [stage, quiz, finishQuiz]);

  // Hitung mundur 5 detik jika melanggar Fullscreen / Tab / Desktop saat Ujian berlangsung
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
      const timer = setTimeout(() => {
        setDisqualificationReason(
          antiCheatReason
            ? `${antiCheatReason} — Anda tidak kembali ke layar ujian dalam 5 detik.`
            : 'Anda tidak kembali ke layar ujian dalam batas waktu 5 detik.'
        );
        finishQuiz(true);
      }, 0);
      return () => clearTimeout(timer);
    }

    const countdown = setTimeout(() => {
      setFullscreenWarningSeconds((prev) =>
        prev === null ? null : Math.max(0, prev - 1)
      );
    }, 1000);

    return () => clearTimeout(countdown);
  }, [stage, quiz, fullscreenWarningSeconds, antiCheatReason, finishQuiz]);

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
    setAntiCheatReason('');
    setCheatViolations(0);
    cheatViolationsRef.current = 0;
    lastViolationAtRef.current = 0;
    setDisqualifiedByFullscreen(false);
    setDisqualificationReason('');
    setShowSubmitConfirmModal(false);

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

    const evaluation = getQuestionEvaluation(
      currentIdx,
      selectedOptionIdx,
      overrideEssayText
    );
    const { scoreRatio, matchedKeywords, totalKeywords } = evaluation;
    const isCorrect = scoreRatio > 0;
    const isPartial = scoreRatio > 0 && scoreRatio < 1;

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
    const nextCorrect = isCorrect
      ? Math.round((correctCount + scoreRatio) * 10000) / 10000
      : correctCount;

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
    const pointsAdded = isCorrect
      ? Math.round((100 + speedBonus) * scoreRatio) * pointMultiplier
      : 0;
    const newPoints = prevPoints + pointsAdded;
    const newGrade =
      Math.round(((nextCorrect / quiz.questions.length) * 100) * 100) / 100;
    const gradeDelta = Math.round((newGrade - prevGrade) * 100) / 100;

    setAnsweredCount(nextAnswered);
    setCorrectCount(nextCorrect);
    setCorrectStreak(nextStreak);
    setEarnedPoints(newPoints);
    setDynamicGrade(newGrade);

    setAnswerFeedback({
      isCorrect,
      isPartial,
      matchedKeywords,
      totalKeywords,
      scoreRatio,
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
        (acc, _, idx) => acc + getQuestionScoreRatio(idx),
        0
      );
  const finalGrade = disqualifiedByFullscreen
    ? 0
    : Math.round(((finalCorrectTotal / quiz.questions.length) * 100) * 100) /
      100;

  const fullCorrectCount = disqualifiedByFullscreen
    ? 0
    : quiz.questions.filter((_, idx) => getQuestionScoreRatio(idx) === 1)
        .length;
  const partialCount = disqualifiedByFullscreen
    ? 0
    : quiz.questions.filter((_, idx) => {
        const ratio = getQuestionScoreRatio(idx);
        return ratio > 0 && ratio < 1;
      }).length;
  const wrongCount = Math.max(
    0,
    quiz.questions.length - fullCorrectCount - partialCount
  );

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

      {/* STAGE 1: LOBBY */}
      {stage === 'lobby' && (
        <QuizLobbyView
          quiz={quiz}
          isLatihan={isLatihan}
          isClassExamMode={isClassExamMode}
          lobbyMiniGamesEnabled={lobbyMiniGamesEnabled}
          onToggleMiniGames={() => setLobbyMiniGamesEnabled((prev) => !prev)}
          onBack={() =>
            router.push(isClassExamMode ? `/Class/${classId}` : '/Dashboard')
          }
          onStartQuiz={handleStartQuiz}
        />
      )}

      {/* STAGE 2A: ARENA FORMAL CBT FULL-SCREEN WORKSPACE (KHUSUS MODE UJIAN / ULANGAN) */}
      {stage === 'playing' && !isLatihan && currentQ && (
        <UlanganArenaView
          quiz={quiz}
          currentQ={currentQ}
          currentIdx={currentIdx}
          secondsLeft={secondsLeft}
          timePercentage={timePercentage}
          pgAnswers={pgAnswers}
          essayAnswers={essayAnswers}
          doubtfulIds={doubtfulIds}
          fullscreenWarningSeconds={fullscreenWarningSeconds}
          antiCheatReason={antiCheatReason}
          cheatViolations={cheatViolations}
          maxCheatViolations={MAX_CHEAT_VIOLATIONS}
          showSubmitConfirmModal={showSubmitConfirmModal}
          totalAnsweredUlangan={totalAnsweredUlangan}
          totalDoubtfulUlangan={totalDoubtfulUlangan}
          totalUnansweredUlangan={totalUnansweredUlangan}
          isQuestionAnswered={isQuestionAnswered}
          onSelectPg={(qId, optIdx) =>
            setPgAnswers((prev) => ({ ...prev, [qId]: optIdx }))
          }
          onChangeEssay={(qId, val) =>
            setEssayAnswers((prev) => ({ ...prev, [qId]: val }))
          }
          onToggleDoubtful={(qId) =>
            setDoubtfulIds((prev) => ({ ...prev, [qId]: !prev[qId] }))
          }
          onNavigateQuestion={slideToQuestionIndex}
          onRequestFullscreen={requestEnterFullscreen}
          onOpenSubmitModal={() => setShowSubmitConfirmModal(true)}
          onCloseSubmitModal={() => setShowSubmitConfirmModal(false)}
          onConfirmSubmit={() => finishQuiz(false)}
        />
      )}

      {/* STAGE 2B: ARENA INTERAKTIF (KHUSUS MODE LATIHAN) */}
      {stage === 'playing' && isLatihan && currentQ && (
        <LatihanArenaView
          quiz={quiz}
          currentQ={currentQ}
          currentIdx={currentIdx}
          slideState={slideState}
          secondsLeft={secondsLeft}
          timePercentage={timePercentage}
          freezeSecondsLeft={freezeSecondsLeft}
          correctStreak={correctStreak}
          shieldActive={shieldActive}
          secondChanceActive={secondChanceActive}
          earnedPoints={earnedPoints}
          dynamicGrade={dynamicGrade}
          pointMultiplier={pointMultiplier}
          hintShown={hintShown}
          answerFeedback={answerFeedback}
          activeMiniGameId={activeMiniGameId}
          activeMiniGameMeta={activeMiniGameMeta}
          currentHiddenOptions={currentHiddenOptions}
          currentWrongAttempts={currentWrongAttempts}
          essayValue={essayAnswers[currentQ.id] || ''}
          inventory={inventory}
          inventoryToast={inventoryToast}
          onExit={() =>
            router.push(isClassExamMode ? `/Class/${classId}` : '/Dashboard')
          }
          onChangeEssay={(val) =>
            setEssayAnswers((prev) => ({
              ...prev,
              [currentQ.id]: val,
            }))
          }
          onSubmitAnswer={handleSubmitLatihanAnswer}
          onContinueAfterFeedback={handleContinueAfterFeedback}
          onPenaltyPoints={handleMiniGamePenalty}
          onActivateInventorySlot={handleActivateInventorySlot}
        />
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
        <QuizFinishedView
          quiz={quiz}
          isLatihan={isLatihan}
          isClassExamMode={isClassExamMode}
          classGradePublished={classGradePublished}
          disqualifiedByFullscreen={disqualifiedByFullscreen}
          disqualificationReason={disqualificationReason}
          earnedPoints={earnedPoints}
          finalGrade={finalGrade}
          fullCorrectCount={fullCorrectCount}
          partialCount={partialCount}
          wrongCount={wrongCount}
          onPlayAgain={handleStartQuiz}
          onBack={() =>
            router.push(isClassExamMode ? `/Class/${classId}` : '/Dashboard')
          }
        />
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