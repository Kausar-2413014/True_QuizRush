'use client';

import React from 'react';
import { ArrowLeft, Maximize2 } from 'lucide-react';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { resolveQuizBannerUrl } from '@/app/lib/quiz-banners';
import ThemeToggle from '@/app/components/ThemeToggle';
import AppIcon from '@/app/components/AppIcon';

interface QuizLobbyViewProps {
  quiz: CreatedQuizRecord;
  isLatihan: boolean;
  isClassExamMode: boolean;
  lobbyMiniGamesEnabled: boolean;
  onToggleMiniGames: () => void;
  onBack: () => void;
  onStartQuiz: () => void;
}

export default function QuizLobbyView({
  quiz,
  isLatihan,
  isClassExamMode,
  lobbyMiniGamesEnabled,
  onToggleMiniGames,
  onBack,
  onStartQuiz,
}: QuizLobbyViewProps) {
  const bannerUrl = isLatihan ? resolveQuizBannerUrl(quiz.banner) : null;
  const hasBanner = Boolean(bannerUrl);

  if (!isLatihan) {
    // Pertahankan tampilan Lobby mode Ulangan tetap kontras di layar gelap Ulangan
    return (
      <div className="relative z-10 flex-1 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full rounded-3xl bg-[#131033]/95 border border-indigo-400/35 p-7 md:p-9 space-y-6 animate-popIn">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isClassExamMode ? 'Kembali ke Kelas' : 'Beranda'}</span>
            </button>

            <span className="px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-xs font-black tracking-wider tabular-nums">
              KODE: {quiz.gameCode}
            </span>
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border bg-purple-500/20 border-purple-400/50 text-purple-300">
              <AppIcon name="solar:clipboard-check-bold-duotone" size={15} />
              QUIZ {quiz.mode.toUpperCase()}
            </span>

            <h1 className="text-2xl md:text-3xl font-black text-white">
              {quiz.title}
            </h1>
            <p className="text-xs text-gray-300">
              Mata Pelajaran:{' '}
              <strong className="text-white">{quiz.subject}</strong> • Jenjang{' '}
              <strong className="text-white">
                {formatSchoolLevel(quiz.schoolLevel)}
              </strong>{' '}
              • Oleh{' '}
              <strong className="text-cyan-300">{quiz.authorName}</strong>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs tabular-nums">
            <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
              <span className="text-gray-400 block">Jumlah Soal</span>
              <span className="text-base font-black text-white">
                {quiz.questions.length} Soal
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
              <span className="text-gray-400 block">Waktu</span>
              <span className="text-base font-black text-cyan-300">
                {quiz.ulanganSettings?.totalQuizMinutes} Menit
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
              <span className="text-gray-400 block">
                {isClassExamMode ? 'Batas Pengerjaan' : 'Mode Arena'}
              </span>
              <span className="text-base font-black text-amber-300">
                {isClassExamMode ? '1 Kali' : 'Fullscreen CBT'}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-400/35 space-y-1.5 text-xs text-indigo-100 leading-relaxed">
            <p className="font-extrabold text-cyan-300 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Tata Tertib Ujian Layar Penuh &amp; Anti-Curang</span>
            </p>
            <p className="text-gray-300">
              Saat ujian dimulai, browser akan otomatis masuk ke mode{' '}
              <strong className="text-white">Fullscreen</strong>. Sistem
              memantau{' '}
              <strong className="text-amber-300">
                perpindahan Tab, perpindahan Desktop/Aplikasi lain, serta tombol
                ESC
              </strong>
              . Setiap pelanggaran memicu peringatan{' '}
              <strong className="text-rose-300">5 detik</strong> (maksimal{' '}
              <strong className="text-rose-300">3x pelanggaran</strong>); jika
              melampaui batas atau tidak kembali ke Fullscreen, ujian otomatis
              berakhir dengan <strong className="text-rose-300">nilai 0</strong>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={onStartQuiz}
            className="w-full py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <AppIcon name="solar:play-bold-duotone" size={18} />
            <span>Mulai Ujian (Mode Fullscreen)</span>
          </button>
        </div>
      </div>
    );
  }

  // LOBBY QUIZ LATIHAN — VIBRANT TACTILE ARCADE (DARK & LIGHT MODE)
  const timeText =
    quiz.latihanSettings?.timeMode === 'per_question'
      ? `${quiz.latihanSettings?.defaultQuestionSeconds || 30} dtk / Soal`
      : `${quiz.latihanSettings?.totalQuizMinutes || 15} Menit`;

  return (
    <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Top Floating Theme Toggle di sudut kanan atas Lobby */}
      <div className="fixed top-4 right-4 z-30">
        <ThemeToggle />
      </div>

      <div className="max-w-2xl w-full rounded-2xl bg-white dark:bg-[#151C2E] border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-lg dark:shadow-none overflow-hidden animate-popIn transition-colors duration-200">
        {/* Header Visual: Banner Penuh atau Pola Titik Warna Semantik */}
        <div
          className={`relative p-6 sm:p-7 border-b overflow-hidden ${
            hasBanner
              ? 'min-h-[210px] flex flex-col justify-between bg-slate-900 border-slate-900/20 dark:border-white/10'
              : 'bg-blue-500/10 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/25 space-y-4'
          }`}
          style={
            hasBanner
              ? undefined
              : {
                  backgroundImage:
                    'radial-gradient(rgba(59, 130, 246, 0.22) 1.25px, transparent 1.25px)',
                  backgroundSize: '15px 15px',
                }
          }
        >
          {/* Accent Strip Atas jika tanpa banner */}
          {!hasBanner && (
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-1.5 bg-accent"
            />
          )}

          {/* Background Banner + Scrim Halus */}
          {hasBanner && bannerUrl && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={bannerUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/60"
              />
            </>
          )}

          {/* Baris Atas: Kembali + Kode Game */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={onBack}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                hasBanner
                  ? 'bg-slate-950/70 hover:bg-slate-950/90 text-white border border-white/20 backdrop-blur-xs'
                  : 'bg-surface/95 hover:bg-elevated text-text-primary border border-slate-300 dark:border-border-subtle shadow-2xs'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{isClassExamMode ? 'Kembali ke Kelas' : 'Beranda'}</span>
            </button>

            <span
              className={`px-3 py-1 rounded-xl font-mono text-xs font-bold tracking-wider tabular-nums ${
                hasBanner
                  ? 'bg-amber-500 text-[#0F131F] shadow-xs'
                  : 'bg-amber-100 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 text-reward-text'
              }`}
            >
              KODE: {quiz.gameCode}
            </span>
          </div>

          {/* Judul & Badge Mode */}
          <div className="relative z-10 space-y-2 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-[#0F131F] text-[11px] font-bold tracking-wide shadow-xs">
                <AppIcon name="solar:book-2-bold-duotone" size={14} />
                <span>QUIZ LATIHAN</span>
              </span>

              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                  hasBanner
                    ? 'bg-slate-950/70 text-white border border-white/20 backdrop-blur-xs'
                    : 'bg-surface/90 text-text-primary border border-slate-300 dark:border-border-subtle'
                }`}
              >
                {quiz.subject} · {formatSchoolLevel(quiz.schoolLevel)}
              </span>
            </div>

            <h1
              className={`font-heading text-2xl sm:text-3xl font-bold tracking-tight leading-snug ${
                hasBanner ? 'text-white drop-shadow-xs' : 'text-text-primary'
              }`}
            >
              {quiz.title}
            </h1>

            <p
              className={`text-xs font-medium ${
                hasBanner ? 'text-slate-200' : 'text-text-secondary'
              }`}
            >
              Disusun oleh{' '}
              <strong
                className={hasBanner ? 'text-white' : 'text-accent-text'}
              >
                {quiz.authorName}
              </strong>
            </p>
          </div>
        </div>

        {/* Body Lobby */}
        <div className="p-6 sm:p-7 space-y-5">
          {/* 3 Kotak Statistik Semantik */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
            {/* Jumlah Soal — Biru */}
            <div className="rounded-xl bg-blue-50/90 dark:bg-blue-500/10 border-[1.5px] border-blue-200 dark:border-blue-500/25 p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100/90 dark:bg-blue-500/20 border border-blue-300/70 dark:border-blue-400/30 text-accent-text flex items-center justify-center shrink-0">
                <AppIcon name="solar:book-2-bold-duotone" size={20} />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-blue-700/80 dark:text-blue-300/90 block">
                  Jumlah Soal
                </span>
                <span className="font-heading text-base font-bold text-text-primary block">
                  {quiz.questions.length} Soal
                </span>
              </div>
            </div>

            {/* Waktu — Emerald */}
            <div className="rounded-xl bg-emerald-50/90 dark:bg-emerald-500/10 border-[1.5px] border-emerald-200 dark:border-emerald-500/25 p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100/90 dark:bg-emerald-500/20 border border-emerald-300/70 dark:border-emerald-400/30 text-success-text flex items-center justify-center shrink-0">
                <AppIcon name="solar:clock-circle-bold-duotone" size={20} />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-emerald-700/80 dark:text-emerald-300/90 block">
                  Waktu
                </span>
                <span className="font-heading text-base font-bold text-text-primary block truncate">
                  {timeText}
                </span>
              </div>
            </div>

            {/* Mode Arena — Violet */}
            <div className="rounded-xl bg-violet-50/90 dark:bg-violet-500/10 border-[1.5px] border-violet-200 dark:border-violet-500/25 p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-violet-100/90 dark:bg-violet-500/20 border border-violet-300/70 dark:border-violet-400/30 text-violet-text flex items-center justify-center shrink-0">
                <AppIcon name="solar:gamepad-bold-duotone" size={20} />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold text-violet-700/80 dark:text-violet-300/90 block">
                  Mode Arena
                </span>
                <span className="font-heading text-base font-bold text-text-primary block truncate">
                  {lobbyMiniGamesEnabled ? '13 Mini-Game' : 'Kartu 2D'}
                </span>
              </div>
            </div>
          </div>

          {/* Sakelar Mini-Game 13 Mode */}
          <div className="rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-violet-soft border border-violet/30 text-violet-text flex items-center justify-center shrink-0">
                <AppIcon name="solar:gamepad-bold-duotone" size={19} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-text-primary">
                  Tantangan Mini-Game Interaktif (13 Mode)
                </p>
                <p className="text-[11px] text-text-secondary">
                  {lobbyMiniGamesEnabled
                    ? 'Aktif — soal PG & Esai disajikan dalam bentuk mini-game seru'
                    : 'Nonaktif — tampilkan soal dalam format kartu pilihan cepat'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggleMiniGames}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer shrink-0 ${
                lobbyMiniGamesEnabled
                  ? 'bg-violet text-white border-violet-lip'
                  : 'bg-surface border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary'
              }`}
            >
              {lobbyMiniGamesEnabled ? 'Mini-Game: AKTIF' : 'Mini-Game: MATI'}
            </button>
          </div>

          {/* Tombol Tactile 3D Mulai Bermain */}
          <button
            type="button"
            onClick={onStartQuiz}
            className="w-full py-4 px-6 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white font-heading font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all duration-150 ease-out cursor-pointer shadow-sm"
          >
            <AppIcon name="solar:play-bold-duotone" size={20} />
            <span>Mulai Bermain Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
