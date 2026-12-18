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
      ringColor: 'border-amber-300/80',
      glowStyle: 'shadow-[0_0_45px_rgba(251,191,36,0.55)]',
      textColor: 'text-amber-300',
    };
  }
  if (grade >= 80) {
    return {
      letter: 'A',
      title: 'RANK A • HEBAT!',
      subtitle: 'Hasil sangat memuaskan, pertahankan!',
      badgeGradient:
        'bg-linear-to-br from-emerald-300 via-teal-400 to-cyan-500 text-[#05231b]',
      ringColor: 'border-emerald-300/70',
      glowStyle: 'shadow-[0_0_35px_rgba(16,185,129,0.45)]',
      textColor: 'text-emerald-300',
    };
  }
  if (grade >= 70) {
    return {
      letter: 'B',
      title: 'RANK B • BAGUS!',
      subtitle: 'Pemahaman sudah baik, sedikit lagi ke A!',
      badgeGradient:
        'bg-linear-to-br from-sky-400 via-blue-500 to-indigo-600 text-white',
      ringColor: 'border-sky-400/65',
      glowStyle: 'shadow-[0_0_30px_rgba(56,189,248,0.4)]',
      textColor: 'text-sky-300',
    };
  }
  if (grade >= 55) {
    return {
      letter: 'C',
      title: 'RANK C • CUKUP',
      subtitle: 'Masih ada ruang untuk berlatih lebih baik.',
      badgeGradient:
        'bg-linear-to-br from-amber-500 via-orange-500 to-amber-700 text-white',
      ringColor: 'border-amber-500/60',
      glowStyle: 'shadow-[0_0_24px_rgba(245,158,11,0.3)]',
      textColor: 'text-amber-300',
    };
  }
  return {
    letter: 'D',
    title: 'RANK D • PERLU LATIHAN',
    subtitle: 'Jangan menyerah, coba ulangi quiz ini lagi!',
    badgeGradient:
      'bg-linear-to-br from-stone-600 via-rose-900 to-stone-800 text-rose-200',
    ringColor: 'border-rose-700/60',
    glowStyle: 'shadow-[0_0_18px_rgba(190,18,60,0.25)]',
    textColor: 'text-rose-400',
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
    <div className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-3xl w-full rounded-3xl bg-[#131033]/95 backdrop-blur-md border-2 border-indigo-400/40 p-6 sm:p-9 space-y-6 shadow-[0_0_50px_rgba(0,195,255,0.16)] animate-popIn">
        {/* Header & Rank Badge */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 pb-6 border-b border-white/10">
          <div className="flex items-center gap-5 text-center sm:text-left flex-col sm:flex-row">
            <div
              className={`relative w-24 h-24 rounded-3xl border-2 flex items-center justify-center font-black text-5xl tracking-tighter transition-all duration-700 ${
                rank.badgeGradient
              } ${rank.ringColor} ${rank.glowStyle} ${
                chartAnimated ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
              }`}
            >
              {rank.letter === 'S' && (
                <Crown className="w-6 h-6 absolute -top-3.5 -right-2.5 text-amber-200 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)] animate-bounce" />
              )}
              <span>{rank.letter}</span>
            </div>

            <div className="space-y-1">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest ${rank.textColor}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {rank.title}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                {quiz.title}
              </h2>
              <p className="text-xs sm:text-sm text-gray-300">{rank.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/15 text-[11px] font-bold text-gray-300 shrink-0">
            <span>Skala Rank:</span>
            <span className="text-rose-400 font-black">D</span>
            <span className="text-gray-500">→</span>
            <span className="text-amber-300 font-black">S</span>
          </div>
        </div>

        {/* Konten Utama: Kartu Total Point + Nilai Akhir + Diagram Lingkaran */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
          {/* Kiri (5/12): Total Point & Nilai Akhir */}
          <div className="md:col-span-5 flex flex-col gap-4 justify-between">
            <div className="flex-1 p-5 rounded-2xl bg-[#0b0920] border-2 border-amber-400/50 flex items-center justify-between gap-3 shadow-[0_0_24px_rgba(251,191,36,0.12)]">
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200/80 flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-amber-400" />
                  Total Point
                </span>
                <div className="text-3xl sm:text-4xl font-black text-amber-300 tabular-nums">
                  <RollingCounter from={0} to={earnedPoints} duration={1000} />
                </div>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
            </div>

            <div className="flex-1 p-5 rounded-2xl bg-[#0b0920] border-2 border-emerald-400/50 flex items-center justify-between gap-3 shadow-[0_0_24px_rgba(16,185,129,0.12)]">
              <div className="space-y-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-200/80 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  Nilai Akhir
                </span>
                <div className="text-3xl sm:text-4xl font-black text-emerald-300 tabular-nums">
                  <RollingCounter
                    from={0}
                    to={finalGrade}
                    suffix="/100"
                    duration={1000}
                  />
                </div>
                {finalScoreBonus10Applied && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/45 text-[10px] font-extrabold text-emerald-200">
                    <TrendingUp className="w-3 h-3" /> Bonus +10% Skor Akhir Aktif
                  </span>
                )}
              </div>
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#ffb800]/12 border-2 border-[#ffb800]/45 space-y-2 shadow-[0_0_24px_rgba(255,184,0,0.14)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200/85 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-amber-400" />
                  Reward Koin Latihan
                </span>
                <div className="flex items-center gap-1.5">
                  {doubleCoinsApplied && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-[#0b1026] text-[10px] font-black">
                      2x KOIN
                    </span>
                  )}
                  {pointBonusApplied && (
                    <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/60 text-cyan-200 text-[10px] font-black">
                      +10% POIN &gt; 3000
                    </span>
                  )}
                </div>
              </div>

              <div className="text-2xl sm:text-3xl font-black text-[#ffcf40] tabular-nums">
                +<RollingCounter from={0} to={coinsEarned} suffix=" Koin" duration={1000} />
              </div>

              <div className="text-[11px] text-amber-100/80 leading-relaxed space-y-0.5">
                {coinsEarned > 0 ? (
                  <>
                    <p>
                      Dasar Nilai ({Math.round(finalGrade)}/100):{' '}
                      <strong className="text-white">
                        +{(baseCoinsEarned || Math.round(finalGrade * 10)).toLocaleString('id-ID')} Koin
                      </strong>
                      {doubleCoinsApplied && (
                        <span className="text-amber-300"> × 2 (Koin Ganda)</span>
                      )}
                    </p>
                    {pointBonusApplied && (
                      <p className="text-cyan-200 font-semibold">
                        Bonus Poin &gt; 3.000 (+10%): +{pointBonusCoins.toLocaleString('id-ID')} Koin
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-gray-300">
                    Nilai 0 = 0 Koin. Raih Nilai 100 untuk 1.000 Koin (+10% jika Poin &gt; 3.000)!
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Kanan (7/12): Diagram Lingkaran Benar / Sebagian / Salah */}
          <div className="md:col-span-7 p-5 rounded-2xl bg-[#0b0920] border border-indigo-400/30 flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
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
                  stroke="rgba(255,255,255,0.08)"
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
                <span className="text-[10px] font-bold uppercase text-gray-400">
                  Akurasi
                </span>
                <span className="text-xl font-black text-white tabular-nums">
                  {finalGrade}%
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5 text-xs">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-400">
                Diagram Hasil ({quiz.questions.length} Soal)
              </p>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30">
                <span className="inline-flex items-center gap-2 font-bold text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Benar
                </span>
                <span className="font-black text-emerald-300 tabular-nums">
                  {fullCorrectCount} Soal ({correctPct}%)
                </span>
              </div>

              {partialCount > 0 && (
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-amber-500/10 border border-amber-400/35">
                  <span className="inline-flex items-center gap-2 font-bold text-amber-200">
                    <span className="w-4 h-4 rounded-full bg-amber-400 inline-block" />
                    Sebagian
                  </span>
                  <span className="font-black text-amber-300 tabular-nums">
                    {partialCount} Soal ({partialPct}%)
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-rose-500/10 border border-rose-400/30">
                <span className="inline-flex items-center gap-2 font-bold text-rose-200">
                  <XCircle className="w-4 h-4 text-rose-400" />
                  Salah
                </span>
                <span className="font-black text-rose-300 tabular-nums">
                  {wrongCount} Soal ({wrongPct}%)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* LEADERBOARD QUIZ LATIHAN (KHUSUS SUBMIT PERTAMA PER AKUN) */}
        <div className="rounded-2xl bg-[#0b0920]/95 border border-cyan-500/35 p-5 space-y-4 shadow-[0_0_25px_rgba(34,211,238,0.08)]">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="space-y-0.5">
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Leaderboard Quiz Latihan</span>
                {leaderboard && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-extrabold text-cyan-200 inline-flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {leaderboard.totalParticipants} Akun
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-gray-400">
                Peringkat dihitung otomatis dari{' '}
                <strong className="text-gray-200">submit pertama</strong> masing-masing akun yang telah menyelesaikan kuis ini.
              </p>
            </div>

            {onRefreshLeaderboard && leaderboard && (
              <button
                type="button"
                disabled={refreshingLeaderboard}
                onClick={onRefreshLeaderboard}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/15 hover:border-cyan-400/40 text-xs font-bold text-cyan-200 transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    refreshingLeaderboard ? 'animate-spin' : ''
                  }`}
                />
                <span>{refreshingLeaderboard ? 'Menyegarkan...' : 'Segarkan'}</span>
              </button>
            )}
          </div>

          {leaderboardLoading ? (
            <div className="py-8 flex flex-col items-center justify-center gap-2.5 text-cyan-200">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span className="text-xs font-semibold">
                Memuat Leaderboard antar akun...
              </span>
            </div>
          ) : !leaderboard ? (
            <div className="py-6 text-center text-xs text-gray-400">
              Data Leaderboard belum tersedia.
            </div>
          ) : (
            <>
              {enteredLeaderboard ? (
                <div className="px-4 py-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100">
                  <span className="inline-flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      Submit Pertama Tercatat! Skor pertamamu resmi masuk Leaderboard di{' '}
                      <strong className="text-emerald-300">
                        Peringkat #{leaderboard.currentUserRank ?? '-'}
                      </strong>{' '}
                      dari {leaderboard.totalParticipants} akun.
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[10px] font-black shrink-0">
                    SUBMIT #1 RESMI
                  </span>
                </div>
              ) : (
                <div className="px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/45 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
                  <span className="inline-flex items-center gap-2 font-bold">
                    <Lock className="w-4 h-4 text-amber-300 shrink-0" />
                    <span>
                      Ini adalah <strong className="text-amber-300">percobaan ulang (ke-{attemptNumber || leaderboard.userAttemptCount})</strong>. Hasil pengulangan ini (
                      {earnedPoints.toLocaleString('id-ID')} Poin • {finalGrade}%) <strong>tidak masuk</strong> dan tidak mengubah Leaderboard — hanya submit pertama yang tercatat.
                    </span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/40 text-rose-200 text-[10px] font-black shrink-0">
                    TIDAK MASUK LEADERBOARD
                  </span>
                </div>
              )}

              {leaderboard.entries.length === 0 ? (
                <div className="py-6 text-center text-xs text-gray-400">
                  Belum ada akun yang tercatat di Leaderboard kuis ini.
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {leaderboard.entries.map((entry) => {
                    const isTop1 = entry.rank === 1;
                    const isTop2 = entry.rank === 2;
                    const isTop3 = entry.rank === 3;

                    return (
                      <div
                        key={entry.username}
                        className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-3 transition-all ${
                          entry.isCurrentUser
                            ? 'bg-cyan-500/15 border-cyan-400/60 shadow-[0_0_16px_rgba(34,211,238,0.18)]'
                            : isTop1
                            ? 'bg-amber-500/10 border-amber-400/40'
                            : 'bg-[#151c36]/80 border-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-xl border flex items-center justify-center text-xs font-black shrink-0 tabular-nums ${
                              isTop1
                                ? 'bg-amber-400/25 border-amber-300 text-amber-200'
                                : isTop2
                                ? 'bg-slate-300/20 border-slate-300/60 text-slate-200'
                                : isTop3
                                ? 'bg-orange-500/20 border-orange-400/50 text-orange-200'
                                : 'bg-white/5 border-white/15 text-gray-300'
                            }`}
                          >
                            {isTop1 ? (
                              <Crown className="w-4 h-4 text-amber-300" />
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
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                                {entry.name}
                              </p>
                              {entry.isCurrentUser && (
                                <span className="px-2 py-0.5 rounded-full bg-cyan-400 text-[#071324] text-[9px] font-black shrink-0">
                                  Kamu • Submit #1
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-gray-400 truncate">
                              @{entry.username} • {entry.role} •{' '}
                              {formatSchoolLevel(entry.schoolLevel)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 text-right">
                          <div>
                            <p className="text-xs sm:text-sm font-black text-amber-300 tabular-nums">
                              {entry.earnedPoints.toLocaleString('id-ID')} Poin
                            </p>
                            <p className="text-[10px] text-gray-400 tabular-nums inline-flex items-center gap-1.5 justify-end">
                              <span>
                                Nilai {entry.score}% ({entry.correctCount}/
                                {entry.totalQuestions})
                              </span>
                              {entry.durationSeconds ? (
                                <span className="inline-flex items-center gap-0.5 text-cyan-300">
                                  <Clock className="w-2.5 h-2.5" />
                                  {entry.durationSeconds}d
                                </span>
                              ) : null}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs font-extrabold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-300" />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="px-7 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-xs font-black inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    </div>
  );
}
