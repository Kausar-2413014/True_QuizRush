'use client';

import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Flag,
  LayoutGrid,
  Maximize2,
} from 'lucide-react';
import { CreatedQuizRecord, QuizQuestion } from '@/app/Createquiz/types';
import { formatSchoolLevel } from '@/app/lib/school-level';
import QuestionImageViewer from '@/app/components/QuestionImageViewer';

interface UlanganArenaViewProps {
  quiz: CreatedQuizRecord;
  currentQ: QuizQuestion;
  currentIdx: number;
  secondsLeft: number;
  timePercentage: number;
  pgAnswers: Record<string, number>;
  essayAnswers: Record<string, string>;
  doubtfulIds: Record<string, boolean>;
  fullscreenWarningSeconds: number | null;
  antiCheatReason: string;
  cheatViolations: number;
  maxCheatViolations: number;
  showSubmitConfirmModal: boolean;
  totalAnsweredUlangan: number;
  totalDoubtfulUlangan: number;
  totalUnansweredUlangan: number;
  isQuestionAnswered: (q: QuizQuestion) => boolean;
  onSelectPg: (qId: string, optIdx: number) => void;
  onChangeEssay: (qId: string, val: string) => void;
  onToggleDoubtful: (qId: string) => void;
  onNavigateQuestion: (idx: number) => void;
  onRequestFullscreen: () => void;
  onOpenSubmitModal: () => void;
  onCloseSubmitModal: () => void;
  onConfirmSubmit: () => void;
}

