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
        <div className="fixed inset-0 z-50 bg-[#0A1B2E]/95 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#112A46] border-2 border-rose-500 p-7 text-center space-y-5 shadow-[0_0_50px_rgba(244,63,94,0.4)] animate-popIn">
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
              <h2 className="text-xl font-black text-[#F2F6FB]">
                {antiCheatReason || 'Anda Keluar dari Layar Penuh!'}
              </h2>
              <p className="text-xs text-[#C4D2E1] leading-relaxed">
                Ujian wajib dikerjakan dalam mode{' '}
                <strong className="text-[#F2F6FB]">Fullscreen</strong> tanpa
                berpindah Tab atau Desktop/Aplikasi lain. Segera kembali sebelum
                waktu habis atau mencapai {maxCheatViolations}x pelanggaran,
                atau ujian akan{' '}
                <strong className="text-rose-300">
                  dihentikan otomatis dengan nilai 0
                </strong>
                .
              </p>
            </div>

            <div className="py-4 px-6 rounded-2xl bg-[#0A1B2E] border border-rose-500/40">
              <span className="text-[11px] uppercase tracking-widest text-rose-300/80 font-bold block">
                Batas Waktu Kembali
              </span>
              <span className="text-5xl font-black text-rose-400 tabular-nums">
                {fullscreenWarningSeconds}
              </span>
              <span className="text-xs text-[#A1B2C4] block mt-0.5">
                detik tersisa
              </span>
            </div>

            <button
              type="button"
              onClick={onRequestFullscreen}
              className="w-full py-3.5 rounded-2xl bg-[#F2F6FB] hover:bg-[#E1E8F0] text-[#0A1B2E] text-sm font-black inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Kembali ke Fullscreen Sekarang</span>
            </button>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI PENGUMPULAN UJIAN FORMAL */}
      {showSubmitConfirmModal && (
        <div className="fixed inset-0 z-40 bg-[#0A1B2E]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="qr-card max-w-md w-full rounded-3xl p-6 sm:p-7 space-y-5 animate-popIn">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-[#0A1B2E]">
                Konfirmasi Pengumpulan Ujian
              </h3>
              <p className="text-xs text-[#34506D] leading-relaxed">
                Pastikan seluruh jawaban telah diperiksa sebelum mengakhiri sesi
                ujian.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-300">
                <span className="text-lg font-black text-emerald-700 block">
                  {totalAnsweredUlangan}
                </span>
                <span className="text-[11px] text-emerald-800 font-semibold">
                  Sudah Diisi
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300">
                <span className="text-lg font-black text-amber-700 block">
                  {totalDoubtfulUlangan}
                </span>
                <span className="text-[11px] text-amber-800 font-semibold">
                  Ragu-ragu
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1]">
                <span className="text-lg font-black text-[#0A1B2E] block">
                  {totalUnansweredUlangan}
                </span>
                <span className="text-[11px] text-[#34506D] font-semibold">
                  Belum Diisi
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onCloseSubmitModal}
                className="px-4 py-2.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-xs font-bold text-[#0A1B2E] cursor-pointer transition-colors"
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={onConfirmSubmit}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer transition-colors"
              >
                Ya, Kumpulkan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ARENA FORMAL CBT FULL-SCREEN WORKSPACE */}
      <div className="relative z-10 flex-1 flex flex-col w-full min-h-screen px-4 sm:px-6 lg:px-8 py-4 gap-3.5">
        <header className="w-full rounded-2xl bg-[#0A1B2E] border border-[#34506D]/60 px-5 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#1B3B5A] border border-[#557392] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-6 h-6 text-[#F2F6FB]" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded bg-[#1B3B5A] border border-[#557392] text-[10px] font-bold uppercase tracking-wider text-[#E1E8F0]">
                  Ujian Resmi • CBT
                </span>
                <span className="text-xs text-[#A1B2C4] font-semibold">
                  {quiz.subject} • Jenjang {formatSchoolLevel(quiz.schoolLevel)}
                </span>
              </div>
              <h1 className="font-heading text-base sm:text-lg font-bold text-[#F2F6FB] truncate">
                {quiz.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B3B5A] border border-[#557392]/60 text-xs font-bold text-[#E1E8F0]">
              <Maximize2 className="w-3.5 h-3.5 text-[#C4D2E1]" />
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
                  ? 'bg-rose-950/90 border-rose-400 text-rose-200 animate-pulse'
                  : 'bg-[#112A46] border-[#557392] text-[#F2F6FB]'
              }`}
            >
              <Clock className="w-4 h-4 text-[#C4D2E1]" />
              <span>
                Sisa Waktu: {Math.floor(secondsLeft / 60)}:
                {String(secondsLeft % 60).padStart(2, '0')}
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenSubmitModal}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer"
            >
              Selesai Ujian
            </button>
          </div>
        </header>

        <div className="w-full h-2 rounded-full bg-[#0A1B2E] border border-[#34506D]/50 overflow-hidden shrink-0">
          <div
            className={`h-full transition-all duration-700 ease-linear ${
              timePercentage > 50
                ? 'bg-[#557392]'
                : timePercentage > 20
                ? 'bg-amber-400'
                : 'bg-rose-500'
            }`}
            style={{ width: `${timePercentage}%` }}
          />
        </div>

        <div className="flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <section className="qr-card lg:col-span-8 xl:col-span-9 rounded-2xl flex flex-col justify-between h-full">
            <div className="px-6 sm:px-8 py-4 border-b border-[#C4D2E1] flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="px-4 py-1.5 rounded-xl bg-[#112A46] text-xs sm:text-sm font-black text-[#F2F6FB]">
                  SOAL NO. {currentIdx + 1} / {quiz.questions.length}
                </span>
                <span className="px-3 py-1 rounded-lg bg-[#E1E8F0] border border-[#C4D2E1] text-xs font-semibold text-[#34506D]">
                  {currentQ.type === 'PG' ? 'Pilihan Ganda' : 'Uraian / Esai'}
                </span>
              </div>

              <div>
                {doubtfulIds[currentQ.id] ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-50 border border-amber-300 text-xs font-bold text-amber-800">
                    <Flag className="w-3.5 h-3.5" /> Ditandai Ragu-ragu
                  </span>
                ) : isQuestionAnswered(currentQ) ? (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-300 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Diisi
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-xs font-semibold text-[#557392]">
                    Belum Diisi
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="text-lg sm:text-xl md:text-2xl font-semibold text-[#0A1B2E] leading-relaxed whitespace-pre-line select-none">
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
                            ? 'bg-[#E1E8F0] border-[#112A46] ring-1 ring-[#112A46] text-[#0A1B2E]'
                            : 'bg-white border-[#C4D2E1] text-[#0A1B2E] hover:border-[#557392] hover:bg-[#E1E8F0]/55'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 rounded-xl border text-sm font-black flex items-center justify-center shrink-0 transition-colors ${
                            isSelected
                              ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                              : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]'
                          }`}
                        >
                          {letter}
                        </span>

                        <span className="text-base sm:text-lg font-medium leading-snug flex-1">
                          {opt}
                        </span>

                        {isSelected && (
                          <CheckCircle2 className="w-5 h-5 text-[#112A46] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex-1 flex flex-col gap-2.5">
                  <label className="block text-xs sm:text-sm font-bold text-[#34506D]">
                    Lembar Jawaban Uraian:
                  </label>
                  <textarea
                    value={essayAnswers[currentQ.id] || ''}
                    onChange={(e) => onChangeEssay(currentQ.id, e.target.value)}
                    placeholder="Tuliskan jawaban uraian Anda dengan jelas dan lengkap..."
                    className="w-full flex-1 min-h-56 p-5 rounded-2xl bg-white border border-[#C4D2E1] focus:border-[#557392] text-base sm:text-lg text-[#0A1B2E] placeholder:text-[#7A8CA6] leading-relaxed focus:outline-none resize-none"
                  />
                </div>
              )}
            </div>

            <div className="px-6 sm:px-8 py-4 border-t border-[#C4D2E1] bg-[#E1E8F0] rounded-b-2xl flex flex-wrap items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => onNavigateQuestion(Math.max(0, currentIdx - 1))}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-[#F2F6FB] border border-[#C4D2E1] text-xs sm:text-sm font-bold text-[#0A1B2E] disabled:opacity-40 cursor-pointer transition-colors"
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
                      ? 'bg-amber-100 border-amber-400 text-amber-900'
                      : 'bg-white border-[#C4D2E1] text-[#34506D] hover:border-amber-400'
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
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs sm:text-sm font-extrabold disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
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
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black cursor-pointer transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kumpulkan Ujian</span>
                </button>
              )}
            </div>
          </section>

          <aside className="qr-card lg:col-span-4 xl:col-span-3 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5 h-full">
            <div className="flex flex-col gap-4 flex-1 min-h-0">
              <div className="flex items-center justify-between border-b border-[#C4D2E1] pb-3.5 shrink-0">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-[#112A46]" />
                  <h2 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#0A1B2E]">
                    Navigasi Soal
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-xs font-extrabold text-emerald-800 tabular-nums">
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
                    'bg-white border-[#C4D2E1] text-[#34506D] hover:border-[#557392] hover:bg-[#E1E8F0]';
                  if (isCurrent) {
                    tileStyle =
                      'bg-[#112A46] border-[#112A46] text-[#F2F6FB] shadow-sm';
                  } else if (isJumpLocked) {
                    tileStyle =
                      'bg-[#E1E8F0] border-[#C4D2E1] text-[#7A8CA6] opacity-60 cursor-not-allowed';
                  } else if (isDoubtful) {
                    tileStyle =
                      'bg-amber-50 border-amber-400 text-amber-800 hover:bg-amber-100';
                  } else if (isFilled) {
                    tileStyle =
                      'bg-emerald-50 border-emerald-400 text-emerald-800 hover:bg-emerald-100';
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

            <div className="pt-4 border-t border-[#C4D2E1] space-y-4 shrink-0">
              <div className="space-y-2">
                <p className="font-bold text-[#34506D] uppercase tracking-wider text-[10px]">
                  Keterangan Warna Nomor:
                </p>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                    <span className="w-3.5 h-3.5 rounded bg-[#112A46] border border-[#112A46] shrink-0" />
                    <span className="text-[#0A1B2E] font-bold truncate">
                      Aktif ({currentIdx + 1})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                    <span className="w-3.5 h-3.5 rounded bg-emerald-50 border border-emerald-400 shrink-0" />
                    <span className="text-emerald-800 font-semibold truncate">
                      Diisi ({totalAnsweredUlangan})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                    <span className="w-3.5 h-3.5 rounded bg-amber-50 border border-amber-400 shrink-0" />
                    <span className="text-amber-800 font-semibold truncate">
                      Ragu ({totalDoubtfulUlangan})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 p-2 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
                    <span className="w-3.5 h-3.5 rounded bg-white border border-[#C4D2E1] shrink-0" />
                    <span className="text-[#34506D] font-semibold truncate">
                      Kosong ({totalUnansweredUlangan})
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenSubmitModal}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black transition-colors cursor-pointer"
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
