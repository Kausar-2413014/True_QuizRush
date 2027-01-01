'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Lock,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import {
  playCorrectSound,
  playWrongSound,
  preloadQuizSounds,
} from '@/app/lib/quiz-sounds';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { useOwlBot } from '@/app/components/OwlBotContext';
import AppIcon from '@/app/components/AppIcon';
import AnimatedModal from '@/app/components/AnimatedModal';
import { fireConfettiBurst } from '@/app/components/magicui/confetti';

interface DailyQuestionItem {
  id: string;
  category: string;
  prompt: string;
  options: [string, string, string, string];
}

interface DailyReviewItem {
  questionId: string;
  category: string;
  prompt: string;
  options: [string, string, string, string];
  selectedIndex: number;
  correctOptionIndex: number;
  isCorrect: boolean;
  funFact: string;
}

interface DailyAttemptResult {
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  rewardCoins: number;
  completedAt: string;
  review: DailyReviewItem[];
}

interface DailyChallengeData {
  dateKey: string;
  nextResetAt: string;
  schoolLevel: string;
  maxRewardCoins: number;
  totalQuestions: number;
  rewardPerCorrect: number;
  completedToday: boolean;
  currentCoins: number;
  attempt: DailyAttemptResult | null;
  questions: DailyQuestionItem[];
}

