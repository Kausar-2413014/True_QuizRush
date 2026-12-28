'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coins,
  Eye,
  Lightbulb,
  Loader2,
  Lock,
  Play,
  Send,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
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

const OPTION_STYLES = [
  {
    letter: 'A',
    idle: 'border-cyan-400/40 bg-[#141a38] hover:border-cyan-300 hover:bg-[#192248]',
    active: 'border-cyan-300 bg-cyan-500/20 ring-2 ring-cyan-400/50',
    badge: 'bg-cyan-500/20 border-cyan-400 text-cyan-200',
  },
  {
    letter: 'B',
    idle: 'border-purple-400/40 bg-[#141a38] hover:border-purple-300 hover:bg-[#192248]',
    active: 'border-purple-300 bg-purple-500/20 ring-2 ring-purple-400/50',
    badge: 'bg-purple-500/20 border-purple-400 text-purple-200',
  },
  {
    letter: 'C',
    idle: 'border-amber-400/40 bg-[#141a38] hover:border-amber-300 hover:bg-[#192248]',
    active: 'border-amber-300 bg-amber-500/20 ring-2 ring-amber-400/50',
    badge: 'bg-amber-500/20 border-amber-400 text-amber-200',
  },
  {
    letter: 'D',
    idle: 'border-emerald-400/40 bg-[#141a38] hover:border-emerald-300 hover:bg-[#192248]',
    active: 'border-emerald-300 bg-emerald-500/20 ring-2 ring-emerald-400/50',
    badge: 'bg-emerald-500/20 border-emerald-400 text-emerald-200',
  },
];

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
          : 'Gagal memuat Tantangan Harian.'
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
              : 'Gagal memuat Tantangan Harian.'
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
      (q) => selectedAnswers[q.id] !== undefined
    ).length;

    if (answeredCount < data.questions.length) {
      setSubmitError(
        `Jawab semua ${data.questions.length} soal terlebih dahulu (${answeredCount}/${data.questions.length} terjawab).`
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
          : prev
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
    <section>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Target className="w-5 h-5 text-yellow-400" />
          <span>Tantangan Harian</span>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-extrabold">
            1x Sehari •{' '}
            {data
              ? `${data.totalQuestions} Soal Acak • Maks. +${data.maxRewardCoins} Koin`
              : '10 Soal Acak • Maks. +100 Koin'}
          </span>
        </h2>

        {countdownText && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#151c36] border border-cyan-500/30 text-xs font-bold text-cyan-200 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reset dalam {countdownText}</span>
          </span>
        )}
      </div>

      {loading ? (
        <div className="w-full bg-[#151c36]/80 border border-cyan-500/25 rounded-2xl p-8 flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
          <span className="text-sm text-gray-300 font-medium">
            Menyiapkan Tantangan Harian...
          </span>
        </div>
      ) : errorMsg || !data ? (
        <div className="w-full bg-[#151c36]/75 border border-rose-500/35 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-rose-200 font-semibold">
            {errorMsg || 'Tantangan Harian belum dapat dimuat.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDailyChallenge();
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200 cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      ) : data.completedToday && data.attempt ? (
        /* STATE: SUDAH DISELESAIKAN HARI INI (TERKUNCI 1x SEHARI) */
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-emerald-950/75 via-[#151c36] to-[#1a1538] border-2 border-emerald-400/40 p-6 md:p-7 shadow-[0_0_30px_rgba(16,185,129,0.14)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-black">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Selesai Hari Ini
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-gray-300 text-xs font-bold">
                  <Lock className="w-3.5 h-3.5 text-amber-300" />
                  Terkunci sampai besok (1x Sehari)
                </span>
              </div>

              <h3 className="text-lg md:text-xl font-black text-white">
                Tantangan Harian Jenjang {levelLabel} Sudah Kamu Selesaikan!
              </h3>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-extrabold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Benar: {data.attempt.correctCount} / {data.attempt.totalQuestions}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-300">
                  <XCircle className="w-3.5 h-3.5" />
                  Salah: {data.attempt.wrongCount}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/50 text-amber-200">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  Hadiah Masuk: +{data.attempt.rewardCoins} Koin
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenReview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-extrabold transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4 text-cyan-300" />
                <span>Lihat Pembahasan</span>
              </button>

              <Link
                href="/Shop"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-[#ffb800] to-amber-500 hover:brightness-110 text-[#0b1026] text-xs font-black shadow-[0_0_16px_rgba(255,184,0,0.3)] transition-all"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Beli Power-Up</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* STATE: SIAP DIMAINKAN HARI INI */
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-[#23194f] via-[#151c36] to-[#0e2645] border-2 border-amber-400/45 p-6 md:p-7 shadow-[0_0_32px_rgba(251,191,36,0.14)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-black">
                  <Sparkles className="w-3.5 h-3.5" />
                  TANTANGAN HARI INI • JENJANG {levelLabel.toUpperCase()}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[11px] font-bold">
                  {data.totalQuestions} Soal Acak • Berbeda Tiap Hari
                </span>
              </div>

              <div>
                <h3 className="text-xl md:text-2xl font-black text-white">
                  Jawab {data.totalQuestions} Soal Acak Harian &amp; Raih Hingga{' '}
                  <span className="text-amber-300">+{data.maxRewardCoins} Koin!</span>
                </h3>
                <p className="text-xs sm:text-sm text-gray-300 mt-1 max-w-2xl leading-relaxed">
                  Setiap hari selalu tersedia {data.totalQuestions} soal acak baru yang berbeda dari hari sebelumnya. Benar semua ({data.totalQuestions}/{data.totalQuestions}) dapat{' '}
                  <strong className="text-amber-300">{data.maxRewardCoins} Koin</strong>{' '}
                  penuh untuk membeli Power-Up di Shop. Jika ada yang salah, hadiah
                  otomatis dihitung sesuai jawaban benar (
                  <strong className="text-cyan-300">
                    +{data.rewardPerCorrect} Koin/benar
                  </strong>
                  , salah 0 Koin). Hanya bisa dimainkan{' '}
                  <strong className="text-white">1 kali sehari</strong>!
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenPlay}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-linear-to-r from-[#ffb800] via-amber-400 to-yellow-500 hover:brightness-110 text-[#0b1026] text-sm font-black shadow-[0_0_24px_rgba(255,184,0,0.4)] transition-all active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Mainkan Tantangan Harian</span>
              </button>
              <span className="text-[11px] text-center text-amber-200/80 font-semibold">
                🪙 Koin langsung masuk saldo Shop
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ARENA & PEMBAHASAN TANTANGAN HARIAN */}
      {modalOpen && data && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl bg-[#121633] border-2 border-cyan-400/45 shadow-[0_0_45px_rgba(0,195,255,0.28)] text-white overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-white/10 bg-[#0d1129] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
                  {modalMode === 'play' ? (
                    <Target className="w-5 h-5" />
                  ) : (
                    <Trophy className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-black text-white truncate">
                    {modalMode === 'play'
                      ? `Tantangan Harian • Jenjang ${levelLabel}`
                      : `Hasil Tantangan Harian (${data.dateKey})`}
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    {modalMode === 'play'
                      ? `Soal ${currentIdx + 1} dari ${data.questions.length} • Terjawab ${answeredTotal}/${data.questions.length}`
                      : 'Ringkasan hadiah koin & fakta seru hari ini'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            {modalMode === 'play' && currentQuestion ? (
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
                {/* Progress Bar & Nomor Soal */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/45 text-purple-200 font-extrabold">
                      {currentQuestion.category}
                    </span>
                    <span className="text-amber-300 font-extrabold inline-flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" />
                      +{data.rewardPerCorrect} Koin / soal benar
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
                          className={`h-7 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer border ${
                            isCurr
                              ? 'bg-cyan-400 text-[#071324] border-cyan-200 shadow-[0_0_10px_rgba(34,211,238,0.75)]'
                              : isPicked
                              ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/60'
                              : 'bg-white/10 text-gray-300 border-white/10 hover:bg-white/20'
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
                <div className="rounded-2xl bg-[#0b0f26] border border-indigo-400/35 p-5 sm:p-6">
                  <p className="text-base sm:text-xl font-extrabold text-white leading-relaxed">
                    {currentQuestion.prompt}
                  </p>
                </div>

                {/* Pilihan Jawaban A-D */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt, optIdx) => {
                    const style = OPTION_STYLES[optIdx % 4];
                    const isSelected =
                      selectedAnswers[currentQuestion.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          handleSelectOption(currentQuestion.id, optIdx)
                        }
                        className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                          isSelected ? style.active : style.idle
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg border text-xs font-black flex items-center justify-center shrink-0 ${style.badge}`}
                        >
                          {style.letter}
                        </span>
                        <span className="text-sm font-bold text-white leading-snug">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/45 text-xs font-semibold text-rose-200">
                    {submitError}
                  </div>
                )}

                {/* Footer Navigasi */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-gray-200 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Sebelumnya</span>
                  </button>

                  {currentIdx + 1 < data.questions.length ? (
                    <button
                      type="button"
                      onClick={() =>
                        setCurrentIdx((i) =>
                          Math.min(data.questions.length - 1, i + 1)
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-black cursor-pointer"
                    >
                      <span>Soal Berikutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting || answeredTotal < data.questions.length}
                      onClick={() => void handleSubmitChallenge()}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-linear-to-r from-[#ffb800] to-amber-500 hover:brightness-110 text-[#0b1026] text-xs font-black shadow-[0_0_18px_rgba(255,184,0,0.4)] disabled:opacity-45 cursor-pointer"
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
                <div className="rounded-2xl bg-linear-to-br from-amber-500/15 via-[#0d122e] to-emerald-500/15 border border-amber-400/45 p-5 text-center space-y-3">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/50 text-amber-200 text-xs font-black">
                    <Coins className="w-4 h-4 text-amber-300" />
                    <span>HADIAH TANTANGAN HARIAN</span>
                  </div>

                  <div className="text-4xl font-black text-[#ffcf40] tabular-nums">
                    +{data.attempt.rewardCoins} Koin
                  </div>

                  {resultMessage && (
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {resultMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold pt-1">
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                      Benar: {data.attempt.correctCount} × {data.rewardPerCorrect} = +
                      {data.attempt.rewardCoins} Koin
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200">
                      Salah: {data.attempt.wrongCount} (0 Koin)
                    </span>
                  </div>
                </div>

                {/* Daftar Pembahasan + Fun Fact */}
                {data.attempt.review.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                      Pembahasan &amp; Fakta Seru ({data.attempt.review.length} Soal)
                    </h4>

                    {data.attempt.review.map((rev, idx) => (
                      <div
                        key={rev.questionId || idx}
                        className={`rounded-2xl p-4 border space-y-2 ${
                          rev.isCorrect
                            ? 'bg-emerald-950/35 border-emerald-400/35'
                            : 'bg-rose-950/35 border-rose-400/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-bold text-gray-300">
                            Soal #{idx + 1} • {rev.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                              rev.isCorrect
                                ? 'bg-emerald-500/25 text-emerald-200'
                                : 'bg-rose-500/25 text-rose-200'
                            }`}
                          >
                            {rev.isCorrect
                              ? `✓ Benar (+${data.rewardPerCorrect} Koin)`
                              : '✕ Salah (0 Koin)'}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-white">
                          {rev.prompt}
                        </p>

                        <div className="text-xs space-y-1">
                          {!rev.isCorrect && rev.selectedIndex >= 0 && (
                            <p className="text-rose-300">
                              Jawabanmu:{' '}
                              <strong>
                                {OPTION_STYLES[rev.selectedIndex]?.letter}.{' '}
                                {rev.options[rev.selectedIndex]}
                              </strong>
                            </p>
                          )}
                          <p className="text-emerald-300">
                            Jawaban benar:{' '}
                            <strong>
                              {OPTION_STYLES[rev.correctOptionIndex]?.letter}.{' '}
                              {rev.options[rev.correctOptionIndex]}
                            </strong>
                          </p>
                        </div>

                        {rev.funFact && (
                          <p className="text-[11px] text-cyan-200/90 bg-[#0b0f26]/80 border border-cyan-500/25 rounded-xl px-3 py-2 flex items-start gap-2 leading-relaxed">
                            <Lightbulb className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                            <span>{rev.funFact}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10">
                  <Link
                    href="/Shop"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-linear-to-r from-[#ffb800] to-amber-500 hover:brightness-110 text-[#0b1026] text-xs font-black"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Belanja Power-Up di Shop</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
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
