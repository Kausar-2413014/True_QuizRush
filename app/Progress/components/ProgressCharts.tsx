'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileQuestion,
  TrendingUp,
} from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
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
      <div className="w-14 h-14 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center shrink-0">
        <AppIcon name="fluent-color:ribbon-star-24" className="w-9 h-9" />
      </div>
    );
  }

  if (variant === 'quiz') {
    return (
      <div className="w-14 h-14 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center shrink-0">
        <AppIcon name="fluent-color:checkmark-circle-24" className="w-9 h-9" />
      </div>
    );
  }

  return (
    <div className="w-14 h-14 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center shrink-0">
      <AppIcon name="fluent-emoji-flat:fire" className="w-9 h-9" />
    </div>
  );
}

/**
 * Chart Bento Bawah Kanan: Blok Matriks Skor per Sesi (mengadopsi gaya dot-block matrix "Monthly Revenue" pada template dalam tema Arctic Haze & Blue Slate).
 */
export function ScoreComparisonBarChart({
  sessions,
}: {
  sessions: SessionChartPoint[];
}) {
  const tiers = [100, 75, 50, 25, 0];
  const displaySessions = sessions.slice(-12);

  return (
    <div className="qr-card rounded-2xl p-5 md:p-6 flex flex-col justify-between h-full">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="font-heading text-base md:text-lg font-bold text-[#0A1B2E]">
            Statistik Skor Kuis
          </h2>
          <p className="text-xs text-[#34506D] mt-0.5">
            Matriks capaian nilai kuis terbaru dibandingkan rata-rata sebelumnya
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
          <span className="flex items-center gap-1.5 text-[#112A46]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#112A46]" />
            Skor Sesi
          </span>
          <span className="flex items-center gap-1.5 text-[#34506D]">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#C4D2E1] border border-[#7A8CA6]" />
            Rata-rata Lalu
          </span>
        </div>
      </div>

      {displaySessions.length === 0 ? (
        <div className="flex-1 min-h-44 bg-[#E1E8F0] border border-dashed border-[#C4D2E1] rounded-xl p-6 flex flex-col items-center justify-center text-center">
          <FileQuestion className="w-9 h-9 text-[#557392] mb-2.5" />
          <p className="text-sm font-bold text-[#0A1B2E]">
            Belum Ada Riwayat Kuis Selesai
          </p>
          <p className="text-xs text-[#34506D] max-w-sm mt-1">
            Kerjakan kuis yang tersedia di Dashboard, Tantangan Harian, atau
            kuis kelas untuk mulai merekam grafik kemampuanmu.
          </p>
          <Link
            href="/Dashboard"
            className="mt-4 px-4 py-2 rounded-xl bg-[#557392] hover:bg-[#34506D] text-xs font-bold text-[#F2F6FB] transition-colors"
          >
            Jelajahi Semua Kuis
          </Link>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-end overflow-x-auto">
          <div className="min-w-[440px] space-y-1.5">
            {tiers.map((tier) => (
              <div key={tier} className="flex items-center gap-3">
                <span className="font-mono-num w-8 text-right text-[10px] font-bold text-[#557392] shrink-0">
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
                        className={`h-7 rounded-lg transition-colors flex items-center justify-center font-mono-num text-[9px] font-bold ${
                          isPeakBand
                            ? 'bg-[#112A46] text-[#F2F6FB]'
                            : isFilled
                            ? 'bg-[#557392] border border-[#34506D] text-[#F2F6FB]'
                            : isPrevMark
                            ? 'bg-[#C4D2E1] border border-[#7A8CA6] text-[#0A1B2E]'
                            : 'bg-[#E1E8F0] border border-[#C4D2E1] text-transparent'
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
                    <p className="text-[10px] font-bold text-[#0A1B2E] truncate">
                      {idx + 1}
                    </p>
                    <p className="text-[9px] text-[#557392] truncate">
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

const RING_COLORS = ['#112A46', '#34506D', '#557392', '#7A8CA6'];
const DOT_CLASSES = [
  'bg-[#112A46]',
  'bg-[#34506D]',
  'bg-[#557392]',
  'bg-[#7A8CA6]',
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
          color: '#112A46',
          r: 50,
        },
        {
          label: 'Target',
          pct: Math.max(15, Math.min(100, clampedMastery)),
          color: '#557392',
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
    <div className="qr-card rounded-2xl p-5 md:p-6 flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h2 className="font-heading text-base md:text-lg font-bold text-[#0A1B2E]">
            Target &amp; Skor Mata Pelajaran
          </h2>
          <p className="text-xs text-[#34506D] mt-0.5">
            {levelLabel} • Kuis tersedia selesai:{' '}
            <span className="font-mono-num text-[#112A46] font-bold">
              {availableCompleted}/{availableTotal}
            </span>
          </p>
        </div>
        <div className="p-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] text-[#112A46] shrink-0">
          <AppIcon name="fluent-color:ribbon-star-24" className="w-4 h-4" />
        </div>
      </div>

      {/* Kiri: Legenda Rincian Mapel | Kanan: Cincin Multi-Ring */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-auto py-2">
        <div className="w-full sm:flex-1 space-y-2.5">
          {topSubjects.length === 0 ? (
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-[#0A1B2E] font-semibold">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#112A46]" />
                <span>Penguasaan Keseluruhan: {clampedMastery}%</span>
              </div>
              <p className="text-[11px] text-[#557392]">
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
                  <span className="font-bold text-[#0A1B2E] truncate">
                    {subj.subject}
                  </span>
                </div>
                <span className="text-[#34506D] font-extrabold shrink-0 tabular-nums">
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
                    stroke="#E1E8F0"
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
            <span className="text-lg font-black text-[#0A1B2E] leading-none">
              {clampedMastery}%
            </span>
            <span className="text-[8px] font-bold uppercase tracking-wider text-[#557392] mt-0.5">
              Penguasaan
            </span>
          </div>
        </div>
      </div>

      <div className="pt-3 border-t border-[#C4D2E1] flex items-center justify-between text-[11px] text-[#34506D]">
        <span className="inline-flex items-center gap-1.5">
          <AppIcon name="solar:book-2-bold-duotone" className="w-3.5 h-3.5 text-[#557392]" />
          <span>{subjectBreakdown.length} Mata Pelajaran</span>
        </span>
        <span className="font-mono-num text-[#112A46] font-bold">
          Tuntas {completionPercent}% ({availableCompleted}/{availableTotal})
        </span>
      </div>
    </div>
  );
}

/**
 * Panel Kanan Atas/Tengah: Jadwal & Kalender Aktivitas ("Aktivitas Belajar").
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
    <div className="qr-card rounded-2xl p-4 md:p-5 flex flex-col justify-between h-full space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-heading text-sm font-bold text-[#0A1B2E] flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-[#557392]" />
          <span>Kalender Aktivitas</span>
        </h3>

        <div className="flex items-center gap-1 text-[11px] font-bold text-[#34506D]">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Bulan sebelumnya"
            className="p-0.5 rounded hover:bg-[#E1E8F0] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="capitalize">{monthLabel}</span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="p-0.5 rounded hover:bg-[#E1E8F0] cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="bg-[#E1E8F0] border border-[#C4D2E1] rounded-xl p-3">
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#557392] mb-1.5">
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
                className={`h-6 rounded-md flex items-center justify-center font-mono-num text-[10px] font-bold transition-colors ${
                  isActive
                    ? 'bg-[#112A46] text-[#F2F6FB]'
                    : isToday
                    ? 'border border-[#557392] text-[#0A1B2E] bg-white'
                    : 'text-[#34506D]'
                }`}
              >
                {cell.day}
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-[#34506D] flex items-center gap-1">
            <AppIcon name="fluent-emoji-flat:fire" className="w-3.5 h-3.5" />
            <span>{activeThisMonth} Hari Aktif Bulan Ini</span>
          </p>
          <p className="font-mono-num text-xs font-bold text-[#0A1B2E]">
            Streak {streakDays} Hari • {coins.toLocaleString('id-ID')} Koin
          </p>
        </div>

        <Link
          href="/Shop"
          className="px-3 py-1.5 rounded-lg bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-[11px] font-bold transition-colors shrink-0"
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
    <div className="qr-card rounded-2xl p-4 md:p-5 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="font-heading text-base font-bold text-[#0A1B2E] flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#557392]" />
            <span>Tren Sesi Terakhir</span>
          </h3>
          <p className="text-[11px] text-[#34506D]">
            Kecepatan &amp; ketepatan pengerjaan
          </p>
        </div>
        <span className="font-mono-num px-2.5 py-0.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#112A46] text-[10px] font-bold">
          {attempts.length} Sesi
        </span>
      </div>

      {attempts.length === 0 ? (
        <div className="flex-1 bg-[#E1E8F0] border border-dashed border-[#C4D2E1] rounded-xl p-6 flex flex-col items-center justify-center text-center">
          <AppIcon name="fluent-emoji-flat:sparkles" className="w-6 h-6 mb-2" />
          <p className="text-xs text-[#34506D]">
            Selesaikan kuis untuk melihat riwayat ketepatan &amp; kecepatanmu.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-68 overflow-y-auto pr-1">
          {attempts.slice(0, 12).map((att) => (
            <div
              key={att.id}
              className="flex items-center justify-between gap-3 bg-[#E1E8F0] border border-[#C4D2E1] rounded-xl px-4 py-2.5 hover:border-[#557392] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 border ${
                    att.isDailyChallenge
                      ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                      : att.mode === 'Ulangan'
                      ? 'bg-rose-50 border-rose-300 text-rose-800'
                      : 'bg-white border-[#C4D2E1] text-[#112A46]'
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
                    <p className="text-xs font-bold text-[#0A1B2E] truncate">
                      {att.quizTitle}
                    </p>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-white text-[#34506D] border border-[#C4D2E1] shrink-0">
                      {formatSchoolLevel(att.quizSchoolLevel)}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#34506D] truncate mt-0.5">
                    {att.subject} •{' '}
                    {new Date(att.completedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                    {att.durationSeconds ? (
                      <span className="inline-flex items-center gap-0.5 ml-1.5 text-[#112A46] font-semibold font-mono-num">
                        <Clock className="w-2.5 h-2.5" /> {att.durationSeconds}s
                      </span>
                    ) : null}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:inline text-[11px] font-semibold text-[#34506D] font-mono-num">
                  {att.correctCount}/{att.totalQuestions} benar
                </span>
                <span
                  className={`font-mono-num px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                    att.accuracyPercent >= 75
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      : att.accuracyPercent >= 50
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-rose-50 text-rose-800 border-rose-300'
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
