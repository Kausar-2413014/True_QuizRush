'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileQuestion,
  Flame,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { formatSchoolLevel, SchoolLevel } from '@/app/lib/school-level';

export interface SessionChartPoint {
  id: string;
  label: string;
  fullTitle: string;
  score: number;
  previousAvg: number;
  mode: 'Latihan' | 'Ulangan';
  schoolLevel: SchoolLevel;
  dateLabel: string;
}

export interface SubjectBreakdownItem {
  subject: string;
  completedCount: number;
  pendingCount: number;
  totalCount: number;
  avgPercent: number;
  masteryPercent: number;
}

/**
 * Ilustrasi ikon kosmik 3D ringan untuk 3 Kartu KPI Bento bagian atas.
 */
export function BentoKpiIllustration({
  variant,
}: {
  variant: 'xp' | 'quiz' | 'streak';
}) {
  if (variant === 'xp') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0 drop-shadow-[0_6px_14px_rgba(168,85,247,0.35)]" fill="none">
        <circle cx="40" cy="40" r="30" fill="#4C1D95" fillOpacity="0.65" stroke="#A855F7" strokeOpacity="0.5" strokeWidth="2" />
        <path
          d="M40 18 L46 31 L60 33 L50 43 L52 57 L40 50 L28 57 L30 43 L20 33 L34 31 Z"
          fill="#FBBF24"
          stroke="#FEF3C7"
          strokeWidth="1.5"
        />
        <circle cx="40" cy="40" r="6" fill="#7C3AED" />
      </svg>
    );
  }

  if (variant === 'quiz') {
    return (
      <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0 drop-shadow-[0_6px_14px_rgba(34,211,238,0.35)]" fill="none">
        <rect x="14" y="18" width="52" height="44" rx="12" fill="#0F294A" stroke="#22D3EE" strokeWidth="2" />
        <path d="M26 36 L35 45 L54 28" stroke="#34D399" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="58" cy="20" r="7" fill="#FBBF24" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 80 80" className="w-16 h-16 shrink-0 drop-shadow-[0_6px_14px_rgba(249,115,22,0.35)]" fill="none">
      <circle cx="40" cy="40" r="30" fill="#431407" fillOpacity="0.65" stroke="#FB923C" strokeOpacity="0.5" strokeWidth="2" />
      <path
        d="M41 16 C41 16 57 29 57 44 C57 53.4 49.4 61 40 61 C30.6 61 23 53.4 23 44 C23 36 28 30 32 26 C32 32 36 35 36 35 C36 26 41 16 41 16 Z"
        fill="#FB923C"
      />
      <path
        d="M40 36 C40 36 48 42 48 49 C48 53.4 44.4 57 40 57 C35.6 57 32 53.4 32 49 C32 44 36 40 40 36 Z"
        fill="#FEF08A"
      />
    </svg>
  );
}

/**
 * Chart Bento Bawah Kanan: Blok Matriks Skor per Sesi (mengadopsi gaya dot-block matrix "Monthly Revenue" pada template dalam tema Dark Cosmic Neon).
 */
