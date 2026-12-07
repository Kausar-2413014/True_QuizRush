'use client';

import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Gamepad2,
  Maximize2,
  Play,
} from 'lucide-react';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { formatSchoolLevel } from '@/app/lib/school-level';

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

          <span className="px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-xs font-black tracking-wider">
            KODE: {quiz.gameCode}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                isLatihan
                  ? 'bg-cyan-500/15 border-cyan-400/45 text-cyan-300'
                  : 'bg-purple-500/20 border-purple-400/50 text-purple-300'
              }`}
            >
              {isLatihan ? (
                <BookOpen className="w-3.5 h-3.5" />
              ) : (
                <ClipboardCheck className="w-3.5 h-3.5" />
              )}
              QUIZ {quiz.mode.toUpperCase()}
            </span>

            {isLatihan && (
              <button
                type="button"
                onClick={onToggleMiniGames}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold border transition-all cursor-pointer ${
                  lobbyMiniGamesEnabled
                    ? 'bg-purple-500/25 border-purple-400 text-purple-200 shadow-[0_0_12px_rgba(168,85,247,0.3)]'
                    : 'bg-white/5 border-white/15 text-gray-400 hover:text-white'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>
                  Mini-Game (13 Mode):{' '}
                  {lobbyMiniGamesEnabled ? 'AKTIF' : 'NONAKTIF'}
                </span>
              </button>
            )}
          </div>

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

        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
            <span className="text-gray-400 block">Jumlah Soal</span>
            <span className="text-base font-black text-white">
              {quiz.questions.length} Soal
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
            <span className="text-gray-400 block">Waktu</span>
            <span className="text-base font-black text-cyan-300">
              {isLatihan
                ? quiz.latihanSettings?.timeMode === 'per_question'
                  ? 'Per Soal'
                  : `${quiz.latihanSettings?.totalQuizMinutes} Menit`
                : `${quiz.ulanganSettings?.totalQuizMinutes} Menit`}
            </span>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#0b0920] border border-white/10">
            <span className="text-gray-400 block">
              {isClassExamMode ? 'Batas Pengerjaan' : 'Mode Arena'}
            </span>
            <span className="text-base font-black text-amber-300">
              {isClassExamMode
                ? '1 Kali'
                : isLatihan
                ? lobbyMiniGamesEnabled
                  ? '13 Mini-Game'
                  : '12 Buff Cards'
                : 'Fullscreen CBT'}
            </span>
          </div>
        </div>

        {!isLatihan && (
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
              berakhir dengan <strong className="text-rose-300">nilai 0</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onStartQuiz}
          className="w-full py-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>
            {isLatihan
              ? 'Mulai Bermain Sekarang'
              : 'Mulai Ujian (Mode Fullscreen)'}
          </span>
        </button>
      </div>
    </div>
  );
}
