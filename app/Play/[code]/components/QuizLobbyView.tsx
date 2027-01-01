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
      <div className="qr-card max-w-2xl w-full rounded-2xl p-7 md:p-9 space-y-6 animate-popIn">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#112A46] hover:text-[#557392] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isClassExamMode ? 'Kembali ke Kelas' : 'Beranda'}</span>
          </button>

          <span className="px-3.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-amber-800 font-mono text-xs font-bold tracking-wider">
            KODE: {quiz.gameCode}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                isLatihan
                  ? 'bg-[#E1E8F0] border-[#C4D2E1] text-[#112A46]'
                  : 'bg-amber-50 border-amber-300 text-amber-800'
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
                className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  lobbyMiniGamesEnabled
                    ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                    : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E]'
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

          <h1 className="font-heading text-2xl md:text-3xl font-bold text-[#0A1B2E] tracking-tight">
            {quiz.title}
          </h1>
          <p className="text-xs text-[#34506D]">
            Mata Pelajaran:{' '}
            <strong className="text-[#0A1B2E]">{quiz.subject}</strong> • Jenjang{' '}
            <strong className="text-[#0A1B2E]">
              {formatSchoolLevel(quiz.schoolLevel)}
            </strong>{' '}
            • Oleh{' '}
            <strong className="text-[#112A46]">{quiz.authorName}</strong>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
            <span className="text-[#34506D] block">Jumlah Soal</span>
            <span className="font-mono-num text-base font-bold text-[#0A1B2E]">
              {quiz.questions.length} Soal
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
            <span className="text-[#34506D] block">Waktu</span>
            <span className="font-mono-num text-base font-bold text-[#112A46]">
              {isLatihan
                ? quiz.latihanSettings?.timeMode === 'per_question'
                  ? 'Per Soal'
                  : `${quiz.latihanSettings?.totalQuizMinutes} Menit`
                : `${quiz.ulanganSettings?.totalQuizMinutes} Menit`}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
            <span className="text-[#34506D] block">
              {isClassExamMode ? 'Batas Pengerjaan' : 'Mode Arena'}
            </span>
            <span className="text-base font-bold text-[#557392]">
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
          <div className="p-4 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] space-y-1.5 text-xs text-[#34506D] leading-relaxed">
            <p className="font-bold text-[#0A1B2E] flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#112A46]" />
              <span>Tata Tertib Ujian Layar Penuh &amp; Anti-Curang</span>
            </p>
            <p className="text-[#34506D]">
              Saat ujian dimulai, browser akan otomatis masuk ke mode{' '}
              <strong className="text-[#0A1B2E]">Fullscreen</strong>. Sistem
              memantau{' '}
              <strong className="text-amber-700">
                perpindahan Tab, perpindahan Desktop/Aplikasi lain, serta tombol
                ESC
              </strong>
              . Setiap pelanggaran memicu peringatan{' '}
              <strong className="text-rose-700">5 detik</strong> (maksimal{' '}
              <strong className="text-rose-700">3x pelanggaran</strong>); jika
              melampaui batas atau tidak kembali ke Fullscreen, ujian otomatis
              berakhir dengan <strong className="text-rose-700">nilai 0</strong>.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onStartQuiz}
          className="w-full py-4 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] font-bold text-sm flex items-center justify-center gap-2 transition-colors active:scale-95 cursor-pointer"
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