interface DailyChallengeSectionProps {
  userSchoolLevel: string;
  onCoinsUpdated?: (newCoins: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hours).padStart(2, '0')}j ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}d`;
}

export default function DailyChallengeSection({
  userSchoolLevel,
  onCoinsUpdated,
}: DailyChallengeSectionProps) {
  const { sayCustom } = useOwlBot();
  const prefersReducedMotion = useReducedMotion();
  const [data, setData] = useState<DailyChallengeData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [countdownText, setCountdownText] = useState<string>('');

  // Modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'play' | 'result'>('play');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [resultMessage, setResultMessage] = useState<string>('');

  const loadDailyChallenge = useCallback(async () => {
    try {
      const res: DailyChallengeData = await apiClient.getDailyChallenge();
      setData(res);
      setErrorMsg(null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Gagal memuat Tantangan Harian.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initDailyChallenge = async () => {
      try {
        const res: DailyChallengeData = await apiClient.getDailyChallenge();
        if (active) {
          setData(res);
          setErrorMsg(null);
        }
      } catch (err: unknown) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Gagal memuat Tantangan Harian.',
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void initDailyChallenge();
    return () => {
      active = false;
    };
  }, []);

  // Live countdown hingga reset hari berikutnya (00:00 WIB)
  useEffect(() => {
    if (!data?.nextResetAt) return;
    const targetMs = new Date(data.nextResetAt).getTime();
    if (Number.isNaN(targetMs)) return;

    const updateTimer = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdownText('00j 00m 00d');
        void loadDailyChallenge();
        return;
      }
      setCountdownText(formatCountdown(diff));
    };

    const initialTimer = setTimeout(updateTimer, 0);
    const interval = setInterval(updateTimer, 1000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [data?.nextResetAt, loadDailyChallenge]);

  const handleOpenPlay = () => {
    if (!data || data.completedToday || data.questions.length === 0) return;
    preloadQuizSounds();
    setCurrentIdx(0);
    setSlideDir(1);
    setSelectedAnswers({});
    setSubmitError(null);
    setResultMessage('');
    setModalMode('play');
    setModalOpen(true);
  };

  const handleOpenReview = () => {
    if (!data?.attempt) return;
    setSubmitError(null);
    setModalMode('result');
    setModalOpen(true);
  };

  const handleJumpQuestion = (nextIdx: number) => {
    if (nextIdx === currentIdx) return;
    setSlideDir(nextIdx > currentIdx ? 1 : -1);
    setCurrentIdx(nextIdx);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIdx,
    }));
  };

  const handleSubmitChallenge = async () => {
    if (!data || submitting) return;
    const answeredCount = data.questions.filter(
      (q) => selectedAnswers[q.id] !== undefined,
    ).length;

    if (answeredCount < data.questions.length) {
      setSubmitError(
        `Jawab semua ${data.questions.length} soal terlebih dahulu (${answeredCount}/${data.questions.length} terjawab).`,
      );
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const payload = data.questions.map((q) => ({
        questionId: q.id,
        selectedIndex: selectedAnswers[q.id],
      }));
      const res = await apiClient.submitDailyChallenge(payload);
      setResultMessage(res.message || '');
      setData((prev) =>
        prev
          ? {
              ...prev,
              completedToday: true,
              currentCoins:
                typeof res.newCoins === 'number'
                  ? res.newCoins
                  : prev.currentCoins,
              attempt: res.attempt,
              questions: [],
            }
          : prev,
      );
      if (typeof res.newCoins === 'number') {
        onCoinsUpdated?.(res.newCoins);
      }
      const correct = Number(res?.attempt?.correctCount) || 0;
      const total = Math.max(1, Number(res?.attempt?.totalQuestions) || 1);
      const rewardCoins = Number(res?.attempt?.rewardCoins) || 0;
      if (correct >= Math.ceil(total / 2)) {
        playCorrectSound();
      } else {
        playWrongSound();
      }
      if (correct > 0) {
        fireConfettiBurst(undefined, {
          origin: { x: 0.5, y: 0.42 },
          particleCount: correct === total ? 70 : 48,
          spread: 72,
        });
      }
      sayCustom({
        mood:
          correct === total
            ? 'celebrate'
            : correct >= Math.ceil(total / 2)
              ? 'correct'
              : 'encourage',
        title:
          correct === total
            ? 'Tantangan Harian Sempurna!'
            : 'Tantangan Harian Selesai!',
        text:
          correct === total
            ? `Hoot-hoot! Kamu menjawab benar semua ${correct}/${total} soal harian!`
            : `Kamu menjawab benar ${correct}/${total} soal Tantangan Harian hari ini!`,
        badge: `+${rewardCoins} Koin`,
        durationMs: 8500,
      });
      setModalMode('result');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Gagal mengirim jawaban Tantangan Harian.';
      setSubmitError(msg);
      if (msg.toLowerCase().includes('1 kali sehari')) {
        await loadDailyChallenge();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const levelLabel = formatSchoolLevel(data?.schoolLevel || userSchoolLevel);
  const answeredTotal = data
    ? data.questions.filter((q) => selectedAnswers[q.id] !== undefined).length
    : 0;
  const totalQuestionsCount = data?.questions.length || 0;
  const progressPct =
    totalQuestionsCount > 0
      ? Math.round((answeredTotal / totalQuestionsCount) * 100)
      : 0;
  const currentQuestion = data?.questions[currentIdx];

  return (
    <section className="space-y-3">
      {/* Header Section */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-coral-soft border border-coral/30 flex items-center justify-center shrink-0">
            <AppIcon name="fluent-color:flag-24" size={20} />
          </div>
          <h2 className="font-heading text-lg font-bold text-text-primary">
            Tantangan Harian
          </h2>
          <p className="text-xs font-medium text-text-secondary tabular-nums">
            1x Sehari ·{' '}
            {data
              ? `${data.totalQuestions} Soal Acak · Maks. +${data.maxRewardCoins} Koin`
              : '10 Soal Acak · Maks. +100 Koin'}
          </p>
        </div>

        {countdownText && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-text-primary bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle px-3 py-1 rounded-xl tabular-nums">
            <AppIcon
              name="solar:clock-circle-bold-duotone"
              size={15}
              className="text-coral-text"
            />
            <span>Reset {countdownText}</span>
          </span>
        )}
      </div>

      {loading ? (
        <div className="w-full bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile rounded-2xl p-6 flex items-center justify-center gap-3">
          <Loader2 className="w-4 h-4 text-coral animate-spin" />
          <span className="text-sm text-text-secondary font-medium">
            Menyiapkan Tantangan Harian...
          </span>
        </div>
      ) : errorMsg || !data ? (
        <div className="w-full bg-surface border-[1.5px] border-danger/40 border-b-4 border-b-slate-300/90 dark:border-b-border-tactile rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-danger-text font-semibold">
            {errorMsg || 'Tantangan Harian belum dapat dimuat.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDailyChallenge();
            }}
            className="px-4 py-2 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary cursor-pointer transition-colors"
          >
            Muat Ulang
          </button>
        </div>
      ) : data.completedToday && data.attempt ? (
        /* STATE: SUDAH DISELESAIKAN HARI INI — Aksen Emerald */
        <div className="rounded-2xl bg-surface border-[1.5px] border-emerald-300 dark:border-success/35 border-b-4 border-b-emerald-400/80 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200">
          <div className="h-1.5 w-full bg-success" />
          <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5 text-success-text font-bold">
                  <AppIcon name="fluent-color:checkmark-circle-24" size={17} />
                  Selesai Hari Ini
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium">
                  <Lock className="w-3.5 h-3.5 text-text-muted" />
                  Terkunci sampai besok (1x Sehari)
                </span>
              </div>

              <h3 className="font-heading text-lg font-bold text-text-primary">
                Tantangan Harian Jenjang {levelLabel} Sudah Selesai
              </h3>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-bold tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-success-text">
                  <AppIcon name="fluent-color:checkmark-circle-24" size={16} />
                  Benar {data.attempt.correctCount}/{data.attempt.totalQuestions}
                </span>
                <span className="inline-flex items-center gap-1.5 text-danger-text">
                  <XCircle className="w-4 h-4" />
                  Salah {data.attempt.wrongCount}
                </span>
                <span className="inline-flex items-center gap-1.5 text-reward-text">
                  <AppIcon name="fluent-color:coin-multiple-24" size={16} />
                  +{data.attempt.rewardCoins} Koin
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenReview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[2px] text-text-primary text-xs font-bold transition-all cursor-pointer"
              >
                <AppIcon
                  name="solar:eye-bold-duotone"
                  size={17}
                  className="text-accent-text"
                />
                <span>Lihat Pembahasan</span>
              </button>

              <Link
                href="/Shop"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs font-bold transition-all"
              >
                <AppIcon name="solar:bag-4-bold-duotone" size={17} />
                <span>Beli Power-Up</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* STATE: SIAP DIMAINKAN HARI INI — Aksen Coral/Oranye + Amber */
        <div className="rounded-2xl bg-surface border-[1.5px] border-orange-300 dark:border-coral/35 border-b-4 border-b-orange-400/80 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200">
          <div className="h-1.5 w-full bg-coral" />
          <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-coral-soft border border-coral/30 text-coral-text text-[11px] font-bold uppercase tracking-wider">
                  <AppIcon name="fluent-color:flag-24" size={15} />
                  Jenjang {levelLabel}
                </span>
                <span className="text-xs font-semibold text-text-secondary tabular-nums">
                  {data.totalQuestions} Soal Acak · Berbeda Tiap Hari
                </span>
              </div>

              <h3 className="font-heading text-lg sm:text-xl font-bold text-text-primary leading-snug">
                Jawab {data.totalQuestions} Soal Acak Harian &amp; Raih Hingga{' '}
                <span className="text-reward-text tabular-nums">
                  +{data.maxRewardCoins} Koin
                </span>
              </h3>

              <p className="text-xs sm:text-sm text-text-secondary max-w-2xl leading-relaxed">
                Benar semua mendapat{' '}
                <span className="text-reward-text font-bold tabular-nums">
                  {data.maxRewardCoins} Koin
                </span>{' '}
                (atau{' '}
                <span className="text-text-primary font-semibold tabular-nums">
                  +{data.rewardPerCorrect} Koin/benar
                </span>
                , salah 0 Koin). Hanya dapat dimainkan 1 kali sehari.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleOpenPlay}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-coral hover:bg-coral-hover border-b-4 border-coral-lip active:border-b-0 active:translate-y-[2px] text-white text-sm font-bold transition-all cursor-pointer"
              >
                <AppIcon name="solar:play-bold-duotone" size={17} />
                <span>Mainkan Tantangan</span>
              </button>
              <span className="inline-flex items-center justify-center gap-1.5 text-[11px] font-medium text-text-secondary">
                <AppIcon name="fluent-color:coin-multiple-24" size={15} />
                <span>Langsung masuk saldo Shop</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ARENA & PEMBAHASAN TANTANGAN HARIAN — ANIMATED MODAL */}
      <AnimatedModal
        isOpen={modalOpen && Boolean(data)}
        onClose={() => setModalOpen(false)}
        size="2xl"
        accent={modalMode === 'play' ? 'coral' : 'amber'}
        disableClose={submitting}
        panelClassName="max-h-[90vh] flex flex-col"
        ariaLabelledBy="daily-challenge-modal-title"
      >
        {data && (
          <>
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-border-subtle bg-inset flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    modalMode === 'play'
                      ? 'bg-coral-soft border-coral/35'
                      : 'bg-reward-soft border-reward/35'
                  }`}
                >
                  {modalMode === 'play' ? (
                    <AppIcon name="fluent-color:flag-24" size={22} />
                  ) : (
                    <AppIcon name="fluent-color:trophy-24" size={22} />
                  )}
                </div>
                <div className="min-w-0">
                  <h3
                    id="daily-challenge-modal-title"
                    className="font-heading text-sm sm:text-base font-bold text-text-primary truncate"
                  >
                    {modalMode === 'play'
                      ? `Tantangan Harian · Jenjang ${levelLabel}`
                      : `Hasil Tantangan Harian (${data.dateKey})`}
                  </h3>
                  <p className="text-xs text-text-secondary tabular-nums">
                    {modalMode === 'play'
                      ? `Soal ${currentIdx + 1} dari ${data.questions.length} · Terjawab ${answeredTotal}/${data.questions.length}`
                      : 'Ringkasan hadiah koin & fakta seru hari ini'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                aria-label="Tutup modal tantangan harian"
                className="p-2 rounded-xl bg-surface hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer disabled:opacity-40 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            {modalMode === 'play' && currentQuestion ? (
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
                {/* Progress Bar & Nomor Soal 1–10 */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-text-secondary">
                      <AppIcon
                        name="solar:target-bold-duotone"
                        size={15}
                        className="text-violet-text"
                      />
                      <span>Kategori:</span>
                      <span className="text-violet-text font-bold">
                        {currentQuestion.category}
                      </span>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-reward-soft border border-amber-300/80 dark:border-reward/30 text-reward-text font-bold inline-flex items-center gap-1.5 tabular-nums">
                      <AppIcon name="fluent-color:coin-multiple-24" size={16} />
                      +{data.rewardPerCorrect} Koin / benar
                    </span>
                  </div>

                  {/* Thin Progress Track */}
                  <div className="h-1.5 w-full rounded-full bg-inset border border-slate-200/90 dark:border-border-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full bg-coral transition-all duration-300 ease-out"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  {/* Grid Nomor 1–10 */}
                  <div
                    className={`grid gap-1.5 ${
                      data.questions.length > 5
                        ? 'grid-cols-5 sm:grid-cols-10'
                        : 'grid-cols-5'
                    }`}
                  >
                    {data.questions.map((q, idx) => {
                      const isCurr = idx === currentIdx;
                      const isPicked = selectedAnswers[q.id] !== undefined;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => handleJumpQuestion(idx)}
                          className={`h-8 rounded-xl text-xs font-bold tabular-nums transition-all duration-150 cursor-pointer border-[1.5px] border-b-[3px] active:translate-y-[1px] ${
                            isCurr
                              ? 'bg-accent text-white border-accent border-b-accent-lip shadow-xs'
                              : isPicked
                                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-success-text border-emerald-400/80 dark:border-emerald-500/45 border-b-emerald-500/80 dark:border-b-emerald-900'
                                : 'bg-inset text-text-secondary border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-slate-400 dark:hover:border-border-strong hover:text-text-primary'
                          }`}
                          title={`Soal ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Question + Options Block */}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={currentQuestion.id}
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, x: slideDir * 16 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, x: -slideDir * 16 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.18,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="space-y-4"
                  >
                    {/* Kotak Pertanyaan */}
                    <div className="rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle p-5 space-y-2">
                      <span className="inline-block px-2 py-0.5 rounded-md bg-coral-soft border border-coral/25 text-coral-text font-mono text-[11px] font-bold tabular-nums">
                        Soal #{currentIdx + 1}
                      </span>
                      <p className="font-heading text-base sm:text-lg font-bold text-text-primary leading-relaxed">
                        {currentQuestion.prompt}
                      </p>
                    </div>

                    {/* Kartu Opsi Jawaban A–D (Tactile) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {currentQuestion.options.map((opt, optIdx) => {
                        const letter = OPTION_LETTERS[optIdx % 4];
                        const isSelected =
                          selectedAnswers[currentQuestion.id] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() =>
                              handleSelectOption(currentQuestion.id, optIdx)
                            }
                            aria-pressed={isSelected}
                            className={`group p-4 rounded-xl border-2 border-b-4 text-left flex items-center justify-between gap-3 transition-all duration-150 ease-out cursor-pointer active:translate-y-[2px] ${
                              isSelected
                                ? 'bg-blue-50 dark:bg-accent-soft border-accent border-b-accent-lip text-text-primary shadow-xs'
                                : 'bg-white dark:bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-accent/60 hover:bg-blue-50/45 dark:hover:bg-elevated text-text-primary'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-8 h-8 rounded-lg border-[1.5px] text-xs font-mono font-bold flex items-center justify-center shrink-0 transition-colors ${
                                  isSelected
                                    ? 'bg-accent border-accent text-white shadow-2xs'
                                    : 'bg-inset dark:bg-surface border-slate-300 dark:border-border-subtle text-text-secondary group-hover:border-accent/50 group-hover:text-accent-text'
                                }`}
                              >
                                {letter}
                              </span>
                              <span className="text-sm font-semibold leading-snug">
                                {opt}
                              </span>
                            </div>

                            {isSelected && (
                              <AppIcon
                                name="fluent-color:checkmark-circle-24"
                                size={18}
                                className="shrink-0"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {submitError && (
                  <div className="p-3 rounded-xl bg-danger-soft border border-danger/35 text-xs font-semibold text-danger-text">
                    {submitError}
                  </div>
                )}

                {/* Footer Navigasi Soal */}
                <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-border-subtle">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() =>
                      handleJumpQuestion(Math.max(0, currentIdx - 1))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[1px] text-xs font-bold text-text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Sebelumnya</span>
                  </button>

                  {currentIdx + 1 < data.questions.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleJumpQuestion(
                          Math.min(data.questions.length - 1, currentIdx + 1),
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs sm:text-sm font-bold cursor-pointer transition-all"
                    >
                      <span>Soal Berikutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        submitting || answeredTotal < data.questions.length
                      }
                      onClick={() => void handleSubmitChallenge()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs sm:text-sm font-bold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-all"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>
                        {submitting
                          ? 'Menghitung Hadiah...'
                          : 'Kumpulkan & Ambil Koin'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ) : data.attempt ? (
              /* MODE HASIL & PEMBAHASAN FAKTA SERU */
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
                <div className="rounded-2xl bg-amber-50/90 dark:bg-amber-500/10 border-[1.5px] border-amber-300 dark:border-amber-500/35 p-5 text-center space-y-2.5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-100/90 dark:bg-amber-500/20 border border-amber-300/80 dark:border-amber-400/35 mx-auto flex items-center justify-center">
                    <AppIcon name="fluent-color:trophy-24" size={28} />
                  </div>

                  <p className="text-xs font-bold uppercase tracking-wider text-reward-text">
                    Hadiah Tantangan Harian
                  </p>

                  <div className="inline-flex items-center justify-center gap-2 font-heading text-3xl sm:text-4xl font-bold text-reward-text tabular-nums">
                    <AppIcon name="fluent-color:coin-multiple-24" size={30} />
                    <span>+{data.attempt.rewardCoins} Koin</span>
                  </div>

                  {resultMessage && (
                    <p className="text-sm font-semibold text-text-primary">
                      {resultMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold pt-1 tabular-nums">
                    <span className="inline-flex items-center gap-1 text-success-text">
                      <AppIcon
                        name="fluent-color:checkmark-circle-24"
                        size={15}
                      />
                      Benar: {data.attempt.correctCount} ×{' '}
                      {data.rewardPerCorrect} = +{data.attempt.rewardCoins} Koin
                    </span>
                    <span className="text-text-muted" aria-hidden="true">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-danger-text">
                      <XCircle className="w-3.5 h-3.5" />
                      Salah: {data.attempt.wrongCount} (0 Koin)
                    </span>
                  </div>
                </div>

                {/* Daftar Pembahasan + Fun Fact */}
                {data.attempt.review.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Pembahasan &amp; Fakta Seru ({data.attempt.review.length}{' '}
                      Soal)
                    </h4>

                    {data.attempt.review.map((rev, idx) => (
                      <div
                        key={rev.questionId || idx}
                        className={`rounded-xl p-4 border-[1.5px] space-y-2 bg-inset ${
                          rev.isCorrect
                            ? 'border-emerald-300 dark:border-success/35'
                            : 'border-rose-300 dark:border-danger/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 text-xs">
                          <span className="text-text-secondary font-semibold tabular-nums">
                            Soal #{idx + 1} · {rev.category}
                          </span>
                          <span
                            className={`font-bold shrink-0 tabular-nums ${
                              rev.isCorrect
                                ? 'text-success-text'
                                : 'text-danger-text'
                            }`}
                          >
                            {rev.isCorrect
                              ? `Benar (+${data.rewardPerCorrect} Koin)`
                              : 'Salah (0 Koin)'}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-text-primary leading-snug">
                          {rev.prompt}
                        </p>

                        <div className="text-xs space-y-1">
                          {!rev.isCorrect && rev.selectedIndex >= 0 && (
                            <p className="text-danger-text">
                              Jawabanmu:{' '}
                              <strong>
                                {OPTION_LETTERS[rev.selectedIndex]}.{' '}
                                {rev.options[rev.selectedIndex]}
                              </strong>
                            </p>
                          )}
                          <p className="text-success-text">
                            Jawaban benar:{' '}
                            <strong>
                              {OPTION_LETTERS[rev.correctOptionIndex]}.{' '}
                              {rev.options[rev.correctOptionIndex]}
                            </strong>
                          </p>
                        </div>

                        {rev.funFact && (
                          <p className="text-xs text-text-secondary bg-surface border border-slate-200 dark:border-border-subtle rounded-lg px-3 py-2 flex items-start gap-2 leading-relaxed">
                            <AppIcon
                              name="fluent-color:lightbulb-filament-24"
                              size={17}
                              className="mt-0.5"
                            />
                            <span>{rev.funFact}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 dark:border-border-subtle">
                  <Link
                    href="/Shop"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs font-bold transition-all"
                  >
                    <AppIcon name="solar:bag-4-bold-duotone" size={17} />
                    <span>Belanja Power-Up di Shop</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[1px] text-xs font-bold text-text-primary cursor-pointer transition-all"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </AnimatedModal>
    </section>
  );
}
