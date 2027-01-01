'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Lightbulb,
  Loader2,
  Lock,
  Send,
  XCircle,
} from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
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
    idle: 'border-[#C4D2E1] bg-white hover:border-[#557392] hover:bg-[#E1E8F0]/60',
    active: 'border-[#112A46] bg-[#E1E8F0] ring-2 ring-[#557392]/40',
    badge: 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]',
  },
  {
    letter: 'B',
    idle: 'border-[#C4D2E1] bg-white hover:border-[#557392] hover:bg-[#E1E8F0]/60',
    active: 'border-[#112A46] bg-[#E1E8F0] ring-2 ring-[#557392]/40',
    badge: 'bg-[#34506D] border-[#34506D] text-[#F2F6FB]',
  },
  {
    letter: 'C',
    idle: 'border-[#C4D2E1] bg-white hover:border-[#557392] hover:bg-[#E1E8F0]/60',
    active: 'border-[#112A46] bg-[#E1E8F0] ring-2 ring-[#557392]/40',
    badge: 'bg-[#557392] border-[#557392] text-[#F2F6FB]',
  },
  {
    letter: 'D',
    idle: 'border-[#C4D2E1] bg-white hover:border-[#557392] hover:bg-[#E1E8F0]/60',
    active: 'border-[#112A46] bg-[#E1E8F0] ring-2 ring-[#557392]/40',
    badge: 'bg-[#1B3B5A] border-[#1B3B5A] text-[#F2F6FB]',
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
<<<<<<< HEAD
            : 'encourage',
=======
            : 'wrong',
>>>>>>> b21b9b5 (KACAU)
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
        <h2 className="font-heading text-lg sm:text-xl font-bold tracking-tight text-[#F2F6FB] flex items-center gap-2">
          <AppIcon name="fluent-emoji-flat:bullseye" className="w-5 h-5" />
          <span>Tantangan Harian</span>
          <span className="px-2.5 py-0.5 rounded-full bg-[#1B3B5A] border border-[#34506D] text-[#E1E8F0] text-[11px] font-bold font-mono-num">
            1x Sehari •{' '}
            {data
              ? `${data.totalQuestions} Soal Acak • Maks. +${data.maxRewardCoins} Koin`
              : '10 Soal Acak • Maks. +100 Koin'}
          </span>
        </h2>

        {countdownText && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B3B5A] border border-[#34506D] text-xs font-semibold text-[#E1E8F0] font-mono-num">
            <Clock className="w-3.5 h-3.5 text-[#C4D2E1]" />
            <span>Reset dalam {countdownText}</span>
          </span>
        )}
      </div>

      {loading ? (
        <div className="w-full qr-card rounded-2xl p-8 flex items-center justify-center gap-3">
          <Loader2 className="w-5 h-5 text-[#557392] animate-spin" />
          <span className="text-sm text-[#34506D] font-medium">
            Menyiapkan Tantangan Harian...
          </span>
        </div>
      ) : errorMsg || !data ? (
        <div className="w-full qr-card border-rose-300 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-rose-700 font-semibold">
            {errorMsg || 'Tantangan Harian belum dapat dimuat.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadDailyChallenge();
            }}
            className="px-4 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-xs font-bold text-[#F2F6FB] transition-colors cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      ) : data.completedToday && data.attempt ? (
        /* STATE: SUDAH DISELESAIKAN HARI INI (TERKUNCI 1x SEHARI) */
        <div className="relative overflow-hidden rounded-2xl qr-card p-6 md:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
                  <AppIcon name="fluent-color:checkmark-circle-24" className="w-4 h-4" />
                  Selesai Hari Ini
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#34506D] text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5 text-[#112A46]" />
                  Terkunci sampai besok (1x Sehari)
                </span>
              </div>

              <h3 className="font-heading text-lg md:text-xl font-bold tracking-tight text-[#0A1B2E]">
                Tantangan Harian Jenjang {levelLabel} Sudah Kamu Selesaikan!
              </h3>

              <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-mono-num">
                  <AppIcon name="fluent-color:checkmark-circle-24" className="w-4 h-4" />
                  Benar: {data.attempt.correctCount} / {data.attempt.totalQuestions}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-800 font-mono-num">
                  <XCircle className="w-3.5 h-3.5" />
                  Salah: {data.attempt.wrongCount}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-800 font-mono-num">
                  <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                  Hadiah Masuk: +{data.attempt.rewardCoins} Koin
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenReview}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#0A1B2E] text-xs font-bold transition-colors cursor-pointer"
              >
                <Eye className="w-4 h-4 text-[#34506D]" />
                <span>Lihat Pembahasan</span>
              </button>

              <Link
                href="/Shop"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors"
              >
                <AppIcon name="solar:bag-4-bold-duotone" className="w-4 h-4" />
                <span>Beli Power-Up</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* STATE: SIAP DIMAINKAN HARI INI */
        <div className="relative overflow-hidden rounded-2xl qr-card p-6 md:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#112A46] border border-[#112A46] text-[#F2F6FB] text-xs font-bold">
                  <AppIcon name="fluent-emoji-flat:sparkles" className="w-3.5 h-3.5" />
                  TANTANGAN HARI INI • JENJANG {levelLabel.toUpperCase()}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#34506D] text-[11px] font-semibold">
                  {data.totalQuestions} Soal Acak • Berbeda Tiap Hari
                </span>
              </div>

              <div>
                <h3 className="font-heading text-xl md:text-2xl font-bold tracking-tight text-[#0A1B2E]">
                  Jawab {data.totalQuestions} Soal Acak Harian &amp; Raih Hingga{' '}
                  <span className="text-[#34506D]">+{data.maxRewardCoins} Koin!</span>
                </h3>
                <p className="text-xs sm:text-sm text-[#34506D] mt-1 max-w-2xl leading-relaxed">
                  Setiap hari selalu tersedia {data.totalQuestions} soal acak baru yang berbeda dari hari sebelumnya. Benar semua ({data.totalQuestions}/{data.totalQuestions}) dapat{' '}
                  <strong className="text-[#0A1B2E]">{data.maxRewardCoins} Koin</strong>{' '}
                  penuh untuk membeli Power-Up di Shop. Jika ada yang salah, hadiah
                  otomatis dihitung sesuai jawaban benar (
                  <strong className="text-[#112A46]">
                    +{data.rewardPerCorrect} Koin/benar
                  </strong>
                  , salah 0 Koin). Hanya bisa dimainkan{' '}
                  <strong className="text-[#0A1B2E]">1 kali sehari</strong>!
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleOpenPlay}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-sm font-bold transition-colors active:scale-95 cursor-pointer"
              >
                <AppIcon name="solar:play-bold-duotone" className="w-4 h-4" />
                <span>Mainkan Tantangan Harian</span>
              </button>
              <span className="text-[11px] text-[#557392] font-medium inline-flex items-center justify-center gap-1.5">
                <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                <span>Koin langsung masuk saldo Shop</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ARENA & PEMBAHASAN TANTANGAN HARIAN */}
      {modalOpen && data && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#0A1B2E]/75 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E] overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 sm:px-6 py-4 border-b border-[#34506D] bg-[#112A46] text-[#F2F6FB] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#1B3B5A] border border-[#557392] flex items-center justify-center text-[#F2F6FB] shrink-0">
                  {modalMode === 'play' ? (
                    <AppIcon name="fluent-emoji-flat:bullseye" className="w-5 h-5" />
                  ) : (
                    <AppIcon name="fluent-color:trophy-24" className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="font-heading text-sm sm:text-base font-bold text-[#F2F6FB] truncate">
                    {modalMode === 'play'
                      ? `Tantangan Harian • Jenjang ${levelLabel}`
                      : `Hasil Tantangan Harian (${data.dateKey})`}
                  </h3>
                  <p className="text-[11px] text-[#C4D2E1]">
                    {modalMode === 'play'
                      ? `Soal ${currentIdx + 1} dari ${data.questions.length} • Terjawab ${answeredTotal}/${data.questions.length}`
                      : 'Ringkasan hadiah koin & fakta seru hari ini'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full bg-[#1B3B5A] hover:bg-[#34506D] text-[#C4D2E1] hover:text-[#F2F6FB] transition-colors cursor-pointer shrink-0"
              >
                <AppIcon name="solar:close-circle-bold-duotone" className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            {modalMode === 'play' && currentQuestion ? (
              <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
                {/* Progress Bar & Nomor Soal */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2.5 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#112A46] font-bold">
                      {currentQuestion.category}
                    </span>
                    <span className="text-amber-700 font-bold inline-flex items-center gap-1 font-mono-num">
                      <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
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
                          className={`h-7 rounded-lg text-[11px] font-bold font-mono-num transition-colors cursor-pointer border ${
                            isCurr
                              ? 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]'
                              : isPicked
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : 'bg-white text-[#34506D] border-[#C4D2E1] hover:bg-[#E1E8F0]'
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
                <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] p-5 sm:p-6">
                  <p className="text-base sm:text-xl font-bold text-[#0A1B2E] leading-relaxed">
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
                        className={`p-4 rounded-xl border text-left flex items-center gap-3 transition-colors cursor-pointer ${
                          isSelected ? style.active : style.idle
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 ${style.badge}`}
                        >
                          {style.letter}
                        </span>
                        <span className="text-sm font-semibold text-[#0A1B2E] leading-snug">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-800">
                    {submitError}
                  </div>
                )}

                {/* Footer Navigasi */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#C4D2E1]">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-xs font-bold text-[#0A1B2E] disabled:opacity-40 transition-colors cursor-pointer"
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
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>Soal Berikutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={submitting || answeredTotal < data.questions.length}
                      onClick={() => void handleSubmitChallenge()}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs font-bold disabled:opacity-45 transition-colors cursor-pointer"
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
                <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] p-5 text-center space-y-3">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#112A46] text-[#F2F6FB] text-xs font-bold">
                    <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
                    <span>HADIAH TANTANGAN HARIAN</span>
                  </div>

                  <div className="font-mono-num text-4xl font-bold text-[#0A1B2E]">
                    +{data.attempt.rewardCoins} Koin
                  </div>

                  {resultMessage && (
                    <p className="text-xs sm:text-sm font-semibold text-[#34506D]">
                      {resultMessage}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold pt-1 font-mono-num">
                    <span className="px-3 py-1 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800">
                      Benar: {data.attempt.correctCount} × {data.rewardPerCorrect} = +
                      {data.attempt.rewardCoins} Koin
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-rose-50 border border-rose-300 text-rose-800">
                      Salah: {data.attempt.wrongCount} (0 Koin)
                    </span>
                  </div>
                </div>

                {/* Daftar Pembahasan + Fun Fact */}
                {data.attempt.review.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#34506D]">
                      Pembahasan &amp; Fakta Seru ({data.attempt.review.length} Soal)
                    </h4>

                    {data.attempt.review.map((rev, idx) => (
                      <div
                        key={rev.questionId || idx}
                        className={`rounded-xl p-4 border space-y-2 ${
                          rev.isCorrect
                            ? 'bg-emerald-50 border-emerald-300'
                            : 'bg-rose-50 border-rose-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#34506D]">
                            Soal #{idx + 1} • {rev.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                              rev.isCorrect
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {rev.isCorrect
                              ? `Benar (+${data.rewardPerCorrect} Koin)`
                              : 'Salah (0 Koin)'}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-bold text-[#0A1B2E]">
                          {rev.prompt}
                        </p>

                        <div className="text-xs space-y-1">
                          {!rev.isCorrect && rev.selectedIndex >= 0 && (
                            <p className="text-rose-800">
                              Jawabanmu:{' '}
                              <strong>
                                {OPTION_STYLES[rev.selectedIndex]?.letter}.{' '}
                                {rev.options[rev.selectedIndex]}
                              </strong>
                            </p>
                          )}
                          <p className="text-emerald-800">
                            Jawaban benar:{' '}
                            <strong>
                              {OPTION_STYLES[rev.correctOptionIndex]?.letter}.{' '}
                              {rev.options[rev.correctOptionIndex]}
                            </strong>
                          </p>
                        </div>

                        {rev.funFact && (
                          <p className="text-[11px] text-[#112A46] bg-white border border-[#C4D2E1] rounded-xl px-3 py-2 flex items-start gap-2 leading-relaxed">
                            <Lightbulb className="w-3.5 h-3.5 text-[#557392] shrink-0 mt-0.5" />
                            <span>{rev.funFact}</span>
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-[#C4D2E1]">
                  <Link
                    href="/Shop"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors"
                  >
                    <AppIcon name="solar:bag-4-bold-duotone" className="w-4 h-4" />
                    <span>Belanja Power-Up di Shop</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-xs font-bold text-[#0A1B2E] transition-colors cursor-pointer"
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
