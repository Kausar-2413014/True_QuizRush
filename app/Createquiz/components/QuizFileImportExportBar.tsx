'use client';

import React, { useRef, useState, ChangeEvent, DragEvent } from 'react';
import {
  FileUp,
  FileDown,
  FileSpreadsheet,
  FileCode2,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Replace,
  X,
} from 'lucide-react';
import { QuizQuestion } from '../types';
import {
  downloadCsvTemplate,
  downloadQrQuizTemplate,
  exportQuestionsToCsv,
  exportQuestionsToQrQuiz,
  parseImportedQuizFile,
} from '../utils/quizFileTransfer';

interface QuizFileImportExportBarProps {
  questions: QuizQuestion[];
  quizTitle: string;
  quizSubject: string;
  defaultQuestionSeconds: number;
  onImportAppend: (imported: QuizQuestion[], meta?: { title?: string; subject?: string }) => void;
  onImportReplace: (imported: QuizQuestion[], meta?: { title?: string; subject?: string }) => void;
}

export default function QuizFileImportExportBar({
  questions,
  quizTitle,
  quizSubject,
  defaultQuestionSeconds,
  onImportAppend,
  onImportReplace,
}: QuizFileImportExportBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stagedImport, setStagedImport] = useState<{
    fileName: string;
    questions: QuizQuestion[];
    sourceTitle?: string;
    sourceSubject?: string;
  } | null>(null);

  const processSelectedFile = async (file: File) => {
    setErrorMsg(null);
    try {
      const result = await parseImportedQuizFile(file, defaultQuestionSeconds);
      setStagedImport({
        fileName: file.name,
        questions: result.questions,
        sourceTitle: result.sourceTitle,
        sourceSubject: result.sourceSubject,
      });
    } catch (err) {
      setStagedImport(null);
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal membaca file soal.'
      );
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processSelectedFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processSelectedFile(file);
    }
  };

  const pgCount = stagedImport
    ? stagedImport.questions.filter((q) => q.type === 'PG').length
    : 0;
  const esaiCount = stagedImport
    ? stagedImport.questions.filter((q) => q.type === 'Esai').length
    : 0;

  return (
    <div className="rounded-3xl bg-[#151c36]/95 backdrop-blur-md border border-cyan-500/30 p-5 shadow-[0_0_25px_rgba(0,195,255,0.1)] space-y-4">
      {/* Baris Header & Tombol Template / Export */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-extrabold text-white flex items-center gap-2">
            <FileUp className="w-4 h-4 text-cyan-400" />
            <span>Impor & Ekspor File Khusus Soal</span>
          </h2>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Masukkan bank soal sekaligus dari file{' '}
            <strong className="text-cyan-300">.qrquiz</strong> atau{' '}
            <strong className="text-emerald-300">.csv</strong> (Excel)
          </p>
        </div>

        {/* Tombol Unduh Template & Ekspor Soal */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => downloadQrQuizTemplate(defaultQuestionSeconds)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b1026] hover:bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 text-[11px] font-bold transition-all cursor-pointer"
            title="Unduh contoh file khusus .qrquiz"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Template .qrquiz</span>
          </button>

          <button
            type="button"
            onClick={() => downloadCsvTemplate(defaultQuestionSeconds)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b1026] hover:bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold transition-all cursor-pointer"
            title="Unduh template Excel .csv"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Template .csv</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportQuestionsToQrQuiz(questions, {
                title: quizTitle,
                subject: quizSubject,
              })
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/40 text-purple-200 text-[11px] font-bold transition-all cursor-pointer"
            title="Simpan semua soal di layar menjadi file .qrquiz"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export .qrquiz</span>
          </button>

          <button
            type="button"
            onClick={() =>
              exportQuestionsToCsv(questions, quizTitle || 'bank-soal-quizrush')
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-gray-200 text-[11px] font-bold transition-all cursor-pointer"
            title="Simpan semua soal di layar menjadi file .csv"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Export .csv</span>
          </button>
        </div>
      </div>

      {/* Dropzone Unggah File Khusus */}
      {!stagedImport && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`rounded-2xl border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-cyan-400 bg-cyan-500/15'
              : 'border-cyan-500/30 bg-[#0b1026]/80 hover:border-cyan-400/70 hover:bg-cyan-500/5'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".qrquiz,.json,.csv"
            onChange={handleFileChange}
            className="hidden"
          />
          <p className="text-xs font-bold text-cyan-200">
            Klik untuk memilih file khusus atau seret file ke area ini
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Mendukung format <span className="text-cyan-300 font-semibold">.qrquiz</span>,{' '}
            <span className="text-cyan-300 font-semibold">.json</span>, dan{' '}
            <span className="text-emerald-300 font-semibold">.csv</span>
          </p>
        </div>
      )}

      {/* Pesan Error Validasi File */}
      {errorMsg && (
        <div className="flex items-start justify-between gap-2 p-3 rounded-2xl bg-rose-500/15 border border-rose-400/45 text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-rose-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pratinjau Hasil Baca File & Pilihan Metode Masuk ke Editor */}
      {stagedImport && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-400/40 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-extrabold text-white">
                  File siap diimpor: {stagedImport.fileName}
                </p>
                <p className="text-[11px] text-emerald-200 mt-0.5">
                  Ditemukan <strong>{stagedImport.questions.length} soal</strong>{' '}
                  ({pgCount} Pilihan Ganda, {esaiCount} Esai)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStagedImport(null)}
              className="p-1 text-gray-400 hover:text-white cursor-pointer"
              title="Batalkan impor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                onImportAppend(stagedImport.questions, {
                  title: stagedImport.sourceTitle,
                  subject: stagedImport.sourceSubject,
                });
                setStagedImport(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-500/25 hover:bg-cyan-500/35 border border-cyan-400/55 text-cyan-100 text-xs font-extrabold transition-all cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Tambahkan ke Daftar Soal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onImportReplace(stagedImport.questions, {
                  title: stagedImport.sourceTitle,
                  subject: stagedImport.sourceSubject,
                });
                setStagedImport(null);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-linear-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-extrabold transition-all cursor-pointer"
            >
              <Replace className="w-3.5 h-3.5" />
              <span>Ganti Semua Soal</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}