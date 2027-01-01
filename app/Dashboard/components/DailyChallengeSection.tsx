'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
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
  const [data, setData] = useState<DailyChallengeData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [countdownText, setCountdownText] = useState<string>('');

  // Modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'play' | 'result'>('play');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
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
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-text-primary bg-surface border-2 border-border-subtle px-3 py-1 rounded-xl tabular-nums">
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
        <div className="w-full bg-surface border-2 border-border-subtle border-b-4 border-b-border-tactile rounded-2xl p-6 flex items-center justify-center gap-3">
          <Loader2 className="w-4 h-4 text-coral animate-spin" />
          <span className="text-sm text-text-secondary font-medium">
            Menyiapkan Tantangan Harian...
          </span>
        </div>
      ) : errorMsg || !data ? (
        <div className="w-full bg-surface border-2 border-danger/35 border-b-4 border-b-border-tactile rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-danger font-semibold">
            {errorMsg || 'Tantangan Harian belum dapat dimuat.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDailyChallenge();
            }}
            className="px-4 py-2 rounded-xl bg-elevated hover:bg-white/10 border-2 border-border-subtle text-xs font-bold text-text-primary cursor-pointer transition-colors"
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
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-2 border-border-subtle border-b-4 border-b-border-tactile active:translate-y-[2px] text-text-primary text-xs font-bold transition-all cursor-pointer"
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

      {/* MODAL ARENA & PEMBAHASAN TANTANGAN HARIAN */}
      {modalOpen && data && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-surface border-2 border-border-strong border-b-4 border-b-border-tactile shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-text-primary overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-border-subtle bg-inset flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-coral-soft border border-coral/35 flex items-center justify-center shrink-0">
                  {modalMode === 'play' ? (
                    <AppIcon name="fluent-color:flag-24" size={22} />
                  ) : (
                    <AppIcon name="fluent-color:trophy-24" size={22} />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading text-sm sm:text-base font-bold text-text-primary truncate">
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
                aria-label="Tutup modal"
                className="p-2 rounded-xl bg-surface hover:bg-elevated border border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            {modalMode === 'play' && currentQuestion ? (
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
                {/* Progress & Nomor Soal */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-text-secondary">
                      Kategori:{' '}
                      <span className="text-violet-text font-bold">
                        {currentQuestion.category}
                      </span>
                    </span>
                    <span className="text-reward-text font-bold inline-flex items-center gap-1.5 tabular-nums">
                      <AppIcon name="fluent-color:coin-multiple-24" size={16} />
                      +{data.rewardPerCorrect} Koin / benar
                    </span>
                  </div>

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
                          onClick={() => setCurrentIdx(idx)}
                          className={`h-8 rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer border-2 ${
                            isCurr
                              ? 'bg-accent text-white border-accent'
                              : isPicked
                                ? 'bg-success-soft text-success border-success/45'
                                : 'bg-inset text-text-secondary border-border-subtle hover:border-border-strong'
                          }`}
                          title={`Soal ${idx + 1}`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Pertanyaan */}
                <div className="rounded-2xl bg-inset border-2 border-border-subtle p-5">
                  <p className="font-heading text-base sm:text-lg font-bold text-text-primary leading-relaxed">
                    {currentQuestion.prompt}
                  </p>
                </div>

                {/* Pilihan Jawaban A-D */}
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
                        className={`p-4 rounded-xl border-2 border-b-4 text-left flex items-center gap-3 transition-all cursor-pointer active:translate-y-[2px] ${
                          isSelected
                            ? 'bg-accent-soft border-accent border-b-accent-lip text-text-primary'
                            : 'bg-inset border-border-subtle border-b-border-tactile hover:border-border-strong hover:bg-elevated text-text-primary'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg border text-xs font-mono font-bold flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'bg-accent border-accent text-white'
                              : 'bg-surface border-border-subtle text-text-secondary'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-sm font-semibold leading-snug">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-danger-soft border border-danger/35 text-xs font-semibold text-danger">
                    {submitError}
                  </div>
                )}

                {/* Footer Navigasi */}
                <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-elevated hover:bg-white/10 border-2 border-border-subtle text-xs font-bold text-text-primary disabled:opacity-40 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Sebelumnya</span>
                  </button>

                  {currentIdx + 1 < data.questions.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) =>
                          Math.min(data.questions.length - 1, i + 1),
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[3px] text-white text-xs font-bold cursor-pointer transition-all"
                    >
                      <span>Soal Berikutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting || answeredTotal < data.questions.length}
                      onClick={() => void handleSubmitChallenge()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[3px] text-[#0F131F] text-xs font-bold disabled:opacity-45 cursor-pointer transition-all"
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
                <div className="rounded-2xl bg-inset border-2 border-reward/35 p-5 text-center space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-reward">
                    Hadiah Tantangan Harian
                  </p>

                  <div className="font-heading text-4xl font-bold text-reward tabular-nums">
                    +{data.attempt.rewardCoins} Koin
                  </div>

                  {resultMessage && (
                    <p className="text-sm font-semibold text-text-primary">
                      {resultMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-bold pt-1 tabular-nums">
                    <span className="text-success">
                      Benar: {data.attempt.correctCount} × {data.rewardPerCorrect}{' '}
                      = +{data.attempt.rewardCoins} Koin
                    </span>
                    <span className="text-text-muted" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-danger">
                      Salah: {data.attempt.wrongCount} (0 Koin)
                    </span>
                  </div>
                </div>

                {/* Daftar Pembahasan + Fun Fact */}
                {data.attempt.review.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-text-secondary">
                      Pembahasan &amp; Fakta Seru ({data.attempt.review.length} Soal)
                    </h4>

                    {data.attempt.review.map((rev, idx) => (
                      <div
                        key={rev.questionId || idx}
                        className={`rounded-xl p-4 border-2 space-y-2 bg-inset ${
                          rev.isCorrect
                            ? 'border-success/35'
                            : 'border-danger/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 text-xs">
                          <span className="text-text-secondary font-semibold tabular-nums">
                            Soal #{idx + 1} · {rev.category}
                          </span>
                          <span
                            className={`font-bold shrink-0 tabular-nums ${
                              rev.isCorrect ? 'text-success' : 'text-danger'
                            }`}
                          >
                            {rev.isCorrect
                              ? `Benar (+${data.rewardPerCorrect} Koin)`
                              : 'Salah (0 Koin)'}
                          </span>
                        </div>

                        <p className="text-sm font-bold text-text-primary">
                          {rev.prompt}
                        </p>

                        <div className="text-xs space-y-1">
                          {!rev.isCorrect && rev.selectedIndex >= 0 && (
                            <p className="text-danger">
                              Jawabanmu:{' '}
                              <strong>
                                {OPTION_LETTERS[rev.selectedIndex]}.{' '}
                                {rev.options[rev.selectedIndex]}
                              </strong>
                            </p>
                          )}
                          <p className="text-success">
                            Jawaban benar:{' '}
                            <strong>
                              {OPTION_LETTERS[rev.correctOptionIndex]}.{' '}
                              {rev.options[rev.correctOptionIndex]}
                            </strong>
                          </p>
                        </div>

                        {rev.funFact && (
                          <p className="text-xs text-text-secondary bg-surface border border-border-subtle rounded-lg px-3 py-2 flex items-start gap-2 leading-relaxed">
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

                <div className="pt-3 flex flex-wrap items-center justify-end gap-2.5 border-t border-border-subtle">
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
                    className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-white/10 border-2 border-border-subtle text-xs font-bold text-text-primary cursor-pointer transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
