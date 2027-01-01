'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Crown,
  EyeOff,
  Home,
  Loader2,
  Lock,
  Medal,
  RefreshCw,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { QuizLatihanLeaderboard } from '@/app/types/api';
import UserAvatar from '@/app/components/UserAvatar';
import { formatSchoolLevel } from '@/app/lib/school-level';
import ThemeToggle from '@/app/components/ThemeToggle';
import AppIcon from '@/app/components/AppIcon';
import { NumberTicker } from '@/app/components/magicui/number-ticker';
import { fireConfettiBurst } from '@/app/components/magicui/confetti';

interface QuizFinishedViewProps {
  quiz: CreatedQuizRecord;
  isLatihan: boolean;
  isClassExamMode: boolean;
  classGradePublished: boolean;
  disqualifiedByFullscreen: boolean;
  disqualificationReason?: string;
  earnedPoints: number;
  finalGrade: number;
  fullCorrectCount: number;
  partialCount: number;
  wrongCount: number;
  finalScoreBonus10Applied?: boolean;
  coinsEarned?: number;
  baseCoinsEarned?: number;
  pointBonusCoins?: number;
  pointBonusApplied?: boolean;
  doubleCoinsApplied?: boolean;
  leaderboard?: QuizLatihanLeaderboard | null;
  leaderboardLoading?: boolean;
  refreshingLeaderboard?: boolean;
  attemptNumber?: number | null;
  enteredLeaderboard?: boolean;
  onRefreshLeaderboard?: () => void;
  onPlayAgain: () => void;
  onBack: () => void;
}

interface RankMeta {
  letter: 'S' | 'A' | 'B' | 'C' | 'D';
  title: string;
  subtitle: string;
  badgeClass: string;
  accentStripClass: string;
  textColor: string;
}

function getRankMeta(grade: number): RankMeta {
  if (grade >= 90) {
    return {
      letter: 'S',
      title: 'RANK S · LEGENDA!',
      subtitle: 'Penguasaan materi luar biasa sempurna!',
      badgeClass:
        'bg-reward border-reward-lip text-[#0F131F]',
      accentStripClass: 'bg-reward',
      textColor: 'text-reward-text',
    };
  }
  if (grade >= 80) {
    return {
      letter: 'A',
      title: 'RANK A · HEBAT!',
      subtitle: 'Hasil sangat memuaskan, pertahankan!',
      badgeClass:
        'bg-success border-success-lip text-[#0F131F]',
      accentStripClass: 'bg-success',
      textColor: 'text-success-text',
    };
  }
  if (grade >= 70) {
    return {
      letter: 'B',
      title: 'RANK B · BAGUS!',
      subtitle: 'Pemahaman sudah baik, sedikit lagi ke A!',
      badgeClass: 'bg-accent border-accent-lip text-white',
      accentStripClass: 'bg-accent',
      textColor: 'text-accent-text',
    };
  }
  if (grade >= 55) {
    return {
      letter: 'C',
      title: 'RANK C · CUKUP',
      subtitle: 'Masih ada ruang untuk berlatih lebih baik.',
      badgeClass: 'bg-coral border-coral-lip text-white',
      accentStripClass: 'bg-coral',
      textColor: 'text-coral-text',
    };
  }
  return {
    letter: 'D',
    title: 'RANK D · PERLU LATIHAN',
    subtitle: 'Jangan menyerah, coba ulangi quiz ini lagi!',
    badgeClass: 'bg-danger border-danger-lip text-white',
    accentStripClass: 'bg-danger',
    textColor: 'text-danger-text',
  };
}

