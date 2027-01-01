'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Coins,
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
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { QuizLatihanLeaderboard } from '@/app/types/api';
import UserAvatar from '@/app/components/UserAvatar';
import { formatSchoolLevel } from '@/app/lib/school-level';
import RollingCounter from './RollingCounter';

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
  badgeGradient: string;
  ringColor: string;
  glowStyle: string;
  textColor: string;
}

function getRankMeta(grade: number): RankMeta {
  if (grade >= 90) {
    return {
      letter: 'S',
      title: 'RANK S • LEGENDA!',
      subtitle: 'Penguasaan materi luar biasa sempurna!',
      badgeGradient:
        'bg-linear-to-br from-amber-300 via-yellow-400 to-orange-500 text-[#2b1700]',
      ringColor: 'border-amber-400',
      glowStyle: 'shadow-[0_0_30px_rgba(245,158,11,0.35)]',
      textColor: 'text-amber-700',
    };
  }
  if (grade >= 80) {
    return {
      letter: 'A',
      title: 'RANK A • HEBAT!',
      subtitle: 'Hasil sangat memuaskan, pertahankan!',
      badgeGradient:
        'bg-linear-to-br from-emerald-500 to-teal-600 text-white',
      ringColor: 'border-emerald-400',
      glowStyle: 'shadow-[0_0_24px_rgba(16,185,129,0.28)]',
      textColor: 'text-emerald-700',
    };
  }
  if (grade >= 70) {
    return {
      letter: 'B',
      title: 'RANK B • BAGUS!',
      subtitle: 'Pemahaman sudah baik, sedikit lagi ke A!',
      badgeGradient:
        'bg-linear-to-br from-[#34506D] to-[#112A46] text-[#F2F6FB]',
      ringColor: 'border-[#557392]',
      glowStyle: 'shadow-md',
      textColor: 'text-[#112A46]',
    };
  }
  if (grade >= 55) {
    return {
      letter: 'C',
      title: 'RANK C • CUKUP',
      subtitle: 'Masih ada ruang untuk berlatih lebih baik.',
      badgeGradient:
        'bg-linear-to-br from-amber-500 to-orange-600 text-white',
      ringColor: 'border-amber-400',
      glowStyle: 'shadow-md',
      textColor: 'text-amber-700',
    };
  }
  return {
    letter: 'D',
    title: 'RANK D • PERLU LATIHAN',
    subtitle: 'Jangan menyerah, coba ulangi quiz ini lagi!',
    badgeGradient:
      'bg-linear-to-br from-rose-600 to-rose-800 text-white',
    ringColor: 'border-rose-400',
    glowStyle: 'shadow-md',
    textColor: 'text-rose-700',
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

  if (disqualifiedByFullscreen) {
    return (
      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="qr-card max-w-lg w-full rounded-2xl border-rose-300 p-8 text-center space-y-5 animate-popIn">
          <AlertTriangle className="w-12 h-12 text-rose-600 mx-auto" />
          <h2 className="font-heading text-2xl font-bold text-rose-700">
            Ujian Dihentikan (Nilai 0)
          </h2>
          <p className="text-sm text-[#34506D]">
            {disqualificationReason ||
              'Anda keluar dari mode Fullscreen lebih dari 5 detik. Sesuai aturan ujian, nilai Anda tercatat 0.'}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs font-bold cursor-pointer transition-colors"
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
        <div className="qr-card max-w-lg w-full rounded-2xl p-8 text-center space-y-5 animate-popIn">
          <Sparkles className="w-11 h-11 text-emerald-600 mx-auto" />
          <h2 className="font-heading text-2xl font-bold text-[#0A1B2E]">
            Ujian Telah Dikumpulkan!
          </h2>

          {isClassExamMode ? (
            classGradePublished ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 max-w-xs mx-auto">
                <Award className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                <span className="text-xs text-[#34506D] block">
                  Nilai Ulangan Anda
                </span>
                <span className="font-mono-num text-3xl font-bold text-emerald-700">
                  {finalGrade} / 100
                </span>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center gap-2 text-xs text-[#112A46]">
                <EyeOff className="w-4 h-4 text-[#557392] shrink-0" />
                <span>
                  Jawaban telah direkam otomatis ke Penilaian Pengajar. Nilai
                  akan tampil setelah dipublikasikan oleh Pengajar.
                </span>
              </div>
            )
          ) : quiz.ulanganSettings?.allowStudentViewGradeAfterFinish ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 max-w-xs mx-auto">
              <Award className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
              <span className="text-xs text-[#34506D] block">
                Nilai Ulangan Anda
              </span>
              <span className="font-mono-num text-3xl font-bold text-emerald-700">
                {finalGrade} / 100
              </span>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center gap-2 text-xs text-[#112A46]">
              <EyeOff className="w-4 h-4 text-[#557392] shrink-0" />
              <span>
                Jawaban telah direkam. Nilai ulangan hanya dapat dilihat oleh
                Pengajar.
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs font-bold cursor-pointer transition-colors"
          >
            {isClassExamMode ? 'Kembali ke Kelas' : 'Kembali ke Beranda'}
          </button>
        </div>
      </div>
    );
  }

  // KHUSUS QUIZ LATIHAN: RANK D-S, TOTAL POINT & NILAI ANIMASI, DIAGRAM LINGKARAN
  const rank = getRankMeta(finalGrade);
  const totalQuestions = Math.max(1, quiz.questions.length);

  // Perhitungan SVG Donut Chart (radius = 52 -> circumference ≈ 326.73)
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const correctLen = (fullCorrectCount / totalQuestions) * circumference;
  const partialLen = (partialCount / totalQuestions) * circumference;
  const wrongLen = (wrongCount / totalQuestions) * circumference;

  const correctPct = Math.round((fullCorrectCount / totalQuestions) * 100);
  const partialPct = Math.round((partialCount / totalQuestions) * 100);
  const wrongPct = Math.round((wrongCount / totalQuestions) * 100);

  return (
    <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="qr-card w-full max-w-7xl flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:p-7 gap-5 animate-popIn">
        {/* Header & Rank Badge */}
        <div className="shrink-0 flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#C4D2E1]">
          <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row min-w-0">
            <div
              className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 flex items-center justify-center font-black text-3xl sm:text-4xl tracking-tighter shrink-0 transition-all duration-700 ${
                rank.badgeGradient
              } ${rank.ringColor} ${rank.glowStyle} ${
                chartAnimated ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
              }`}
            >
              {rank.letter === 'S' && (
                <Crown className="w-5 h-5 absolute -top-3 -right-2 text-amber-500 animate-bounce" />
              )}
              <span>{rank.letter}</span>
            </div>

            <div className="space-y-0.5 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest ${rank.textColor}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {rank.title}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#0A1B2E] truncate">
                {quiz.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#34506D]">{rank.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-xs font-bold text-[#34506D] shrink-0">
            <span>Skala Rank:</span>
            <span className="text-rose-700 font-black">D</span>
            <span className="text-[#7A8CA6]">→</span>
            <span className="text-amber-700 font-black">S</span>
          </div>
        </div>

        {/* Konten Utama: Kiri (Ringkasan Hasil Simpel) & Kanan (Leaderboard) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-h-0">
          {/* Kiri (6/12): Statistik Ringkas + Diagram Akurasi */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 sm:p-4 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] flex flex-col justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#34506D] flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="truncate">Total Point</span>
                </span>
                <div className="text-2xl sm:text-3xl font-black text-[#0A1B2E] tabular-nums leading-none">
                  <RollingCounter from={0} to={earnedPoints} duration={1000} />
                </div>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex flex-col justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="truncate">Nilai Akhir</span>
                </span>
                <div className="space-y-1">
                  <div className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums leading-none">
                    <RollingCounter from={0} to={finalGrade} duration={1000} />
                    <span className="text-xs sm:text-sm font-bold text-emerald-600">/100</span>
                  </div>
                  {finalScoreBonus10Applied && (
                    <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-[10px] font-extrabold text-emerald-800">
                      <TrendingUp className="w-3 h-3" /> +10%
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 min-w-0">
                    <Coins className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span className="truncate">Koin</span>
                  </span>
                  {(doubleCoinsApplied || pointBonusApplied) && (
                    <div className="flex items-center gap-1 shrink-0">
                      {doubleCoinsApplied && (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-[#0A1B2E] text-[9px] font-black">
                          2x
                        </span>
                      )}
                      {pointBonusApplied && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#112A46] text-[#F2F6FB] text-[9px] font-black">
                          +10%
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <div className="text-2xl sm:text-3xl font-black text-amber-700 tabular-nums leading-none">
                    +<RollingCounter from={0} to={coinsEarned} duration={1000} />
                  </div>
                  {(doubleCoinsApplied || pointBonusApplied) && (
                    <p className="text-[10px] text-amber-800 truncate">
                      Dasar +{(baseCoinsEarned || Math.round(finalGrade * 10)).toLocaleString('id-ID')}
                      {pointBonusApplied ? ` • Bonus +${pointBonusCoins.toLocaleString('id-ID')}` : ''}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Diagram Lingkaran Benar / Sebagian / Salah */}
            <div className="flex-1 p-5 sm:p-6 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 lg:w-40 lg:h-40 shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 132 132"
                  className="w-full h-full -rotate-90 overflow-visible"
                >
                  {/* Track dasar */}
                  <circle
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke="#C4D2E1"
                    strokeWidth="16"
                  />

                  {/* Segmen Benar Penuh */}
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
                        transition: 'stroke-dasharray 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  )}

                  {/* Segmen Sebagian (Kuning) */}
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

                  {/* Segmen Salah / Kosong */}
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
                  <span className="text-[10px] font-bold uppercase text-[#557392]">
                    Akurasi
                  </span>
                  <span className="text-lg sm:text-xl font-black text-[#0A1B2E] tabular-nums">
                    {finalGrade}%
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-2.5 text-xs sm:text-sm">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#34506D]">
                  Ringkasan Jawaban ({quiz.questions.length} Soal)
                </p>

                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300">
                  <span className="inline-flex items-center gap-2 font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Benar
                  </span>
                  <span className="font-black text-emerald-700 tabular-nums">
                    {fullCorrectCount} ({correctPct}%)
                  </span>
                </div>

                {partialCount > 0 && (
                  <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300">
                    <span className="inline-flex items-center gap-2 font-bold text-amber-800">
                      <span className="w-3.5 h-3.5 rounded-full bg-amber-500 inline-block" />
                      Sebagian
                    </span>
                    <span className="font-black text-amber-700 tabular-nums">
                      {partialCount} ({partialPct}%)
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-300">
                  <span className="inline-flex items-center gap-2 font-bold text-rose-800">
                    <XCircle className="w-4 h-4 text-rose-600" />
                    Salah
                  </span>
                  <span className="font-black text-rose-700 tabular-nums">
                    {wrongCount} ({wrongPct}%)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Kanan (6/12): LEADERBOARD QUIZ LATIHAN */}
          <div className="lg:col-span-6 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] p-5 flex flex-col gap-3.5 min-h-0">
            <div className="shrink-0 flex items-center justify-between gap-2 pb-3 border-b border-[#C4D2E1]">
              <div className="space-y-0.5 min-w-0">
                <h3 className="text-base sm:text-lg font-black text-[#0A1B2E] flex items-center gap-2">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
                  <span className="truncate">Leaderboard</span>
                  {leaderboard && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#112A46] text-[11px] font-extrabold text-[#F2F6FB] inline-flex items-center gap-1 shrink-0">
                      <Users className="w-3 h-3" />
                      {leaderboard.totalParticipants} Akun
                    </span>
                  )}
                </h3>
                <p className="text-xs text-[#34506D]">
                  Berdasarkan submit pertama tiap akun
                </p>
              </div>

              {onRefreshLeaderboard && leaderboard && (
                <button
                  type="button"
                  disabled={refreshingLeaderboard}
                  onClick={onRefreshLeaderboard}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F2F6FB] hover:bg-white border border-[#C4D2E1] hover:border-[#557392] text-xs font-bold text-[#112A46] transition-all cursor-pointer disabled:opacity-50 shrink-0"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      refreshingLeaderboard ? 'animate-spin' : ''
                    }`}
                  />
                  <span>{refreshingLeaderboard ? 'Memuat...' : 'Segarkan'}</span>
                </button>
              )}
            </div>

            {leaderboardLoading ? (
              <div className="flex-1 py-8 flex flex-col items-center justify-center gap-2.5 text-[#112A46]">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-xs sm:text-sm font-semibold">
                  Memuat Leaderboard...
                </span>
              </div>
            ) : !leaderboard ? (
              <div className="flex-1 py-6 flex items-center justify-center text-xs sm:text-sm text-[#34506D]">
                Data Leaderboard belum tersedia.
              </div>
            ) : (
              <>
                {enteredLeaderboard ? (
                  <div className="shrink-0 px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 flex items-center justify-between gap-2 text-xs text-emerald-900">
                    <span className="inline-flex items-center gap-2 font-semibold min-w-0">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="truncate">
                        Masuk di{' '}
                        <strong className="text-emerald-700">
                          Peringkat #{leaderboard.currentUserRank ?? '-'}
                        </strong>{' '}
                        dari {leaderboard.totalParticipants} akun
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-black shrink-0">
                      SUBMIT #1
                    </span>
                  </div>
                ) : (
                  <div className="shrink-0 px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-300 flex items-center justify-between gap-2 text-xs text-amber-900">
                    <span className="inline-flex items-center gap-2 font-semibold min-w-0">
                      <Lock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span className="truncate">
                        Percobaan ke-{attemptNumber || leaderboard.userAttemptCount} (hanya submit #1 tercatat)
                      </span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-300 text-rose-700 text-[10px] font-black shrink-0">
                      ULANG
                    </span>
                  </div>
                )}

                {leaderboard.entries.length === 0 ? (
                  <div className="flex-1 py-6 flex items-center justify-center text-xs sm:text-sm text-[#34506D]">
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
                          className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-3 transition-all ${
                            entry.isCurrentUser
                              ? 'bg-white border-[#112A46] ring-1 ring-[#557392]'
                              : isTop1
                              ? 'bg-amber-50 border-amber-300'
                              : 'bg-[#F2F6FB] border-[#C4D2E1]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-lg border flex items-center justify-center text-xs font-black shrink-0 tabular-nums ${
                                isTop1
                                  ? 'bg-amber-100 border-amber-300 text-amber-700'
                                  : isTop2
                                  ? 'bg-[#E1E8F0] border-[#7A8CA6] text-[#112A46]'
                                  : isTop3
                                  ? 'bg-orange-50 border-orange-300 text-orange-700'
                                  : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]'
                              }`}
                            >
                              {isTop1 ? (
                                <Crown className="w-4 h-4 text-amber-600" />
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
                                <p className="text-xs sm:text-sm font-extrabold text-[#0A1B2E] truncate">
                                  {entry.name}
                                </p>
                                {entry.isCurrentUser && (
                                  <span className="px-2 py-0.5 rounded-full bg-[#112A46] text-[#F2F6FB] text-[9px] font-black shrink-0">
                                    Kamu
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-[#34506D] truncate">
                                @{entry.username} • {entry.role} •{' '}
                                {formatSchoolLevel(entry.schoolLevel)}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="text-xs sm:text-sm font-black text-[#0A1B2E] tabular-nums">
                              {entry.earnedPoints.toLocaleString('id-ID')} Poin
                            </p>
                            <p className="text-[11px] text-[#34506D] tabular-nums inline-flex items-center gap-1.5 justify-end">
                              <span>
                                {entry.score}% ({entry.correctCount}/
                                {entry.totalQuestions})
                              </span>
                              {entry.durationSeconds ? (
                                <span className="inline-flex items-center gap-0.5 text-[#557392]">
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

        {/* Tombol Aksi */}
        <div className="shrink-0 flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onPlayAgain}
            className="px-6 py-2.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#0A1B2E] text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#112A46]" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="px-7 py-2.5 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs sm:text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    </div>
  );
}
