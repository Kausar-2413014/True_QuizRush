'use client';

import React from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  Calendar,
  Clock,
  FileQuestion,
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

export function ScoreComparisonBarChart({
  sessions,
}: {
  sessions: SessionChartPoint[];
}) {
  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/25 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.08)] flex flex-col justify-between h-full">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-5">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white">
            Statistik Skor Kuis
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Perbandingan nilai kuis yang dikerjakan dengan rata-rata sebelumnya
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs font-bold shrink-0">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
            Skor Kuis Ini
          </span>
          <span className="flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            Rata-rata Sebelumnya
          </span>
        </div>
      </div>

      {sessions.length === 0 ? (
        <div className="flex-1 min-h-52.5 bg-[#0b1026]/65 border border-dashed border-cyan-500/25 rounded-2xl p-6 flex flex-col items-center justify-center text-center">
          <FileQuestion className="w-9 h-9 text-cyan-400/70 mb-2.5" />
          <p className="text-sm font-bold text-white">
            Belum Ada Riwayat Kuis pada Filter Ini
          </p>
          <p className="text-xs text-gray-400 max-w-sm mt-1">
            Kerjakan kuis dari guru di kelas atau masukkan kode game untuk mulai
            merekam grafik kemampuanmu.
          </p>
          <Link
            href="/Class"
            className="mt-4 px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 text-xs font-bold text-cyan-200 transition-all"
          >
            Lihat Kelas & Tugas
          </Link>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-end">
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-3 items-end min-h-52.5 pt-6">
            {sessions.map((pt, idx) => {
              const currH = Math.max(8, Math.min(100, pt.score));
              const prevH = Math.max(8, Math.min(100, pt.previousAvg));
              return (
                <div
                  key={pt.id || `${pt.label}-${idx}`}
                  title={`${pt.fullTitle} (${formatSchoolLevel(pt.schoolLevel)} • ${pt.mode})\nSkor: ${pt.score}% | Rata-rata sebelumnya: ${pt.previousAvg}%`}
                  className="flex flex-col items-center gap-2 group"
                >
                  <div className="text-[10px] font-extrabold text-cyan-300 opacity-85 group-hover:opacity-100">
                    {pt.score}%
                  </div>
                  <div className="flex items-end justify-center gap-1.5 h-36 w-full">
                    <div
                      className="w-3 sm:w-3.5 rounded-t-full bg-linear-to-t from-amber-600 to-amber-400 transition-all duration-500"
                      style={{ height: `${prevH}%` }}
                    />
                    <div
                      className="w-3 sm:w-3.5 rounded-t-full bg-linear-to-t from-blue-600 via-cyan-500 to-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.45)] transition-all duration-500"
                      style={{ height: `${currH}%` }}
                    />
                  </div>
                  <div className="text-center w-full">
                    <p className="text-[10px] font-bold text-gray-300 truncate">
                      {pt.label}
                    </p>
                    <p className="text-[9px] text-gray-500">{pt.dateLabel}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function TargetMasteryCard({
  levelLabel,
  masteryPercent,
  assignedCompleted,
  assignedTotal,
  subjectBreakdown,
}: {
  levelLabel: string;
  masteryPercent: number;
  assignedCompleted: number;
  assignedTotal: number;
  subjectBreakdown: SubjectBreakdownItem[];
}) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, masteryPercent));
  const strokeDash = (clamped / 100) * circumference;

  const barGradients = [
    'from-cyan-400 to-blue-500',
    'from-purple-400 to-indigo-500',
    'from-amber-400 to-orange-500',
    'from-emerald-400 to-teal-500',
  ];

  return (
    <div className="bg-linear-to-b from-[#1a1f3d]/95 to-[#151c36]/95 backdrop-blur-md border border-purple-500/40 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(139,92,246,0.16)] flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base md:text-lg font-extrabold text-white">
            Target {levelLabel}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            Persentase penguasaan materi dari kuis yang diberikan guru & latihan
          </p>
        </div>
        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-300 shrink-0">
          <Award className="w-4 h-4" />
        </div>
      </div>

      {/* Circular Ring */}
      <div className="relative flex flex-col items-center justify-center my-5">
        <div className="relative flex items-center justify-center">
          <svg className="w-36 h-36 -rotate-90" viewBox="0 0 132 132">
            <defs>
              <linearGradient
                id="progressRingGrad"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#facc15" />
                <stop offset="50%" stopColor="#34d399" />
                <stop offset="100%" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="transparent"
              stroke="#0b1026"
              strokeWidth="12"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="transparent"
              stroke="url(#progressRingGrad)"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${strokeDash} ${circumference}`}
              className="transition-all duration-700"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-black text-white">{clamped}%</span>
            <span className="text-[10px] font-extrabold tracking-widest uppercase text-cyan-300">
              TERCAPAI
            </span>
          </div>
        </div>

        {assignedTotal > 0 && (
          <p className="mt-2 text-[11px] font-semibold text-gray-300">
            Kuis Guru Selesai:{' '}
            <span className="text-cyan-300 font-bold">
              {assignedCompleted}/{assignedTotal}
            </span>
          </p>
        )}
      </div>

      {/* Rincian Mata Pelajaran */}
      <div className="pt-4 border-t border-white/10">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-purple-300 flex items-center gap-1.5 mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Rincian Mata Pelajaran</span>
        </p>

        {subjectBreakdown.length === 0 ? (
          <p className="text-xs text-gray-400">
            Belum ada mata pelajaran tercatat pada jenjang ini.
          </p>
        ) : (
          <div className="space-y-3">
            {subjectBreakdown.slice(0, 5).map((subj, idx) => (
              <div key={subj.subject} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white truncate">
                    {subj.subject}
                  </span>
                  <span className="text-cyan-300 font-bold shrink-0">
                    {subj.masteryPercent}% ({subj.completedCount}/
                    {subj.totalCount} kuis)
                  </span>
                </div>
                <div className="w-full h-2 bg-[#0b1026] rounded-full overflow-hidden border border-white/10">
                  <div
                    className={`h-full rounded-full bg-linear-to-r ${
                      barGradients[idx % barGradients.length]
                    } transition-all duration-500`}
                    style={{ width: `${subj.masteryPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ActivityCalendarCard({
  activeDates,
}: {
  activeDates: string[];
}) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthLabel = now.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7; // Senin = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const activeSet = new Set(activeDates);

  const cells: Array<{ day: number | null; iso?: string }> = [];
  for (let i = 0; i < firstDayOffset; i++) {
    cells.push({ day: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    cells.push({ day: d, iso: `${year}-${mm}-${dd}` });
  }

  const activeThisMonth = cells.filter(
    (c) => c.iso && activeSet.has(c.iso)
  ).length;

  const dayHeaders = ['S', 'S', 'R', 'K', 'J', 'S', 'M'];

  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/25 rounded-3xl p-5 shadow-[0_0_25px_rgba(0,195,255,0.08)] flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 mb-4">
        <h3 className="text-sm font-extrabold text-white flex items-center gap-2 capitalize">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <span>Aktivitas {monthLabel}</span>
        </h3>
        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
          {activeThisMonth} Hari Aktif
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold text-gray-400 mb-2">
        {dayHeaders.map((h, i) => (
          <div key={i}>{h}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {cells.map((cell, idx) => {
          if (!cell.day || !cell.iso) {
            return <div key={`empty-${idx}`} className="h-8" />;
          }
          const isActive = activeSet.has(cell.iso);
          const isToday =
            cell.iso === new Date().toISOString().slice(0, 10);

          return (
            <div
              key={cell.iso}
              className={`h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                isActive
                  ? 'bg-linear-to-br from-cyan-500 to-blue-600 text-white shadow-[0_0_10px_rgba(34,211,238,0.45)]'
                  : isToday
                  ? 'bg-purple-500/20 border border-purple-400/60 text-purple-200'
                  : 'bg-[#0b1026]/65 text-gray-400 border border-white/5'
              }`}
            >
              {cell.day}
            </div>
          );
        })}
      </div>
    </div>
  );
}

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
  }>;
}) {
  return (
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/25 rounded-3xl p-5 shadow-[0_0_25px_rgba(0,195,255,0.08)] flex flex-col justify-between h-full">
      <div className="flex items-start justify-between gap-2 mb-4">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <span>Tren Kecepatan & Ketepatan</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Performa pengerjaan sesi kuis terakhir
          </p>
        </div>
      </div>

      {attempts.length === 0 ? (
        <div className="bg-[#0b1026]/65 border border-dashed border-gray-700 rounded-2xl p-8 text-center">
          <p className="text-xs text-gray-400">
            Belum ada riwayat pengerjaan kuis. Selesaikan kuis untuk melihat
            ketepatan dan kecepatanmu.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-65 overflow-y-auto pr-1">
          {attempts.slice(0, 10).map((att) => (
            <div
              key={att.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#0b1026]/75 border border-white/10 rounded-2xl px-4 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-xs font-extrabold text-white truncate">
                    {att.quizTitle}
                  </p>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-200 border border-purple-400/30">
                    {formatSchoolLevel(att.quizSchoolLevel)}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-400/30">
                    {att.mode}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {att.subject} •{' '}
                  {new Date(att.completedAt).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                  {att.durationSeconds ? (
                    <span className="inline-flex items-center gap-1 ml-2 text-cyan-300/80">
                      <Clock className="w-3 h-3" /> {att.durationSeconds}s
                    </span>
                  ) : null}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="text-xs font-bold text-gray-300">
                  {att.correctCount}/{att.totalQuestions} benar
                </span>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${
                    att.accuracyPercent >= 75
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                      : att.accuracyPercent >= 50
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/40'
                      : 'bg-rose-500/20 text-rose-300 border-rose-400/40'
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
