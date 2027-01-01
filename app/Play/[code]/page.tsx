'use client';

import React, {
  Suspense,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  Loader2,
  Lock,
} from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardBackground from '@/app/Dashboard/components/Background';
import FloatingBackgroundIcons from '@/app/components/FloatingBackgroundIcons';
import type {
  ClassContentItem,
  QuizLatihanLeaderboard,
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
import {
  playCorrectSound,
  playWrongSound,
  preloadQuizSounds,
  stopAllQuizSounds,
} from '@/app/lib/quiz-sounds';
import { ShopItem } from '@/app/Shop/catalog';
import LatihanArenaView, {
  AnswerFeedbackState,
  AudiencePollData,
} from './components/LatihanArenaView';
import QuizFinishedView from './components/QuizFinishedView';
import { useOwlBot } from '@/app/components/OwlBotContext';

function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function matchesKeywordWithTypoTolerance(
  answer: string,
  keyword: string
): boolean {
  const normAns = answer.toLowerCase().trim();
  const normKw = keyword.toLowerCase().trim();
  if (!normKw) return false;
  if (normAns.includes(normKw)) return true;

  const maxDist = normKw.length <= 3 ? 1 : 2;
  const kwWords = normKw.split(/\s+/).filter(Boolean);
  const ansWords = normAns.split(/[\s,.;:!?()]+/).filter(Boolean);
  const winSize = kwWords.length;

  if (winSize === 1) {
    return ansWords.some(
      (word) =>
        Math.abs(word.length - normKw.length) <= maxDist &&
        levenshteinDistance(word, normKw) <= maxDist
    );
  }

  for (let i = 0; i <= ansWords.length - winSize; i++) {
    const phrase = ansWords.slice(i, i + winSize).join(' ');
    if (
      Math.abs(phrase.length - normKw.length) <= maxDist &&
      levenshteinDistance(phrase, normKw) <= maxDist
    ) {
      return true;
    }
  }

  return (
    Math.abs(normAns.length - normKw.length) <= maxDist &&
    levenshteinDistance(normAns, normKw) <= maxDist
  );
}

function buildAudiencePollPercentages(
  correctIdx: number,
  excludedIndices: Set<number>
): number[] {
  const pcts = [0, 0, 0, 0];
  const remainingWrong = [0, 1, 2, 3].filter(
    (i) => i !== correctIdx && !excludedIndices.has(i)
  );
  if (remainingWrong.length === 0) {
    pcts[correctIdx] = 100;
    return pcts;
  }

  const correctPct = 56 + Math.floor(Math.random() * 17); // 56% - 72%
  pcts[correctIdx] = correctPct;
  let leftover = 100 - correctPct;

  remainingWrong.forEach((optIdx, pos) => {
    if (pos === remainingWrong.length - 1) {
      pcts[optIdx] = Math.max(0, leftover);
    } else {
      const share = Math.max(
        2,
        Math.floor(Math.random() * Math.max(3, leftover - (remainingWrong.length - pos - 1) * 2))
      );
      pcts[optIdx] = share;
      leftover -= share;
    }
  });

  return pcts;
}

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
    <div className="relative min-h-screen bg-canvas text-text-primary flex flex-col items-center justify-center gap-3">
      <DashboardBackground />
      <FloatingBackgroundIcons />
      <Loader2 className="relative z-10 w-8 h-8 text-accent animate-spin" />
      <p className="relative z-10 text-sm text-text-secondary font-medium">
        Menyiapkan arena Quiz...
      </p>
    </div>
  );
}

function PlayQuizByCodeContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    setUlanganPlaying,
    setLatihanPlaying,
    clearBubble,
    updateBubbleSubBadge,
    notifyQuizStart,
    notifyAnswerResult,
    notifySavedAttempt,
    notifyTimeout,
    notifyPenalty,
    notifyQuizFinished,
  } = useOwlBot();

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
  const hasFinishedSessionRef = useRef<boolean>(false);
  const quizStartTimeRef = useRef<number>(0);
  const questionShownAtRef = useRef<number>(0);
  const totalPenaltyLostRef = useRef<number>(0);
  const slideTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [shopInventory, setShopInventory] = useState<Record<string, number>>(
    {}
  );
  const [usingShopItemId, setUsingShopItemId] = useState<string | null>(null);

  // State khusus Power-Up Shop (termasuk item Langka)
  const [audiencePollByQuestion, setAudiencePollByQuestion] = useState<
    Record<string, AudiencePollData>
  >({});
  const [typoAutoFixActive, setTypoAutoFixActive] = useState<boolean>(false);
  const [slowMoQuestionsLeft, setSlowMoQuestionsLeft] = useState<number>(0);
  const [doubleCoinsSecLeft, setDoubleCoinsSecLeft] = useState<number>(0);
  const [nextQuestionDoublePoints, setNextQuestionDoublePoints] =
    useState<boolean>(false);
  const [finalScoreBonus10, setFinalScoreBonus10] = useState<boolean>(false);
  const [overdriveQuestionsLeft, setOverdriveQuestionsLeft] =
    useState<number>(0);
  const [speedRushQuestionsLeft, setSpeedRushQuestionsLeft] =
    useState<number>(0);
  const [pointShieldCharges, setPointShieldCharges] = useState<number>(0);
  const [antiPenaltyCharges, setAntiPenaltyCharges] = useState<number>(0);
  const [extraHearts, setExtraHearts] = useState<number>(0);
  const [antiDisruptShieldActive, setAntiDisruptShieldActive] =
    useState<boolean>(false);
  const [coinsEarned, setCoinsEarned] = useState<number>(0);
  const [baseCoinsEarned, setBaseCoinsEarned] = useState<number>(0);
  const [pointBonusCoins, setPointBonusCoins] = useState<number>(0);
  const [pointBonusApplied, setPointBonusApplied] = useState<boolean>(false);
  const [doubleCoinsApplied, setDoubleCoinsApplied] = useState<boolean>(false);
  const [leaderboardData, setLeaderboardData] =
    useState<QuizLatihanLeaderboard | null>(null);
  const [leaderboardAttemptNumber, setLeaderboardAttemptNumber] = useState<
    number | null
  >(null);
  const [enteredLeaderboard, setEnteredLeaderboard] = useState<boolean>(false);
  const [leaderboardLoading, setLeaderboardLoading] = useState<boolean>(false);
  const [refreshingLeaderboard, setRefreshingLeaderboard] =
    useState<boolean>(false);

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

  const activeQuestions = useMemo(
    () => (sessionQuestions.length > 0 ? sessionQuestions : quiz?.questions || []),
    [sessionQuestions, quiz]
  );

  const getQuestionDurationSeconds = useCallback(
    (idx: number): number => {
      if (!quiz) return 30;
      const qSec = Number(activeQuestions[idx]?.timeLimitSeconds);
      if (Number.isFinite(qSec) && qSec >= 5) return qSec;
      const defaultSec = Number(quiz.latihanSettings?.defaultQuestionSeconds);
      if (Number.isFinite(defaultSec) && defaultSec >= 5) return defaultSec;
      return 30;
    },
    [quiz, activeQuestions]
  );

  useEffect(() => {
    const ulanganActive = Boolean(
      quiz && quiz.mode === 'Ulangan' && stage === 'playing'
    );
    const latihanActive = Boolean(
      quiz && quiz.mode === 'Latihan' && stage === 'playing'
    );
    setUlanganPlaying(ulanganActive);
    setLatihanPlaying(latihanActive);
    return () => {
      setUlanganPlaying(false);
      setLatihanPlaying(false);
    };
  }, [quiz, stage, setUlanganPlaying, setLatihanPlaying]);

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
        if (!active) return;
        if (!me) {
          apiClient.clearToken();
          router.replace('/Login');
          return;
        }
        setCurrentUserInfo(me);

        // Sinkronisasi inventaris Power-Up yang dibeli di halaman Shop
        const shopData = await apiClient.getShopData().catch(() => null);
        if (active && shopData?.shopInventory) {
          setShopInventory(shopData.shopInventory);
        }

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
  }, [isClassExamMode, classId, contentId, router]);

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
      const q = activeQuestions[qIdx];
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
        typoAutoFixActive
          ? matchesKeywordWithTypoTolerance(ans, kw)
          : ans.includes(kw.toLowerCase())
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
    [quiz, activeQuestions, pgAnswers, essayAnswers, typoAutoFixActive]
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
      if (hasFinishedSessionRef.current) return;
      hasFinishedSessionRef.current = true;

      if (slideTimeoutRef.current) {
        clearTimeout(slideTimeoutRef.current);
        slideTimeoutRef.current = null;
      }

      setShowSubmitConfirmModal(false);
      setFullscreenWarningSeconds(null);
      if (forceZero) {
        setDisqualifiedByFullscreen(true);
      }
      setStage('finished');

      if (typeof document !== 'undefined' && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }

      if (quiz && currentUserInfo) {
        const durationSeconds =
          quizStartTimeRef.current > 0
            ? Math.max(
                1,
                Math.round((Date.now() - quizStartTimeRef.current) / 1000)
              )
            : 1;
        const totalQ = Math.max(1, activeQuestions.length);
        const scoreSum = forceZero
          ? 0
          : activeQuestions.reduce(
              (acc, _, idx) => acc + getQuestionScoreRatio(idx),
              0
            );
        const correctTotal = Math.round(scoreSum);
        const rawGradeScore = forceZero
          ? 0
          : Math.round((scoreSum / totalQ) * 100);
        const bonusApplies =
          quiz.mode === 'Latihan' && finalScoreBonus10 && !forceZero;
        const gradeScore = bonusApplies
          ? Math.min(100, Math.round(rawGradeScore * 1.1))
          : rawGradeScore;
        const finalPoints = forceZero
          ? 0
          : Math.max(
              0,
              Math.round(bonusApplies ? earnedPoints * 1.1 : earnedPoints)
            );

        if (forceZero) {
          playWrongSound();
        } else if (quiz.mode === 'Ulangan') {
          playCorrectSound();
        }

        if (
          isClassExamMode &&
          currentUserInfo.role !== 'Teacher' &&
          !hasSubmittedClassRef.current
        ) {
          hasSubmittedClassRef.current = true;
          try {
            await apiClient.submitQuizUlangan(classId, contentId, {
              quizCode: quiz.gameCode,
              quizTitle: quiz.title,
              grade: gradeScore,
              correctCount: correctTotal,
              totalQuestions: activeQuestions.length,
              essayAnswers,
            });
          } catch (err) {
            console.error('Gagal mengirim nilai ulangan ke kelas:', err);
          }
        }

        if (quiz.mode === 'Latihan') {
          setLeaderboardLoading(true);
          const fullCorrectTotal = forceZero
            ? 0
            : activeQuestions.filter(
                (_, idx) => getQuestionScoreRatio(idx) === 1
              ).length;
          const partialTotal = forceZero
            ? 0
            : activeQuestions.filter((_, idx) => {
                const r = getQuestionScoreRatio(idx);
                return r > 0 && r < 1;
              }).length;
          const wrongTotal = Math.max(
            0,
            activeQuestions.length - fullCorrectTotal - partialTotal
          );

          notifyQuizFinished({
            quizTitle: quiz.title,
            finalGrade: gradeScore,
            earnedPoints: finalPoints,
            fullCorrectCount: fullCorrectTotal,
            partialCount: partialTotal,
            wrongCount: wrongTotal,
            totalQuestions: activeQuestions.length,
          });
        }

        try {
          const progressRes = await apiClient.recordProgress({
            quizId: quiz.id,
            gameCode: quiz.gameCode,
            quizTitle: quiz.title,
            subject: quiz.subject,
            quizSchoolLevel: quiz.schoolLevel,
            mode: quiz.mode,
            correctCount: forceZero
              ? 0
              : Math.round(Math.max(correctCount, correctTotal)),
            totalQuestions: activeQuestions.length,
            score: Math.round(gradeScore),
            earnedPoints: finalPoints,
            durationSeconds,
            classId: isClassExamMode ? classId : undefined,
            contentId: isClassExamMode ? contentId : undefined,
          });
          if (typeof progressRes?.coinsEarned === 'number') {
            setCoinsEarned(progressRes.coinsEarned);
            setBaseCoinsEarned(Number(progressRes.baseCoins) || 0);
            setPointBonusCoins(Number(progressRes.pointBonusCoins) || 0);
            setPointBonusApplied(Boolean(progressRes.pointBonusApplied));
            setDoubleCoinsApplied(Boolean(progressRes.doubleCoinsApplied));
            if (quiz.mode === 'Latihan' && progressRes.coinsEarned > 0) {
              updateBubbleSubBadge(
                `🪙 +${progressRes.coinsEarned.toLocaleString('id-ID')} Koin • ${correctTotal}/${activeQuestions.length} Benar`
              );
            }
          }
          if (typeof progressRes?.attemptNumber === 'number') {
            setLeaderboardAttemptNumber(progressRes.attemptNumber);
          }
          setEnteredLeaderboard(Boolean(progressRes?.enteredLeaderboard));
          if (progressRes?.leaderboard) {
            setLeaderboardData(progressRes.leaderboard);
          }
        } catch (err) {
          console.error('Gagal menyimpan progress quiz:', err);
        } finally {
          setLeaderboardLoading(false);
        }
      }
    },
    [
      isClassExamMode,
      quiz,
      activeQuestions,
      currentUserInfo,
      classId,
      contentId,
      correctCount,
      earnedPoints,
      finalScoreBonus10,
      essayAnswers,
      getQuestionScoreRatio,
      notifyQuizFinished,
      updateBubbleSubBadge,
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
      if (antiDisruptShieldActive) {
        showToast(
          '👑 Kebal Penalti Sesi aktif! Penalti mini-game ditangkis.'
        );
        return;
      }
      if (antiPenaltyCharges > 0) {
        setAntiPenaltyCharges((prev) => Math.max(0, prev - 1));
        showToast('🧪 Penawar Racun menetralkan penalti mini-game!');
        return;
      }
      if (pointShieldCharges > 0) {
        setPointShieldCharges((prev) => Math.max(0, prev - 1));
        showToast('🛡️ Perisai Poin melindungi skormu dari penalti!');
        return;
      }
      totalPenaltyLostRef.current += penalty;
      setEarnedPoints((prev) => Math.max(0, prev - penalty));
      playWrongSound();
      showToast(reason, 'danger');
      notifyPenalty({ penalty, reason });
    },
    [
      antiDisruptShieldActive,
      antiPenaltyCharges,
      pointShieldCharges,
      showToast,
      notifyPenalty,
    ]
  );

  useEffect(() => {
    preloadQuizSounds();
    return () => {
      stopAllQuizSounds();
      if (slideTimeoutRef.current) {
        clearTimeout(slideTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (
      stage !== 'playing' ||
      !quiz ||
      answerFeedback ||
      wheelOpen ||
      slideState === 'out'
    ) {
      return;
    }

    const isSlowMo = quiz.mode === 'Latihan' && slowMoQuestionsLeft > 0;
    const tickMs = isSlowMo ? 2000 : 1000;

    const tick = setTimeout(() => {
      if (multiplierSecLeft > 0) {
        if (multiplierSecLeft <= 1) {
          setMultiplierSecLeft(0);
          setPointMultiplier(1);
        } else {
          setMultiplierSecLeft(multiplierSecLeft - 1);
        }
      }

      if (doubleCoinsSecLeft > 0) {
        setDoubleCoinsSecLeft((prev) =>
          Math.max(0, prev - (isSlowMo ? 2 : 1))
        );
      }

      if (freezeSecondsLeft > 0) {
        setFreezeSecondsLeft(freezeSecondsLeft - 1);
        return;
      }

      if (secondsLeft <= 1) {
        if (quiz.mode === 'Latihan' && extraHearts > 0) {
          setExtraHearts((prev) => Math.max(0, prev - 1));
          setSecondsLeft(15);
          setMaxSecondsForBar((prev) => Math.max(prev, 15));
          showToast(
            '❤️ Nyawa Ekstra menyelamatkanmu dari waktu habis! (+15 detik)'
          );
          notifySavedAttempt({ kind: 'timeout_heart' });
          return;
        }

        setSecondsLeft(0);
        if (quiz.mode === 'Latihan') {
          playWrongSound();
        }
        if (
          quiz.mode === 'Latihan' &&
          quiz.latihanSettings?.timeMode === 'per_question'
        ) {
          if (currentIdx + 1 < activeQuestions.length) {
            notifyTimeout({ isLastQuestion: false });
            setSlideState('out');
            if (slideTimeoutRef.current) clearTimeout(slideTimeoutRef.current);
            slideTimeoutRef.current = setTimeout(() => {
              const nextIdx = currentIdx + 1;
              const nextSec = getQuestionDurationSeconds(nextIdx);
              setCurrentIdx(nextIdx);
              setMaxSecondsForBar(nextSec);
              setSecondsLeft(nextSec);
              setSlowMoQuestionsLeft((prev) => Math.max(0, prev - 1));
              questionShownAtRef.current = Date.now();
              setSlideState('in');
            }, 300);
            return;
          }
        }
        void finishQuiz(false);
        return;
      }

      setSecondsLeft(secondsLeft - 1);
    }, tickMs);

    return () => clearTimeout(tick);
  }, [
    stage,
    quiz,
    activeQuestions.length,
    currentIdx,
    secondsLeft,
    freezeSecondsLeft,
    multiplierSecLeft,
    slowMoQuestionsLeft,
    doubleCoinsSecLeft,
    extraHearts,
    answerFeedback,
    wheelOpen,
    slideState,
    finishQuiz,
    getQuestionDurationSeconds,
    showToast,
    notifySavedAttempt,
    notifyTimeout,
  ]);

  const allowedWheelPowerUps = useMemo(
    () =>
      ALL_POWERUPS.filter(
        (p) => !(quiz?.latihanSettings?.bannedPowerUpIds || []).includes(p.id)
      ),
    [quiz?.latihanSettings?.bannedPowerUpIds]
  );

  const handleRefreshLeaderboard = useCallback(async () => {
    if (!quiz || quiz.mode !== 'Latihan' || refreshingLeaderboard) return;
    setRefreshingLeaderboard(true);
    try {
      const fresh = await apiClient.getQuizLatihanLeaderboard(quiz.gameCode);
      if (fresh) {
        setLeaderboardData(fresh);
      }
    } catch {
      // Abaikan jika gagal menyegarkan leaderboard
    } finally {
      setRefreshingLeaderboard(false);
    }
  }, [quiz, refreshingLeaderboard]);

  if (loading || !currentUserInfo) {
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
  const currentQ = activeQuestions[currentIdx];

  const handleStartQuiz = async () => {
    preloadQuizSounds();
    hasFinishedSessionRef.current = false;
    quizStartTimeRef.current = Date.now();
    questionShownAtRef.current = Date.now();
    totalPenaltyLostRef.current = 0;
    if (slideTimeoutRef.current) {
      clearTimeout(slideTimeoutRef.current);
      slideTimeoutRef.current = null;
    }
    const freshQuestions = quiz.questions.map((q) => ({
      ...q,
      options: [...q.options] as [string, string, string, string],
    }));
    setSessionQuestions(freshQuestions);
    setCurrentIdx(0);
    setSlideState('in');
    setPgAnswers({});
    setEssayAnswers({});
    setDoubtfulIds({});
    setAnswerFeedback(null);
    setFreezeSecondsLeft(0);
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
    setAudiencePollByQuestion({});
    setTypoAutoFixActive(false);
    setSlowMoQuestionsLeft(0);
    setDoubleCoinsSecLeft(0);
    setNextQuestionDoublePoints(false);
    setFinalScoreBonus10(false);
    setOverdriveQuestionsLeft(0);
    setSpeedRushQuestionsLeft(0);
    setPointShieldCharges(0);
    setAntiPenaltyCharges(0);
    setExtraHearts(0);
    setAntiDisruptShieldActive(false);
    setCoinsEarned(0);
    setBaseCoinsEarned(0);
    setPointBonusCoins(0);
    setPointBonusApplied(false);
    setDoubleCoinsApplied(false);
    setLeaderboardData(null);
    setLeaderboardAttemptNumber(null);
    setEnteredLeaderboard(false);
    setLeaderboardLoading(false);
    setRefreshingLeaderboard(false);
    setFullscreenWarningSeconds(null);
    setAntiCheatReason('');
    setCheatViolations(0);
    cheatViolationsRef.current = 0;
    lastViolationAtRef.current = 0;
    setDisqualifiedByFullscreen(false);
    setDisqualificationReason('');
    setShowSubmitConfirmModal(false);

    if (isLatihan) {
      void apiClient
        .getShopData()
        .then((shopData) => {
          if (shopData?.shopInventory) {
            setShopInventory(shopData.shopInventory);
          }
        })
        .catch(() => {});
    }

    if (!isLatihan) {
      setUlanganPlaying(true);
      await requestEnterFullscreen();
    }

    if (isLatihan && lobbyMiniGamesEnabled) {
      const disabledIds = quiz.latihanSettings?.disabledMiniGameIds || [];
      const activePool = ALL_MINIGAMES.filter(
        (mg) => !disabledIds.includes(mg.id)
      );
      setResolvedMiniGames(
        buildShuffledMiniGameAssignments(freshQuestions, activePool)
      );
    } else {
      const emptyMap: Record<string, string | null> = {};
      for (const q of freshQuestions) {
        emptyMap[q.id] = null;
      }
      setResolvedMiniGames(emptyMap);
    }

    if (isLatihan) {
      if (quiz.latihanSettings?.timeMode === 'per_question') {
        const qSec = Number(freshQuestions[0]?.timeLimitSeconds);
        const defaultSec = Number(quiz.latihanSettings?.defaultQuestionSeconds);
        const initialSec =
          Number.isFinite(qSec) && qSec >= 5
            ? qSec
            : Number.isFinite(defaultSec) && defaultSec >= 5
            ? defaultSec
            : 30;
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
    if (isLatihan) {
      notifyQuizStart({
        quizTitle: quiz.title,
        subject: quiz.subject,
        totalQuestions: freshQuestions.length,
      });
    }
  };

  const isQuestionAnswered = (q: QuizQuestion): boolean => {
    if (q.type === 'PG') {
      return pgAnswers[q.id] !== undefined;
    }
    return (essayAnswers[q.id] || '').trim().length > 0;
  };

  const slideToQuestionIndex = (targetIdx: number) => {
    if (targetIdx === currentIdx) return;

    if (!isLatihan) {
      const allowSkip = quiz.ulanganSettings?.allowSkipQuestion !== false;
      if (!allowSkip && targetIdx > currentIdx) {
        const hasUnansweredBefore = quiz.questions
          .slice(0, targetIdx)
          .some((q) => !isQuestionAnswered(q));
        if (hasUnansweredBefore) {
          return;
        }
      }
      setAnswerFeedback(null);
      setCurrentIdx(targetIdx);
      return;
    }

    if (slideState === 'out') return;
    clearBubble();
    if (slideTimeoutRef.current) clearTimeout(slideTimeoutRef.current);
    setSlideState('out');

    slideTimeoutRef.current = setTimeout(() => {
      setAnswerFeedback(null);
      setCurrentIdx(targetIdx);
      setSlowMoQuestionsLeft((prev) => Math.max(0, prev - 1));
      questionShownAtRef.current = Date.now();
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
    if (answerFeedback || slideState === 'out' || !currentQ) return;

    const evaluation = getQuestionEvaluation(
      currentIdx,
      selectedOptionIdx,
      overrideEssayText
    );
    const { scoreRatio, matchedKeywords, totalKeywords } = evaluation;
    const isCorrect = scoreRatio > 0;
    const isPartial = scoreRatio > 0 && scoreRatio < 1;

    if (isCorrect) {
      playCorrectSound();
    } else {
      playWrongSound();
    }

    if (!isCorrect && secondChanceActive) {
      setSecondChanceActive(false);
      notifySavedAttempt({ kind: 'second_chance' });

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

    if (!isCorrect && extraHearts > 0) {
      setExtraHearts((prev) => Math.max(0, prev - 1));
      notifySavedAttempt({ kind: 'extra_heart' });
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
          '❤️ Nyawa Ekstra menyelamatkanmu! Pilih jawaban lain tanpa memutus Streak!'
        );
      } else {
        showToast(
          '❤️ Nyawa Ekstra menyelamatkanmu! Perbaiki jawaban esaimu tanpa memutus Streak!'
        );
      }
      return;
    }

    if (currentQ.type === 'Esai' && typoAutoFixActive) {
      setTypoAutoFixActive(false);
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
    const effectiveMultiplier =
      pointMultiplier * (nextQuestionDoublePoints ? 2 : 1);
    const overdriveFactor = overdriveQuestionsLeft > 0 ? 1.5 : 1;
    const answeredUnder5Sec =
      questionShownAtRef.current > 0 &&
      Date.now() - questionShownAtRef.current < 5000;
    const speedRushBonus =
      isCorrect && speedRushQuestionsLeft > 0 && answeredUnder5Sec ? 150 : 0;

    const pointsAdded = isCorrect
      ? Math.round((100 + speedBonus) * scoreRatio * overdriveFactor) *
          effectiveMultiplier +
        speedRushBonus
      : 0;

    if (speedRushBonus > 0) {
      showToast('🏎️ Speed Rush! Menjawab cepat (<5 detik): +150 Poin Ekstra!');
    }
    if (nextQuestionDoublePoints) {
      setNextQuestionDoublePoints(false);
    }
    if (overdriveQuestionsLeft > 0) {
      setOverdriveQuestionsLeft((prev) => Math.max(0, prev - 1));
    }
    if (speedRushQuestionsLeft > 0) {
      setSpeedRushQuestionsLeft((prev) => Math.max(0, prev - 1));
    }

    const newPoints = prevPoints + pointsAdded;
    const newGrade =
      Math.round(
        ((nextCorrect / Math.max(1, activeQuestions.length)) * 100) * 100
      ) / 100;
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

    notifyAnswerResult({
      isCorrect,
      isPartial,
      matchedKeywords,
      totalKeywords,
      pointsAdded,
      newPoints,
      newGrade,
      streak: nextStreak,
      prevStreak: correctStreak,
      answeredFast: answeredUnder5Sec,
      questionNumber: currentIdx + 1,
      totalQuestions: activeQuestions.length,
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

    if (currentIdx + 1 < activeQuestions.length) {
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
      if (currentIdx + 1 < activeQuestions.length) {
        setAnswerFeedback(null);
        const nextIdx = currentIdx + 1;
        setCurrentIdx(nextIdx);
        setSlowMoQuestionsLeft((prev) => Math.max(0, prev - 1));
        questionShownAtRef.current = Date.now();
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
        const alreadyExcluded = new Set<number>([
          currentQ.correctOptionIndex,
          ...(hiddenOptions[currentQ.id] || []),
          ...(secondChanceWrongOptions[currentQ.id] || []),
        ]);
        const wrongIndices = [0, 1, 2, 3].filter(
          (i) => !alreadyExcluded.has(i)
        );
        for (let i = wrongIndices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [wrongIndices[i], wrongIndices[j]] = [
            wrongIndices[j],
            wrongIndices[i],
          ];
        }
        const toHide = wrongIndices.slice(0, 2);
        setHiddenOptions((prev) => ({
          ...prev,
          [currentQ.id]: Array.from(
            new Set([...(prev[currentQ.id] || []), ...toHide])
          ),
        }));
        showToast(
          `✂️ 50:50 aktif! ${toHide.length} pilihan salah dihilangkan.`
        );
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
      if (currentIdx + 1 < activeQuestions.length) {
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

  // Menggunakan seluruh 24 Power-Up yang dibeli di halaman Shop (termasuk item langka)
  const handleUseShopItem = async (item: ShopItem): Promise<boolean> => {
    if (!currentQ || answerFeedback || usingShopItemId || !isLatihan) {
      return false;
    }

    const ownedQty = Number(shopInventory[item.id]) || 0;
    if (ownedQty <= 0) {
      showToast(`Stok "${item.name}" habis.`, 'danger');
      return false;
    }

    const getAvailableWrongPgIndices = (): number[] => {
      const excluded = new Set<number>([
        currentQ.correctOptionIndex,
        ...(hiddenOptions[currentQ.id] || []),
        ...(secondChanceWrongOptions[currentQ.id] || []),
      ]);
      const list = [0, 1, 2, 3].filter((i) => !excluded.has(i));
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    };

    // Validasi awal sebelum mengurangi stok di database
    if (
      (item.id === 'assist_50_50_neon' || item.id === 'assist_eliminate_one') &&
      currentQ.type === 'PG' &&
      getAvailableWrongPgIndices().length === 0
    ) {
      showToast('Semua opsi salah pada soal ini sudah dihilangkan!', 'danger');
      return false;
    }
    if (
      item.id === 'assist_audience_poll' &&
      audiencePollByQuestion[currentQ.id]
    ) {
      showToast('Teropong Mayoritas sudah aktif pada soal ini!', 'danger');
      return false;
    }
    if (item.id === 'assist_typo_autofix' && typoAutoFixActive) {
      showToast('Korektor Typo (Auto-Fix) sudah aktif!', 'danger');
      return false;
    }
    if (item.id === 'boost_double_points_1q' && nextQuestionDoublePoints) {
      showToast('Poin Bonus 2x (1 Soal) sudah aktif untuk soal ini!', 'danger');
      return false;
    }
    if (item.id === 'boost_final_score_10' && finalScoreBonus10) {
      showToast('Pengganda Skor Akhir (+10%) sudah aktif di sesi ini!', 'danger');
      return false;
    }
    if (item.id === 'boost_streak_freeze' && shieldActive) {
      showToast('Penyelamat Streak sudah aktif!', 'danger');
      return false;
    }
    if (item.id === 'def_second_chance' && secondChanceActive) {
      showToast('Kesempatan Kedua sudah aktif!', 'danger');
      return false;
    }
    if (item.id === 'special_minigame_bypass' && !resolvedMiniGames[currentQ.id]) {
      showToast('Soal ini tidak sedang memakai Mini-Game!', 'danger');
      return false;
    }
    if (item.id === 'special_lucky_spin') {
      const wheelPool = ALL_POWERUPS.filter(
        (p) => !(quiz.latihanSettings?.bannedPowerUpIds || []).includes(p.id)
      );
      if (wheelPool.length === 0) {
        showToast('Tidak ada Power-Up tersedia pada roda putar kuis ini!', 'danger');
        return false;
      }
    }

    setUsingShopItemId(item.id);
    try {
      const res = await apiClient.useShopItem(item.id);
      if (res?.shopInventory) {
        setShopInventory(res.shopInventory);
      } else {
        setShopInventory((prev) => {
          const next = { ...prev };
          const rem = (Number(next[item.id]) || 1) - 1;
          if (rem <= 0) delete next[item.id];
          else next[item.id] = rem;
          return next;
        });
      }
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'Gagal menggunakan Power-Up Shop.',
        'danger'
      );
      setUsingShopItemId(null);
      return false;
    } finally {
      setUsingShopItemId(null);
    }

    switch (item.id) {
      // 1. Bantuan Menjawab Soal
      case 'assist_50_50_neon': {
        if (currentQ.type === 'PG') {
          const toHide = getAvailableWrongPgIndices().slice(0, 2);
          setHiddenOptions((prev) => ({
            ...prev,
            [currentQ.id]: Array.from(
              new Set([...(prev[currentQ.id] || []), ...toHide])
            ),
          }));
          showToast(
            `✂️ 50:50 Neon aktif! ${toHide.length} opsi jawaban salah dihilangkan.`
          );
        } else {
          const kw = currentQ.referenceKeywords[0] || '';
          setHintShown((prev) => ({
            ...prev,
            [currentQ.id]: `✂️ 50:50 Neon Esai: Kata kunci (${kw.length} huruf) diawali "${kw.slice(0, Math.ceil(kw.length / 2))}..."`,
          }));
          showToast('✂️ 50:50 Neon Esai: Separuh kata kunci ditampilkan!');
        }
        break;
      }

      case 'assist_hint_reveal': {
        const hint =
          currentQ.type === 'PG'
            ? (() => {
                const ansText =
                  currentQ.options[currentQ.correctOptionIndex] || '';
                const revealLen = Math.max(3, Math.ceil(ansText.length * 0.4));
                return `💡 Petunjuk Cepat: Jawaban benar dimulai dengan "${ansText.slice(0, revealLen)}..." (${ansText.length} karakter)`;
              })()
            : `💡 Petunjuk Cepat (${currentQ.referenceKeywords.length} kata kunci): "${currentQ.referenceKeywords[0] || '-'}"`;
        setHintShown((prev) => ({ ...prev, [currentQ.id]: hint }));
        showToast('💡 Petunjuk Cepat ditampilkan di bawah soal!');
        break;
      }

      case 'assist_eliminate_one': {
        if (currentQ.type === 'PG') {
          const toHide = getAvailableWrongPgIndices().slice(0, 1);
          setHiddenOptions((prev) => ({
            ...prev,
            [currentQ.id]: Array.from(
              new Set([...(prev[currentQ.id] || []), ...toHide])
            ),
          }));
          showToast('🎯 Eliminasi 1 Opsi! 1 jawaban mengecoh dihilangkan.');
        } else {
          const kw = currentQ.referenceKeywords[0] || '';
          setHintShown((prev) => ({
            ...prev,
            [currentQ.id]: `🎯 Petunjuk Ringkas: Kata kunci diawali "${kw.slice(0, 2)}..." (${kw.length} huruf)`,
          }));
          showToast('🎯 Petunjuk awal kata kunci ditampilkan!');
        }
        break;
      }

      case 'assist_instant_key': {
        showToast('🔑 Kunci Jawaban Instan! Menjawab soal secara otomatis...');
        if (currentQ.type === 'PG') {
          handleSubmitLatihanAnswer(currentQ.correctOptionIndex);
        } else {
          const autoAnswer = currentQ.referenceKeywords.join(' ');
          handleSubmitLatihanAnswer(undefined, autoAnswer);
        }
        break;
      }

      case 'assist_audience_poll': {
        if (currentQ.type === 'PG') {
          const excluded = new Set<number>([
            ...(hiddenOptions[currentQ.id] || []),
            ...(secondChanceWrongOptions[currentQ.id] || []),
          ]);
          const pollPcts = buildAudiencePollPercentages(
            currentQ.correctOptionIndex,
            excluded
          );
          setAudiencePollByQuestion((prev) => ({
            ...prev,
            [currentQ.id]: { options: pollPcts },
          }));
          showToast(
            '📊 Teropong Mayoritas aktif! Lihat statistik pilihan pemain di bawah soal.'
          );
        } else {
          const topKw = currentQ.referenceKeywords[0] || 'kata kunci utama';
          setAudiencePollByQuestion((prev) => ({
            ...prev,
            [currentQ.id]: { topKeyword: topKw },
          }));
          showToast(
            '📊 Teropong Mayoritas menampilkan kata kunci paling populer!'
          );
        }
        break;
      }

      case 'assist_typo_autofix': {
        setTypoAutoFixActive(true);
        showToast(
          '✍️ Korektor Typo (Auto-Fix) aktif! Toleransi salah ketik hingga 2 huruf pada soal Esai.'
        );
        break;
      }

      // 2. Manipulasi Waktu & Alur
      case 'time_extra_30s': {
        setSecondsLeft((prev) => prev + 30);
        setMaxSecondsForBar((prev) => prev + 30);
        showToast('⏱️ Ekstra Waktu +30 detik ditambahkan!');
        break;
      }

      case 'time_freeze': {
        setFreezeSecondsLeft((prev) => prev + 15);
        showToast('❄️ Bekukan Waktu! Timer berhenti selama 15 detik penuh.');
        break;
      }

      case 'flow_skip': {
        showToast('⏭️ Lompati Soal! Melewati soal tanpa memutus Streak.');
        if (currentIdx + 1 < activeQuestions.length) {
          slideToQuestionIndex(currentIdx + 1);
        } else {
          void finishQuiz(false);
        }
        break;
      }

      case 'flow_reroll': {
        if (currentIdx + 1 < activeQuestions.length) {
          const remainingCount = activeQuestions.length - 1 - currentIdx;
          const swapIdx =
            currentIdx + 1 + Math.floor(Math.random() * remainingCount);
          const nextQuestions = [...activeQuestions];
          const swappedOut = nextQuestions[currentIdx];
          nextQuestions[currentIdx] = nextQuestions[swapIdx];
          nextQuestions[swapIdx] = swappedOut;
          setSessionQuestions(nextQuestions);
          questionShownAtRef.current = Date.now();
          if (quiz.latihanSettings?.timeMode === 'per_question') {
            const newQSec = Number(nextQuestions[currentIdx]?.timeLimitSeconds);
            const fallbackSec =
              Number(quiz.latihanSettings?.defaultQuestionSeconds) || 30;
            const dur =
              Number.isFinite(newQSec) && newQSec >= 5 ? newQSec : fallbackSec;
            setSecondsLeft(dur);
            setMaxSecondsForBar(dur);
          }
          showToast('🔀 Tukar Soal! Soal diganti dengan soal lain di kuis ini.');
        } else {
          // Soal terakhir: reset timer, hapus blokir pilihan, dan acak ulang mini-game
          const dur = getQuestionDurationSeconds(currentIdx);
          setSecondsLeft(dur);
          setMaxSecondsForBar(dur);
          questionShownAtRef.current = Date.now();
          setHiddenOptions((prev) => ({ ...prev, [currentQ.id]: [] }));
          setSecondChanceWrongOptions((prev) => ({ ...prev, [currentQ.id]: [] }));
          if (lobbyMiniGamesEnabled) {
            const disabledIds = quiz.latihanSettings?.disabledMiniGameIds || [];
            const currentMg = resolvedMiniGames[currentQ.id];
            const candidates = ALL_MINIGAMES.filter(
              (mg) =>
                mg.targetType.toUpperCase() === currentQ.type.toUpperCase() &&
                !disabledIds.includes(mg.id) &&
                mg.id !== currentMg
            );
            if (candidates.length > 0) {
              const nextMg =
                candidates[Math.floor(Math.random() * candidates.length)];
              setResolvedMiniGames((prev) => ({
                ...prev,
                [currentQ.id]: nextMg.id,
              }));
            }
          }
          showToast(
            '🔀 Tukar Tantangan! Timer & mini-game soal terakhir disegarkan ulang!'
          );
        }
        break;
      }

      case 'time_slow_mo': {
        setSlowMoQuestionsLeft((prev) => prev + 2);
        showToast(
          '⏳ Mode Santai (Slow-Mo) aktif! Laju waktu melambat 50% untuk 2 soal.'
        );
        break;
      }

      // 3. Pengganda Skor & Poin
      case 'boost_double_coins': {
        setDoubleCoinsSecLeft(180);
        showToast(
          '🪙 Koin Ganda (2x Coins) aktif selama 3 menit! Selesaikan kuis untuk klaim 2x Koin.'
        );
        break;
      }

      case 'boost_double_points_1q': {
        setNextQuestionDoublePoints(true);
        showToast(
          '⚡ Poin Bonus 2x aktif! Jawaban benar pada soal ini akan mendapat 2x poin.'
        );
        break;
      }

      case 'boost_final_score_10': {
        setFinalScoreBonus10(true);
        showToast(
          '📈 Pengganda Skor Akhir (+10%) aktif! Total poin & nilai akhir akan ditambah +10%.'
        );
        break;
      }

      case 'boost_streak_freeze': {
        setShieldActive(true);
        showToast(
          '🔥 Penyelamat Streak aktif! Combo streak tetap aman jika 1x salah menjawab.'
        );
        break;
      }

      case 'boost_overdrive_streak': {
        setOverdriveQuestionsLeft((prev) => prev + 3);
        setCorrectStreak((prev) => Math.max(prev, 3));
        showToast(
          '🚀 Pemicu Overdrive aktif! Streak menyala maksimal & +50% poin untuk 3 soal!'
        );
        break;
      }

      case 'boost_speed_rush': {
        setSpeedRushQuestionsLeft((prev) => prev + 3);
        questionShownAtRef.current = Date.now();
        showToast(
          '🏎️ Speed Rush aktif (3 soal)! Jawab benar di bawah 5 detik untuk +150 Poin ekstra!'
        );
        break;
      }

      // 4. Pertahanan & Kesempatan Kedua
      case 'def_point_shield': {
        setPointShieldCharges((prev) => prev + 1);
        showToast(
          '🛡️ Perisai Poin aktif! Melindungi skormu dari pengurangan poin penalti.'
        );
        break;
      }

      case 'def_second_chance': {
        setSecondChanceActive(true);
        showToast(
          '🔄 Kesempatan Kedua aktif! Kamu bisa langsung mencoba ulang jika salah menjawab.'
        );
        break;
      }

      case 'def_anti_penalty': {
        const refunded = totalPenaltyLostRef.current;
        totalPenaltyLostRef.current = 0;
        if (refunded > 0) {
          setEarnedPoints((prev) => prev + refunded);
        }
        setSecondsLeft((prev) => prev + 10);
        setMaxSecondsForBar((prev) => prev + 10);
        setAntiPenaltyCharges((prev) => prev + 1);
        showToast(
          refunded > 0
            ? `🧪 Penawar Racun aktif! +${refunded} poin penalti dipulihkan, +10s waktu & 1x kebal penalti!`
            : '🧪 Penawar Racun aktif! +10s waktu dipulihkan & kebal 1x penalti berikutnya!'
        );
        break;
      }

      case 'def_extra_heart': {
        setExtraHearts((prev) => prev + 1);
        showToast(
          '❤️ Nyawa Ekstra (+1)! Otomatis menyelamatkanmu dari salah jawab atau waktu habis.'
        );
        break;
      }

      // 5. Spesial Arena & Mini-Game (Khusus Quiz Latihan)
      case 'special_minigame_bypass': {
        setResolvedMiniGames((prev) => ({
          ...prev,
          [currentQ.id]: null,
        }));
        setSecondsLeft((prev) => prev + 5);
        setMaxSecondsForBar((prev) => prev + 5);
        showToast(
          '🎮 Mode Fokus aktif! Mini-game dilewati ke tampilan 2D bersih (+5 detik).'
        );
        break;
      }

      case 'special_lucky_spin': {
        setWheelReason('✨ Putar Roda Instan (Lucky Wheel dari Tas Shop)!');
        setPendingNextAfterWheel(false);
        setWheelOpen(true);
        showToast('✨ Lucky Wheel aktif! Putar roda Power-Up sekarang juga!');
        break;
      }

      case 'special_mega_combo': {
        setPointMultiplier(3);
        setMultiplierSecLeft(30);
        setAntiDisruptShieldActive(true);
        showToast(
          '👑 Poin Mega 3x aktif selama 30 detik + Kebal Penalti Mini-Game sepanjang sesi!'
        );
        break;
      }

      default: {
        showToast(`✨ Power-Up "${item.name}" berhasil diaktifkan!`);
        break;
      }
    }

    return true;
  };

  const timePercentage = Math.min(
    100,
    Math.max(0, (secondsLeft / Math.max(1, maxSecondsForBar)) * 100)
  );

  const finalCorrectTotal = disqualifiedByFullscreen
    ? 0
    : activeQuestions.reduce(
        (acc, _, idx) => acc + getQuestionScoreRatio(idx),
        0
      );
  const rawFinalGrade = disqualifiedByFullscreen
    ? 0
    : Math.round(
        ((finalCorrectTotal / Math.max(1, activeQuestions.length)) * 100) * 100
      ) / 100;
  const finalScoreBonusApplied =
    isLatihan && finalScoreBonus10 && !disqualifiedByFullscreen;
  const finalGrade = finalScoreBonusApplied
    ? Math.min(100, Math.round(rawFinalGrade * 1.1 * 100) / 100)
    : rawFinalGrade;
  const finalDisplayedPoints = finalScoreBonusApplied
    ? Math.round(earnedPoints * 1.1)
    : earnedPoints;

  const fullCorrectCount = disqualifiedByFullscreen
    ? 0
    : activeQuestions.filter((_, idx) => getQuestionScoreRatio(idx) === 1)
        .length;
  const partialCount = disqualifiedByFullscreen
    ? 0
    : activeQuestions.filter((_, idx) => {
        const ratio = getQuestionScoreRatio(idx);
        return ratio > 0 && ratio < 1;
      }).length;
  const wrongCount = Math.max(
    0,
    activeQuestions.length - fullCorrectCount - partialCount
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
    <div
      className={`relative min-h-screen overflow-x-hidden flex flex-col transition-colors duration-200 ${
        isLatihan
          ? 'bg-canvas text-text-primary'
          : 'bg-[#0c0924] text-white'
      }`}
    >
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

      {isLatihan ? (
        <>
          <DashboardBackground />
          <FloatingBackgroundIcons />
        </>
      ) : (
        <>
          <div
            className="fixed inset-0 pointer-events-none opacity-30"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(99,102,241,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(99,102,241,0.16) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <Background />
        </>
      )}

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
          totalQuestionsCount={activeQuestions.length}
          slideState={slideState}
          secondsLeft={secondsLeft}
          timePercentage={timePercentage}
          freezeSecondsLeft={freezeSecondsLeft}
          slowMoQuestionsLeft={slowMoQuestionsLeft}
          doubleCoinsSecLeft={doubleCoinsSecLeft}
          nextQuestionDoublePoints={nextQuestionDoublePoints}
          finalScoreBonus10={finalScoreBonus10}
          overdriveQuestionsLeft={overdriveQuestionsLeft}
          speedRushQuestionsLeft={speedRushQuestionsLeft}
          typoAutoFixActive={typoAutoFixActive}
          pointShieldCharges={pointShieldCharges}
          antiPenaltyCharges={antiPenaltyCharges}
          extraHearts={extraHearts}
          antiDisruptShieldActive={antiDisruptShieldActive}
          audiencePoll={audiencePollByQuestion[currentQ.id] || null}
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
          shopInventory={shopInventory}
          usingShopItemId={usingShopItemId}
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
          onUseShopItem={handleUseShopItem}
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
          earnedPoints={finalDisplayedPoints}
          finalGrade={finalGrade}
          fullCorrectCount={fullCorrectCount}
          partialCount={partialCount}
          wrongCount={wrongCount}
          finalScoreBonus10Applied={finalScoreBonusApplied}
          coinsEarned={coinsEarned}
          baseCoinsEarned={baseCoinsEarned}
          pointBonusCoins={pointBonusCoins}
          pointBonusApplied={pointBonusApplied}
          doubleCoinsApplied={doubleCoinsApplied}
          leaderboard={leaderboardData}
          leaderboardLoading={leaderboardLoading}
          refreshingLeaderboard={refreshingLeaderboard}
          attemptNumber={leaderboardAttemptNumber}
          enteredLeaderboard={enteredLeaderboard}
          onRefreshLeaderboard={handleRefreshLeaderboard}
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