export default function UlanganArenaView({
  quiz,
  currentQ,
  currentIdx,
  secondsLeft,
  timePercentage,
  pgAnswers,
  essayAnswers,
  doubtfulIds,
  fullscreenWarningSeconds,
  antiCheatReason,
  cheatViolations,
  maxCheatViolations,
  showSubmitConfirmModal,
  totalAnsweredUlangan,
  totalDoubtfulUlangan,
  totalUnansweredUlangan,
  isQuestionAnswered,
  onSelectPg,
  onChangeEssay,
  onToggleDoubtful,
  onNavigateQuestion,
  onRequestFullscreen,
  onOpenSubmitModal,
  onCloseSubmitModal,
  onConfirmSubmit,
}: UlanganArenaViewProps) {
  return (
    <>
      {/* MODAL PERINGATAN FULLSCREEN 5 DETIK */}
      {fullscreenWarningSeconds !== null && (
        <div className="fixed inset-0 z-50 bg-[#070517]/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#151238] border-2 border-rose-500 p-7 text-center space-y-5 shadow-[0_0_50px_rgba(244,63,94,0.45)] animate-popIn">
            <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-400/60 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-9 h-9 text-rose-400 animate-pulse" />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="inline-block px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-[11px] font-black uppercase tracking-wider text-rose-200">
                  Peringatan Pengawas Ujian
                </span>
                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/50 text-[11px] font-black text-amber-200">
                  Pelanggaran {cheatViolations} / {maxCheatViolations}
                </span>
              </div>
              <h2 className="text-xl font-black text-white">
                {antiCheatReason || 'Anda Keluar dari Layar Penuh!'}
              </h2>
              <p className="text-xs text-gray-300 leading-relaxed">
                Ujian wajib dikerjakan dalam mode{' '}
                <strong className="text-white">Fullscreen</strong> tanpa
                berpindah Tab atau Desktop/Aplikasi lain. Segera kembali sebelum
                waktu habis atau mencapai {maxCheatViolations}x pelanggaran,
                atau ujian akan{' '}
                <strong className="text-rose-300">
                  dihentikan otomatis dengan nilai 0
                </strong>
                .
              </p>
            </div>

            <div className="py-4 px-6 rounded-2xl bg-[#0b0920] border border-rose-500/40">
              <span className="text-[11px] uppercase tracking-widest text-rose-300/80 font-bold block">
                Batas Waktu Kembali
              </span>
              <span className="text-5xl font-black text-rose-400 tabular-nums">
                {fullscreenWarningSeconds}
              </span>
              <span className="text-xs text-gray-400 block mt-0.5">
                detik tersisa
              </span>
            </div>

            <button
              type="button"
              onClick={onRequestFullscreen}
              className="w-full py-3.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-sm font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Kembali ke Fullscreen Sekarang</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI PENGUMPULAN UJIAN FORMAL */}
      {showSubmitConfirmModal && (
        <div className="fixed inset-0 z-40 bg-[#070517]/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#131033] border border-indigo-400/45 p-6 sm:p-7 space-y-5 animate-popIn">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-white">
                Konfirmasi Pengumpulan Ujian
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed">
                Pastikan seluruh jawaban telah diperiksa sebelum mengakhiri sesi
                ujian.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/40">
                <span className="text-lg font-black text-emerald-300 block">
                  {totalAnsweredUlangan}
                </span>
                <span className="text-[11px] text-emerald-200/80 font-semibold">
                  Sudah Diisi
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-400/15 border border-amber-400/40">
                <span className="text-lg font-black text-amber-300 block">
                  {totalDoubtfulUlangan}
                </span>
                <span className="text-[11px] text-amber-200/80 font-semibold">
                  Ragu-ragu
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-white/5 border border-white/15">
                <span className="text-lg font-black text-gray-200 block">
                  {totalUnansweredUlangan}
                </span>
                <span className="text-[11px] text-gray-400 font-semibold">
                  Belum Diisi
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCloseSubmitModal}
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-gray-200 cursor-pointer"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={onConfirmSubmit}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs font-black cursor-pointer"
              >
                Ya, Kumpulkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ARENA FORMAL CBT FULL-SCREEN WORKSPACE */}
      <div className="relative z-10 flex-1 flex flex-col w-full min-h-screen px-4 sm:px-6 lg:px-8 py-4 gap-3.5">
        <header className="w-full rounded-2xl bg-[#131033]/95 backdrop-blur-md border border-indigo-400/35 px-5 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-400/45 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-6 h-6 text-purple-300" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-purple-500/20 border border-purple-400/40 text-[10px] font-extrabold uppercase tracking-wider text-purple-200">
                  Ujian Resmi • CBT
                </span>
                <span className="text-xs text-gray-300 font-semibold">
                  {quiz.subject} • Jenjang {formatSchoolLevel(quiz.schoolLevel)}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-white truncate">
                {quiz.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/10 border border-cyan-400/35 text-xs font-bold text-cyan-200">
              <Maximize2 className="w-3.5 h-3.5 text-cyan-300" />
              <span>
                Fullscreen &amp; Anti-Curang
                {cheatViolations > 0
                  ? ` (${cheatViolations}/${maxCheatViolations})`
                  : ''}
              </span>
            </span>

            <div
              className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center gap-2 tabular-nums ${
                secondsLeft <= 60
                  ? 'bg-rose-950/80 border-rose-400 text-rose-200 animate-pulse'
                  : 'bg-[#0b0920] border-indigo-400/40 text-white'
              }`}
            >
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>
                Sisa Waktu: {Math.floor(secondsLeft / 60)}:
                {String(secondsLeft % 60).padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs sm:text-sm font-black transition-colors cursor-pointer"
            >
              Selesai Ujian
            </button>
          </div>
        </header>

        <div className="w-full h-2 rounded-full bg-[#09071c] border border-white/10 overflow-hidden shrink-0">
          <div
            className={`h-full transition-all duration-700 ease-linear ${
              timePercentage > 50
                ? 'bg-cyan-400'
                : timePercentage > 20
                ? 'bg-amber-400'
                : 'bg-rose-500'
            }`}
            style={{ width: `${timePercentage}%` }}
          />
        </div>

        <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <section className="lg:col-span-8 xl:col-span-9 rounded-3xl bg-[#131033]/95 backdrop-blur-md border border-indigo-400/35 flex flex-col justify-between h-full">
            <div className="px-6 sm:px-8 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="px-4 py-1.5 rounded-xl bg-blue-600/25 border border-blue-400/60 text-xs sm:text-sm font-black text-blue-200">
                  SOAL NO. {currentIdx + 1} / {quiz.questions.length}
                </span>
                <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-semibold text-gray-300">
                  {currentQ.type === 'PG' ? 'Pilihan Ganda' : 'Uraian / Esai'}
                </span>
              </div>

              <div>
                {doubtfulIds[currentQ.id] ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-xs font-bold text-amber-200">
                    <Flag className="w-3.5 h-3.5" /> Ditandai Ragu-ragu
                  </span>
                ) : isQuestionAnswered(currentQ) ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-xs font-bold text-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Diisi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-semibold text-gray-400">
                    Belum Diisi
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-lg sm:text-xl md:text-2xl font-semibold text-white leading-relaxed whitespace-pre-line select-none">
                  {currentQ.prompt}
                </div>

                {currentQ.imageUrl && (
                  <div className="flex justify-start">
                    <QuestionImageViewer
                      imageUrl={currentQ.imageUrl}
                      alt={`Gambar Soal ${currentIdx + 1}`}
                    />
                  </div>
                )}
              </div>

              {currentQ.type === 'PG' ? (
                <div className="grid grid-cols-1 gap-3.5 my-auto select-none">
                  {currentQ.options.map((opt, optIdx) => {
                    const letter = ['A', 'B', 'C', 'D'][optIdx] || 'A';
                    const isSelected = pgAnswers[currentQ.id] === optIdx;

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => onSelectPg(currentQ.id, optIdx)}
                        className={`w-full p-4 sm:p-5 rounded-2xl border text-left flex items-center gap-4 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600/20 border-blue-400 text-white shadow-[0_0_24px_rgba(59,130,246,0.2)]'
                            : 'bg-[#0b0920]/90 border-white/15 text-gray-200 hover:border-indigo-400/55 hover:bg-[#181442]'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-xl border text-sm font-black flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-blue-500 border-blue-300 text-white'
                              : 'bg-white/5 border-white/20 text-gray-300'
                          }`}
                        >
                          {letter}
                        </span>

                        <span className="text-base sm:text-lg font-medium leading-snug flex-1">
                          {opt}
                        </span>

                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-blue-300 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex-1 flex flex-col gap-2.5">
                  <label className="block text-xs sm:text-sm font-bold text-gray-300">
                    Lembar Jawaban Uraian:
                  </label>
                  <textarea
                    value={essayAnswers[currentQ.id] || ''}
                    onChange={(e) => onChangeEssay(currentQ.id, e.target.value)}
                    placeholder="Tuliskan jawaban uraian Anda dengan jelas dan lengkap..."
                    className="w-full flex-1 min-h-56 p-5 rounded-2xl bg-[#0b0920] border border-indigo-400/35 focus:border-blue-400 text-base sm:text-lg text-white leading-relaxed focus:outline-none resize-none"
                  />
                </div>
              )}
            </div>

            <div className="px-6 sm:px-8 py-4 border-t border-white/10 bg-[#0e0b29]/75 rounded-b-3xl flex flex-wrap items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => onNavigateQuestion(Math.max(0, currentIdx - 1))}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-bold text-gray-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Soal Sebelumnya</span>
              </button>

              {quiz.ulanganSettings?.allowDoubtfulMark !== false && (
                <button
                  type="button"
                  onClick={() => onToggleDoubtful(currentQ.id)}
                  className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                    doubtfulIds[currentQ.id]
                      ? 'bg-amber-400/25 border-amber-400 text-amber-200'
                      : 'bg-[#0b0920] border-white/20 text-gray-300 hover:border-amber-400/50'
                  }`}
                >
                  <Flag className="w-4 h-4" />
                  <span>
                    {doubtfulIds[currentQ.id]
                      ? 'Ragu-ragu (Aktif)'
                      : 'Tandai Ragu-ragu'}
                  </span>
                </button>
              )}

              {currentIdx + 1 < quiz.questions.length ? (
                (() => {
                  const allowSkip =
                    quiz.ulanganSettings?.allowSkipQuestion !== false;
                  const nextDisabled = !allowSkip && !isQuestionAnswered(currentQ);
                  return (
                    <button
                      type="button"
                      disabled={nextDisabled}
                      title={
                        nextDisabled
                          ? 'Jawab soal ini terlebih dahulu (mode tidak boleh melewati soal)'
                          : 'Lanjut ke soal berikutnya'
                      }
                      onClick={() => onNavigateQuestion(currentIdx + 1)}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600/30 hover:bg-blue-600/45 border border-blue-400/60 text-blue-100 text-xs sm:text-sm font-extrabold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <span>Soal Selanjutnya</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  );
                })()
              ) : (
                <button
                  type="button"
                  onClick={onOpenSubmitModal}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs sm:text-sm font-black cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kumpulkan Ujian</span>
                </button>
              )}
            </div>
          </section>

          <aside className="lg:col-span-4 xl:col-span-3 rounded-3xl bg-[#131033]/95 backdrop-blur-md border border-indigo-400/35 p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
            <div className="flex flex-col gap-4 flex-1 min-h-0">
              <div className="flex items-center justify-between border-b border-white/10 pb-3.5 shrink-0">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-blue-400" />
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white">
                    Navigasi Soal
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-xs font-extrabold text-emerald-300 tabular-nums">
                  {totalAnsweredUlangan} / {quiz.questions.length} Diisi
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5 content-start flex-1 overflow-y-auto pr-1 cbt-nav-scroll">
                {quiz.questions.map((qItem, idx) => {
                  const isCurrent = idx === currentIdx;
                  const isDoubtful = Boolean(doubtfulIds[qItem.id]);
                  const isFilled = isQuestionAnswered(qItem);
                  const allowSkip =
                    quiz.ulanganSettings?.allowSkipQuestion !== false;
                  const isJumpLocked =
                    !allowSkip &&
                    idx > currentIdx &&
                    quiz.questions
                      .slice(0, idx)
                      .some((prevQ) => !isQuestionAnswered(prevQ));

                  let tileStyle =
                    'bg-transparent border-white/20 text-gray-300 hover:border-white/50 hover:bg-white/5';
                  if (isCurrent) {
                    tileStyle =
                      'bg-blue-600 border-blue-300 text-white shadow-[0_0_16px_rgba(37,99,235,0.6)]';
                  } else if (isJumpLocked) {
                    tileStyle =
                      'bg-[#0b0920]/60 border-white/10 text-gray-600 opacity-50 cursor-not-allowed';
                  } else if (isDoubtful) {
                    tileStyle =
                      'bg-amber-400/25 border-amber-400 text-amber-200 hover:bg-amber-400/35';
                  } else if (isFilled) {
                    tileStyle =
                      'bg-emerald-500/25 border-emerald-400 text-emerald-200 hover:bg-emerald-500/35';
                  }

                  return (
                    <button
                      key={qItem.id}
                      type="button"
                      disabled={isJumpLocked}
                      onClick={() => onNavigateQuestion(idx)}
                      title={`Soal ${idx + 1} — ${
                        isCurrent
                          ? 'Sedang Dibuka'
                          : isJumpLocked
                          ? 'Terkunci (Jawab soal sebelumnya terlebih dahulu)'
                          : isDoubtful
                          ? 'Ragu-ragu'
                          : isFilled
                          ? 'Sudah Diisi'
                          : 'Belum Diisi'
                      }`}
                      className={`h-11 rounded-xl border text-xs sm:text-sm font-extrabold flex items-center justify-center transition-all tabular-nums ${
                        isJumpLocked ? '' : 'cursor-pointer'
                      } ${tileStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-4 shrink-0">
              <div className="space-y-2">
                <p className="font-bold text-gray-400 uppercase tracking-wider text-[10px]">
                  Keterangan Warna Nomor:
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                    <span className="w-3.5 h-3.5 rounded bg-blue-600 border border-blue-300 shrink-0" />
                    <span className="text-blue-200 font-bold truncate">
                      Aktif ({currentIdx + 1})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                    <span className="w-3.5 h-3.5 rounded bg-emerald-500/25 border border-emerald-400 shrink-0" />
                    <span className="text-emerald-200 font-semibold truncate">
                      Diisi ({totalAnsweredUlangan})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                    <span className="w-3.5 h-3.5 rounded bg-amber-400/25 border border-amber-400 shrink-0" />
                    <span className="text-amber-200 font-semibold truncate">
                      Ragu ({totalDoubtfulUlangan})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#0b0920]/70 border border-white/10">
                    <span className="w-3.5 h-3.5 rounded bg-transparent border border-white/25 shrink-0" />
                    <span className="text-gray-300 font-semibold truncate">
                      Kosong ({totalUnansweredUlangan})
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenSubmitModal}
                className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-[#071324] text-xs sm:text-sm font-black transition-colors cursor-pointer"
              >
                Kumpulkan Jawaban Ujian
              </button>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