export default function QuizFinishedView({
  quiz,
  isLatihan,
  isClassExamMode,
  classGradePublished,
  disqualifiedByFullscreen,
  disqualificationReason,
  earnedPoints,
  finalGrade,
  fullCorrectCount,
  partialCount,
  wrongCount,
  finalScoreBonus10Applied = false,
  coinsEarned = 0,
  baseCoinsEarned = 0,
  pointBonusCoins = 0,
  pointBonusApplied = false,
  doubleCoinsApplied = false,
  leaderboard = null,
  leaderboardLoading = false,
  refreshingLeaderboard = false,
  attemptNumber = null,
  enteredLeaderboard = false,
  onRefreshLeaderboard,
  onPlayAgain,
  onBack,
}: QuizFinishedViewProps) {
  const [chartAnimated, setChartAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setChartAnimated(true);
    }, 90);
    return () => clearTimeout(timer);
  }, []);

  // Confetti perayaan saat menyelesaikan Quiz Latihan dengan baik
  useEffect(() => {
    if (!isLatihan || disqualifiedByFullscreen) return;
    if (finalGrade >= 55) {
      const t = setTimeout(() => {
        fireConfettiBurst(undefined, {
          origin: { x: 0.5, y: 0.35 },
          particleCount: finalGrade >= 80 ? 75 : 48,
          spread: 75,
        });
      }, 220);
      return () => clearTimeout(t);
    }
  }, [isLatihan, disqualifiedByFullscreen, finalGrade]);

  if (disqualifiedByFullscreen) {
    return (
      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="max-w-lg w-full rounded-3xl bg-[#131033]/95 border border-rose-500/45 p-8 text-center space-y-5 animate-popIn">
          <AlertTriangle className="w-12 h-12 text-rose-400 mx-auto" />
          <h2 className="text-2xl font-black text-rose-300">
            Ujian Dihentikan (Nilai 0)
          </h2>
          <p className="text-sm text-gray-300">
            {disqualificationReason ||
              'Anda keluar dari mode Fullscreen lebih dari 5 detik. Sesuai aturan ujian, nilai Anda tercatat 0.'}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-extrabold cursor-pointer"
          >
            {isClassExamMode ? 'Kembali ke Kelas' : 'Kembali ke Beranda'}
          </button>
        </div>
      </div>
    );
  }

  if (!isLatihan) {
    return (
      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="max-w-lg w-full rounded-3xl bg-[#131033]/95 border border-emerald-400/45 p-8 text-center space-y-5 animate-popIn">
          <Sparkles className="w-11 h-11 text-emerald-400 mx-auto" />
          <h2 className="text-2xl font-black text-white">
            Ujian Telah Dikumpulkan!
          </h2>

          {isClassExamMode ? (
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
                  Jawaban telah direkam otomatis ke Penilaian Pengajar. Nilai
                  akan tampil setelah dipublikasikan oleh Pengajar.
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
                Jawaban telah direkam. Nilai ulangan hanya dapat dilihat oleh
                Pengajar.
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-extrabold cursor-pointer"
          >
            {isClassExamMode ? 'Kembali ke Kelas' : 'Kembali ke Beranda'}
          </button>
        </div>
      </div>
    );
  }

  // KHUSUS QUIZ LATIHAN — VIBRANT TACTILE ARCADE (DARK & LIGHT MODE)
  const rank = getRankMeta(finalGrade);
  const totalQuestions = Math.max(1, quiz.questions.length);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const correctLen = (fullCorrectCount / totalQuestions) * circumference;
  const partialLen = (partialCount / totalQuestions) * circumference;
  const wrongLen = (wrongCount / totalQuestions) * circumference;

  const correctPct = Math.round((fullCorrectCount / totalQuestions) * 100);
  const partialPct = Math.round((partialCount / totalQuestions) * 100);
  const wrongPct = Math.round((wrongCount / totalQuestions) * 100);

  return (
    <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 pb-24">
      <div className="w-full max-w-6xl rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-lg dark:shadow-none overflow-hidden animate-popIn transition-colors duration-200">
        {/* Top Accent Strip sesuai Rank */}
        <div
          aria-hidden="true"
          className={`h-1.5 w-full ${rank.accentStripClass}`}
        />

        <div className="p-5 sm:p-6 lg:p-7 flex flex-col gap-6">
          {/* Header & Rank Badge */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-border-subtle">
            <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row min-w-0">
              <div
                className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 border-b-4 flex items-center justify-center font-heading font-extrabold text-3xl sm:text-4xl tracking-tight shrink-0 transition-all duration-500 shadow-sm ${
                  rank.badgeClass
                } ${chartAnimated ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
              >
                {rank.letter === 'S' && (
                  <Crown className="w-5 h-5 absolute -top-3 -right-2 text-amber-400 drop-shadow-xs animate-bounce" />
                )}
                <span>{rank.letter}</span>
              </div>

              <div className="space-y-0.5 min-w-0">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider ${rank.textColor}`}
                >
                  <AppIcon name="fluent-color:trophy-24" size={16} />
                  <span>{rank.title}</span>
                </span>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-text-primary truncate">
                  {quiz.title}
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary font-medium">
                  {rank.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle text-xs font-bold text-text-secondary">
                <span>Rank:</span>
                <span className="text-danger-text font-extrabold">D</span>
                <span className="text-text-muted">→</span>
                <span className="text-reward-text font-extrabold">S</span>
              </div>
              <ThemeToggle />
            </div>
          </div>

          {/* Konten Utama 2 Kolom */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Kiri (6/12): 3 Kartu Metrik + Diagram Donat Akurasi */}
            <div className="lg:col-span-6 flex flex-col gap-4">
              <div className="grid grid-cols-3 gap-3 tabular-nums">
                {/* Total Point */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50/90 dark:bg-reward-soft border-[1.5px] border-amber-300 dark:border-reward/35 flex flex-col justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-reward-text flex items-center gap-1.5">
                    <AppIcon name="fluent-color:trophy-24" size={16} />
                    <span className="truncate">Point</span>
                  </span>
                  <div className="font-heading text-2xl sm:text-3xl font-bold text-text-primary leading-none">
                    <NumberTicker value={earnedPoints} />
                  </div>
                </div>

                {/* Nilai Akhir */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50/90 dark:bg-success-soft border-[1.5px] border-emerald-300 dark:border-success/35 flex flex-col justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-success-text flex items-center gap-1.5">
                    <AppIcon name="fluent-color:ribbon-star-24" size={16} />
                    <span className="truncate">Nilai</span>
                  </span>
                  <div className="space-y-1">
                    <div className="font-heading text-2xl sm:text-3xl font-bold text-text-primary leading-none">
                      <NumberTicker
                        value={finalGrade}
                        decimalPlaces={Number.isInteger(finalGrade) ? 0 : 1}
                      />
                      <span className="text-xs font-bold text-text-secondary">
                        /100
                      </span>
                    </div>
                    {finalScoreBonus10Applied && (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-emerald-500/20 text-[10px] font-bold text-success-text">
                        <TrendingUp className="w-3 h-3" /> +10%
                      </span>
                    )}
                  </div>
                </div>

                {/* Koin Didapat */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-blue-50/90 dark:bg-accent-soft border-[1.5px] border-blue-300 dark:border-accent/35 flex flex-col justify-between gap-2">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-accent-text flex items-center gap-1.5 min-w-0">
                      <AppIcon name="fluent-color:coin-multiple-24" size={16} />
                      <span className="truncate">Koin</span>
                    </span>
                    {(doubleCoinsApplied || pointBonusApplied) && (
                      <div className="flex items-center gap-1 shrink-0">
                        {doubleCoinsApplied && (
                          <span className="px-1.5 py-0.5 rounded bg-reward text-[#0F131F] text-[9px] font-extrabold">
                            2x
                          </span>
                        )}
                        {pointBonusApplied && (
                          <span className="px-1.5 py-0.5 rounded bg-accent text-white text-[9px] font-extrabold">
                            +10%
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <div className="font-heading text-2xl sm:text-3xl font-bold text-reward-text leading-none">
                      +<NumberTicker value={coinsEarned} />
                    </div>
                    {(doubleCoinsApplied || pointBonusApplied) && (
                      <p className="text-[10px] text-text-secondary truncate">
                        Dasar +
                        {(
                          baseCoinsEarned || Math.round(finalGrade * 10)
                        ).toLocaleString('id-ID')}
                        {pointBonusApplied
                          ? ` · Bonus +${pointBonusCoins.toLocaleString('id-ID')}`
                          : ''}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Diagram Lingkaran Akurasi */}
              <div className="flex-1 p-5 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center">
                  <svg
                    viewBox="0 0 132 132"
                    className="w-full h-full -rotate-90 overflow-visible"
                  >
                    <circle
                      cx="66"
                      cy="66"
                      r={radius}
                      fill="none"
                      className="stroke-slate-200 dark:stroke-white/10"
                      strokeWidth="16"
                    />

                    {fullCorrectCount > 0 && (
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="16"
                        strokeLinecap="butt"
                        strokeDasharray={`${chartAnimated ? correctLen : 0} ${circumference}`}
                        strokeDashoffset={0}
                        style={{
                          transition:
                            'stroke-dasharray 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    )}

                    {partialCount > 0 && (
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="16"
                        strokeLinecap="butt"
                        strokeDasharray={`${chartAnimated ? partialLen : 0} ${circumference}`}
                        strokeDashoffset={-correctLen}
                        style={{
                          transition:
                            'stroke-dasharray 900ms cubic-bezier(0.22, 1, 0.36, 1) 120ms',
                        }}
                      />
                    )}

                    {wrongCount > 0 && (
                      <circle
                        cx="66"
                        cy="66"
                        r={radius}
                        fill="none"
                        stroke="#f43f5e"
                        strokeWidth="16"
                        strokeLinecap="butt"
                        strokeDasharray={`${chartAnimated ? wrongLen : 0} ${circumference}`}
                        strokeDashoffset={-(correctLen + partialLen)}
                        style={{
                          transition:
                            'stroke-dasharray 900ms cubic-bezier(0.22, 1, 0.36, 1) 240ms',
                        }}
                      />
                    )}
                  </svg>

                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                    <span className="text-[10px] font-bold uppercase text-text-secondary">
                      Akurasi
                    </span>
                    <span className="font-heading text-lg sm:text-xl font-bold text-text-primary tabular-nums">
                      {finalGrade}%
                    </span>
                  </div>
                </div>

                <div className="flex-1 w-full space-y-2.5 text-xs sm:text-sm">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">
                    Ringkasan Jawaban ({quiz.questions.length} Soal)
                  </p>

                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30">
                    <span className="inline-flex items-center gap-2 font-bold text-success-text">
                      <AppIcon
                        name="fluent-color:checkmark-circle-24"
                        size={17}
                      />
                      Benar
                    </span>
                    <span className="font-bold text-success-text tabular-nums">
                      {fullCorrectCount} ({correctPct}%)
                    </span>
                  </div>

                  {partialCount > 0 && (
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30">
                      <span className="inline-flex items-center gap-2 font-bold text-reward-text">
                        <span className="w-3.5 h-3.5 rounded-full bg-reward inline-block" />
                        Sebagian
                      </span>
                      <span className="font-bold text-reward-text tabular-nums">
                        {partialCount} ({partialPct}%)
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/30">
                    <span className="inline-flex items-center gap-2 font-bold text-danger-text">
                      <XCircle className="w-4 h-4" />
                      Salah
                    </span>
                    <span className="font-bold text-danger-text tabular-nums">
                      {wrongCount} ({wrongPct}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Kanan (6/12): LEADERBOARD QUIZ LATIHAN */}
            <div className="lg:col-span-6 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle p-5 flex flex-col gap-3.5 min-h-0">
              <div className="shrink-0 flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-border-subtle">
                <div className="space-y-0.5 min-w-0">
                  <h3 className="font-heading text-base sm:text-lg font-bold text-text-primary flex items-center gap-2">
                    <AppIcon name="fluent-color:trophy-24" size={20} />
                    <span className="truncate">Leaderboard</span>
                    {leaderboard && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-accent-soft border border-accent/30 text-[11px] font-bold text-accent-text inline-flex items-center gap-1 shrink-0 tabular-nums">
                        <Users className="w-3 h-3" />
                        {leaderboard.totalParticipants} Akun
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-text-secondary">
                    Berdasarkan submit pertama tiap akun
                  </p>
                </div>

                {onRefreshLeaderboard && leaderboard && (
                  <button
                    type="button"
                    disabled={refreshingLeaderboard}
                    onClick={onRefreshLeaderboard}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface hover:bg-elevated border border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-accent-text ${
                        refreshingLeaderboard ? 'animate-spin' : ''
                      }`}
                    />
                    <span>
                      {refreshingLeaderboard ? 'Memuat...' : 'Segarkan'}
                    </span>
                  </button>
                )}
              </div>

              {leaderboardLoading ? (
                <div className="flex-1 py-8 flex flex-col items-center justify-center gap-2.5 text-text-secondary">
                  <Loader2 className="w-6 h-6 text-accent animate-spin" />
                  <span className="text-xs sm:text-sm font-semibold">
                    Memuat Leaderboard...
                  </span>
                </div>
              ) : !leaderboard ? (
                <div className="flex-1 py-6 flex items-center justify-center text-xs sm:text-sm text-text-secondary">
                  Data Leaderboard belum tersedia.
                </div>
              ) : (
                <>
                  {enteredLeaderboard ? (
                    <div className="shrink-0 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/12 border border-emerald-300 dark:border-emerald-500/35 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-text-primary min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-success-text shrink-0" />
                        <span className="truncate">
                          Masuk di{' '}
                          <strong className="text-success-text">
                            Peringkat #{leaderboard.currentUserRank ?? '-'}
                          </strong>{' '}
                          dari {leaderboard.totalParticipants} akun
                        </span>
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-success text-[#0F131F] text-[10px] font-extrabold shrink-0">
                        SUBMIT #1
                      </span>
                    </div>
                  ) : (
                    <div className="shrink-0 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-300 dark:border-amber-500/35 flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-2 font-semibold text-text-primary min-w-0">
                        <Lock className="w-4 h-4 text-reward-text shrink-0" />
                        <span className="truncate">
                          Percobaan ke-
                          {attemptNumber || leaderboard.userAttemptCount} (hanya
                          submit #1 tercatat)
                        </span>
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-danger-soft border border-danger/35 text-danger-text text-[10px] font-extrabold shrink-0">
                        ULANG
                      </span>
                    </div>
                  )}

                  {leaderboard.entries.length === 0 ? (
                    <div className="flex-1 py-6 flex items-center justify-center text-xs sm:text-sm text-text-secondary">
                      Belum ada akun di Leaderboard kuis ini.
                    </div>
                  ) : (
                    <div className="flex-1 space-y-2 max-h-[340px] overflow-y-auto pr-1">
                      {leaderboard.entries.map((entry) => {
                        const isTop1 = entry.rank === 1;
                        const isTop2 = entry.rank === 2;
                        const isTop3 = entry.rank === 3;

                        return (
                          <div
                            key={entry.username}
                            className={`rounded-xl px-3.5 py-2.5 border-[1.5px] flex items-center justify-between gap-3 transition-all ${
                              entry.isCurrentUser
                                ? 'bg-blue-50/90 dark:bg-accent-soft border-accent'
                                : isTop1
                                  ? 'bg-amber-50/80 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/35'
                                  : 'bg-surface border-slate-300/80 dark:border-border-subtle'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center text-xs font-mono font-bold shrink-0 tabular-nums ${
                                  isTop1
                                    ? 'bg-amber-100 dark:bg-amber-400/25 border-amber-400 text-reward-text'
                                    : isTop2
                                      ? 'bg-slate-200 dark:bg-slate-300/20 border-slate-400 dark:border-slate-300/60 text-slate-700 dark:text-slate-200'
                                      : isTop3
                                        ? 'bg-orange-100 dark:bg-orange-500/20 border-orange-400 text-coral-text'
                                        : 'bg-inset border-slate-300 dark:border-border-subtle text-text-secondary'
                                }`}
                              >
                                {isTop1 ? (
                                  <Crown className="w-4 h-4 text-amber-500" />
                                ) : isTop2 || isTop3 ? (
                                  <Medal className="w-4 h-4" />
                                ) : (
                                  `#${entry.rank}`
                                )}
                              </div>

                              <UserAvatar
                                avatarUrl={entry.avatarUrl}
                                name={entry.name}
                                size="sm"
                              />

                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="text-xs sm:text-sm font-bold text-text-primary truncate">
                                    {entry.name}
                                  </p>
                                  {entry.isCurrentUser && (
                                    <span className="px-1.5 py-0.5 rounded-md bg-accent text-white text-[9px] font-bold shrink-0">
                                      Kamu
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-text-secondary truncate">
                                  @{entry.username} · {entry.role} ·{' '}
                                  {formatSchoolLevel(entry.schoolLevel)}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 text-right tabular-nums">
                              <p className="text-xs sm:text-sm font-bold text-reward-text">
                                {entry.earnedPoints.toLocaleString('id-ID')}{' '}
                                Poin
                              </p>
                              <p className="text-[11px] text-text-secondary inline-flex items-center gap-1.5 justify-end">
                                <span>
                                  {entry.score}% ({entry.correctCount}/
                                  {entry.totalQuestions})
                                </span>
                                {entry.durationSeconds ? (
                                  <span className="inline-flex items-center gap-0.5 text-accent-text font-semibold">
                                    <Clock className="w-2.5 h-2.5" />
                                    {entry.durationSeconds}d
                                  </span>
                                ) : null}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Tombol Aksi Tactile */}
          <div className="shrink-0 flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-200 dark:border-border-subtle">
            <button
              type="button"
              onClick={onPlayAgain}
              className="px-6 py-3 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[2px] text-text-primary text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-accent-text" />
              <span>Main Lagi</span>
            </button>

            <button
              type="button"
              onClick={onBack}
              className="px-7 py-3 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Kembali ke Dashboard</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