export function ScoreComparisonBarChart({
  sessions,
}: {
  sessions: SessionChartPoint[];
}) {
  const tiers = [100, 75, 50, 25, 0];
  const displaySessions = sessions.slice(-12);

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/25 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.08)] flex flex-col justify-between h-full">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white">
            Statistik Skor Kuis
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Matriks capaian nilai kuis terbaru dibandingkan rata-rata sebelumnya
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold shrink-0">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            Skor Sesi
          </span>
          <span className="flex items-center gap-1.5 text-purple-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-purple-500/50 border border-purple-400/50" />
            Rata-rata Lalu
          </span>
        </div>
      </div>

      {displaySessions.length === 0 ? (
        <div className="flex-1 min-h-44 bg-[#0b1026]/65 border border-dashed border-cyan-500/25 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <FileQuestion className="w-9 h-9 text-cyan-400/70 mb-2.5" />
          <p className="text-sm font-bold text-white">
            Belum Ada Riwayat Kuis Selesai
          </p>
          <p className="text-xs text-gray-400 max-w-sm mt-1">
            Kerjakan kuis yang tersedia di Dashboard, Tantangan Harian, atau
            kuis kelas untuk mulai merekam grafik kemampuanmu.
          </p>
          <Link
            href="/Dashboard"
            className="mt-4 px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200 transition-all"
          >
            Jelajahi Semua Kuis
          </Link>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-end overflow-x-auto">
          <div className="min-w-[440px] space-y-1.5">
            {tiers.map((tier) => (
              <div key={tier} className="flex items-center gap-3">
                <span className="w-8 text-right text-[10px] font-bold text-gray-400 tabular-nums shrink-0">
                  {tier}%
                </span>
                <div
                  className="flex-1 grid gap-2"
                  style={{
                    gridTemplateColumns: `repeat(${displaySessions.length}, minmax(0, 1fr))`,
                  }}
                >
                  {displaySessions.map((pt, idx) => {
                    const isFilled = pt.score >= tier && (tier > 0 || pt.score > 0);
                    const isPrevMark =
                      pt.previousAvg >= tier && pt.previousAvg < tier + 25;
                    const isPeakBand =
                      isFilled && pt.score < tier + 25;

                    return (
                      <div
                        key={`${pt.id || idx}-${tier}`}
                        title={`${pt.fullTitle} (${formatSchoolLevel(pt.schoolLevel)} • ${pt.mode})\nSkor: ${pt.score}% | Rata-rata sebelumnya: ${pt.previousAvg}%`}
                        className={`h-7 rounded-lg transition-all flex items-center justify-center text-[9px] font-extrabold ${
                          isPeakBand
                            ? 'bg-linear-to-br from-cyan-400 to-blue-600 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]'
                            : isFilled
                            ? 'bg-purple-500/75 border border-purple-400/40 text-purple-100'
                            : isPrevMark
                            ? 'bg-amber-400/20 border border-amber-400/50 text-amber-200'
                            : 'bg-[#0b1026]/80 border border-white/5 text-transparent'
                        }`}
                      >
                        {isPeakBand ? `${pt.score}%` : ''}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Label Sumbu X Bawah */}
            <div className="flex items-center gap-3 pt-1">
              <span className="w-8 shrink-0" />
              <div
                className="flex-1 grid gap-2 text-center"
                style={{
                  gridTemplateColumns: `repeat(${displaySessions.length}, minmax(0, 1fr))`,
                }}
              >
                {displaySessions.map((pt, idx) => (
                  <div key={`lbl-${pt.id || idx}`} className="min-w-0">
                    <p className="text-[10px] font-bold text-gray-300 truncate">
                      {idx + 1}
                    </p>
                    <p className="text-[9px] text-gray-500 truncate">
                      {pt.dateLabel}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const RING_COLORS = ['#A855F7', '#F59E0B', '#22D3EE', '#10B981'];
const DOT_CLASSES = [
  'bg-purple-400',
  'bg-amber-400',
  'bg-cyan-400',
  'bg-emerald-400',
];

/**
 * Card Bento Bawah Kiri ("Target & Mata Pelajaran" bergaya Multi-Ring seperti "Nutrition Score" di template).
 */
export function TargetMasteryCard({
  levelLabel,
  masteryPercent,
  availableCompleted,
  availableTotal,
  completionPercent,
  subjectBreakdown,
}: {
  levelLabel: string;
  masteryPercent: number;
  availableCompleted: number;
  availableTotal: number;
  completionPercent: number;
  subjectBreakdown: SubjectBreakdownItem[];
}) {
  const topSubjects = useMemo(
    () => subjectBreakdown.slice(0, 4),
    [subjectBreakdown]
  );
  const clampedMastery = Math.max(0, Math.min(100, masteryPercent));

  // Cincin konsentris hingga 4 lapis (jika < 4 mapel, pakai ring utama masteryPercent)
  const rings = useMemo(() => {
    if (topSubjects.length === 0) {
      return [
        {
          label: levelLabel,
          pct: clampedMastery,
          color: '#22D3EE',
          r: 50,
        },
        {
          label: 'Target',
          pct: Math.max(15, Math.min(100, clampedMastery)),
          color: '#A855F7',
          r: 38,
        },
      ];
    }
    return topSubjects.map((s, i) => ({
      label: s.subject,
      pct: Math.max(8, Math.min(100, s.masteryPercent)),
      color: RING_COLORS[i % RING_COLORS.length],
      r: 52 - i * 10,
    }));
  }, [topSubjects, clampedMastery, levelLabel]);

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-purple-500/35 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(139,92,246,0.12)] flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white">
            Target &amp; Skor Mata Pelajaran
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {levelLabel} • Kuis tersedia selesai:{' '}
            <span className="text-cyan-300 font-bold">
              {availableCompleted}/{availableTotal}
            </span>
          </p>
        </div>
        <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 shrink-0">
          <Award className="w-4 h-4" />
        </div>
      </div>

      {/* Kiri: Legenda Rincian Mapel | Kanan: Cincin Multi-Ring */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto py-2">
        <div className="w-full sm:flex-1 space-y-2.5">
          {topSubjects.length === 0 ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-gray-300 font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-cyan-400" />
                <span>Penguasaan Keseluruhan: {clampedMastery}%</span>
              </div>
              <p className="text-[11px] text-gray-400">
                Belum ada mata pelajaran tercatat pada cakupan ini.
              </p>
            </div>
          ) : (
            topSubjects.map((subj, idx) => (
              <div
                key={subj.subject}
                className="flex items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-xs shrink-0 ${
                      DOT_CLASSES[idx % DOT_CLASSES.length]
                    }`}
                  />
                  <span className="font-bold text-gray-200 truncate">
                    {subj.subject}
                  </span>
                </div>
                <span className="text-cyan-300 font-extrabold shrink-0 tabular-nums">
                  {subj.masteryPercent}% ({subj.completedCount}/{subj.totalCount})
                </span>
              </div>
            ))
          )}
        </div>

        {/* Concentric Multi-Ring SVG */}
        <div className="relative w-36 h-36 flex items-center justify-center shrink-0">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
            {rings.map((ring, idx) => {
              const circ = 2 * Math.PI * ring.r;
              const dash = (ring.pct / 100) * circ;
              return (
                <g key={idx}>
                  <circle
                    cx="66"
                    cy="66"
                    r={ring.r}
                    fill="transparent"
                    stroke="#0b1026"
                    strokeWidth="7"
                  />
                  <circle
                    cx="66"
                    cy="66"
                    r={ring.r}
                    fill="transparent"
                    stroke={ring.color}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${dash} ${circ}`}
                    className="transition-all duration-700"
                  />
                </g>
              );
            })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
            <span className="text-lg font-black text-white leading-none">
              {clampedMastery}%
            </span>
            <span className="text-[8px] font-bold uppercase tracking-wider text-cyan-300 mt-0.5">
              Penguasaan
            </span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-gray-400">
        <span className="inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-purple-300" />
          <span>{subjectBreakdown.length} Mata Pelajaran</span>
        </span>
        <span className="text-cyan-300 font-bold">
          Tuntas {completionPercent}% ({availableCompleted}/{availableTotal})
        </span>
      </div>
    </div>
  );
}

/**
 * Panel Kanan Atas/Tengah: Jadwal & Kalender Aktivitas ("Aktivitas Belajar" menggantikan "Grooming Schedule").
 */
export function ActivityCalendarCard({
  activeDates,
  streakDays = 0,
  coins = 0,
}: {
  activeDates: string[];
  streakDays?: number;
  coins?: number;
}) {
  const now = new Date();
  const [cursorYear, setCursorYear] = useState<number>(now.getFullYear());
  const [cursorMonth, setCursorMonth] = useState<number>(now.getMonth());

  const firstDayOffset =
    (new Date(cursorYear, cursorMonth, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate();
  const activeSet = useMemo(() => new Set(activeDates), [activeDates]);
  const todayIso = now.toISOString().slice(0, 10);

  const cells: Array<{ day: number | null; iso?: string }> = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push({ day: null });
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(cursorMonth + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({ day: d, iso: `${cursorYear}-${mm}-${dd}` });
  }

  const activeThisMonth = cells.filter(
    (c) => c.iso && activeSet.has(c.iso)
  ).length;
  const monthLabel = new Date(cursorYear, cursorMonth, 1).toLocaleDateString(
    'id-ID',
    { month: 'long', year: 'numeric' }
  );

  const dayHeaders = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];

  const handlePrevMonth = () => {
    if (cursorMonth === 0) {
      setCursorYear((y) => y - 1);
      setCursorMonth(11);
    } else {
      setCursorMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (cursorMonth === 11) {
      setCursorYear((y) => y + 1);
      setCursorMonth(0);
    } else {
      setCursorMonth((m) => m + 1);
    }
  };

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/25 rounded-3xl p-4 md:p-5 shadow-[0_0_25px_rgba(0,195,255,0.08)] flex flex-col justify-between h-full space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-extrabold text-white flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <span>Kalender Aktivitas</span>
        </h3>

        <div className="flex items-center gap-1 text-[11px] font-bold text-cyan-200">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="p-0.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="capitalize">{monthLabel}</span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="p-0.5 rounded hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-[#0b1026]/70 border border-white/10 rounded-2xl p-3">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400 mb-1.5">
          {dayHeaders.map((h, i) => (
            <div key={i}>{h}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 text-center">
          {cells.map((cell, idx) => {
            if (!cell.day || !cell.iso) {
              return <div key={`empty-${idx}`} className="h-6" />;
            }
            const isActive = activeSet.has(cell.iso);
            const isToday = cell.iso === todayIso;
            return (
              <div
                key={cell.iso}
                className={`h-6 rounded-md flex items-center justify-center text-[10px] font-bold transition-all ${
                  isActive
                    ? 'bg-linear-to-br from-cyan-500 to-blue-600 text-white shadow-[0_0_8px_rgba(34,211,238,0.45)]'
                    : isToday
                    ? 'border border-purple-400 text-purple-200 bg-purple-500/20'
                    : 'text-gray-400'
                }`}
              >
                {cell.day}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Featured Dark-Purple Card Strip (seperti card "Pay" ungu di kanan bawah Grooming Schedule) */}
      <div className="rounded-2xl bg-linear-to-r from-purple-900/90 via-[#1f194d] to-indigo-900/90 border border-purple-400/40 px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-200 flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-300" />
            <span>{activeThisMonth} Hari Aktif Bulan Ini</span>
          </p>
          <p className="text-xs font-extrabold text-white">
            Streak {streakDays} Hari • {coins.toLocaleString('id-ID')} Koin
          </p>
        </div>

        <Link
          href="/Shop"
          className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-[11px] font-black transition-colors shrink-0"
        >
          Shop
        </Link>
      </div>
    </div>
  );
}

/**
 * Panel Kiri Baris Tengah: Stacked Pill List Card (mengadopsi gaya "Appointments" di template dengan pill status/akurasi).
 */
export function SpeedAccuracyTrendCard({
  attempts,
}: {
  attempts: Array<{
    id: string;
    quizTitle: string;
    subject: string;
    quizSchoolLevel: string;
    mode: string;
    correctCount: number;
    totalQuestions: number;
    accuracyPercent: number;
    durationSeconds?: number;
    completedAt: string;
    isDailyChallenge?: boolean;
  }>;
}) {
  return (
    <div className="bg-linear-to-b from-amber-500/15 via-[#171c39] to-[#151c36] border border-amber-400/35 rounded-3xl p-4 md:p-5 shadow-[0_0_25px_rgba(251,191,36,0.08)] flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-300" />
            <span>Tren Sesi Terakhir</span>
          </h3>
          <p className="text-[11px] text-gray-400">
            Kecepatan &amp; ketepatan pengerjaan
          </p>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[10px] font-extrabold">
          {attempts.length} Sesi
        </span>
      </div>

      {attempts.length === 0 ? (
        <div className="flex-1 bg-[#0b1026]/65 border border-dashed border-amber-500/25 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <Sparkles className="w-6 h-6 text-amber-300 mb-2" />
          <p className="text-xs text-gray-400">
            Selesaikan kuis untuk melihat riwayat ketepatan &amp; kecepatanmu.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-68 overflow-y-auto pr-1">
          {attempts.slice(0, 12).map((att) => (
            <div
              key={att.id}
              className="flex items-center justify-between gap-3 bg-[#0b1026]/85 border border-white/10 rounded-full px-4 py-2.5 hover:border-amber-400/40 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 border ${
                    att.isDailyChallenge
                      ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                      : att.mode === 'Ulangan'
                      ? 'bg-purple-500/20 border-purple-400/50 text-purple-200'
                      : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-200'
                  }`}
                >
                  {att.isDailyChallenge
                    ? 'HR'
                    : att.mode === 'Ulangan'
                    ? 'UL'
                    : 'LT'}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-xs font-extrabold text-white truncate">
                      {att.quizTitle}
                    </p>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/20 text-purple-200 border border-purple-400/30 shrink-0">
                      {formatSchoolLevel(att.quizSchoolLevel)}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 truncate mt-0.5">
                    {att.subject} •{' '}
                    {new Date(att.completedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {att.durationSeconds ? (
                      <span className="inline-flex items-center gap-0.5 ml-1.5 text-cyan-300">
                        <Clock className="w-2.5 h-2.5" /> {att.durationSeconds}s
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline text-[11px] font-semibold text-gray-300 tabular-nums">
                  {att.correctCount}/{att.totalQuestions} benar
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border ${
                    att.accuracyPercent >= 75
                      ? 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50'
                      : att.accuracyPercent >= 50
                      ? 'bg-amber-500/25 text-amber-200 border-amber-400/50'
                      : 'bg-rose-500/25 text-rose-200 border-rose-400/50'
                  }`}
                >
                  {att.accuracyPercent}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
