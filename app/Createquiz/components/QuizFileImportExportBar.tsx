'use client';

import React, { useRef, useState, ChangeEvent, DragEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
  ChevronDown,
} from 'lucide-react';
import { QuizQuestion } from '../types';
import {
  ExportQuizMeta,
  ImportedQuizMetadata,
  downloadCsvTemplate,
  downloadQrQuizTemplate,
  exportQuestionsToCsv,
  exportQuestionsToQrQuiz,
  parseImportedQuizFile,
} from '../utils/quizFileTransfer';
import { getQuizBannerPreset } from '@/app/lib/quiz-banners';

interface QuizFileImportExportBarProps {
  questions: QuizQuestion[];
  quizTitle: string;
  quizSubject: string;
  defaultQuestionSeconds: number;
  exportMeta?: ExportQuizMeta;
  onImportAppend: (
    imported: QuizQuestion[],
    meta?: ImportedQuizMetadata,
  ) => void;
  onImportReplace: (
    imported: QuizQuestion[],
    meta?: ImportedQuizMetadata,
  ) => void;
}

export default function QuizFileImportExportBar({
  questions,
  quizTitle,
  quizSubject,
  defaultQuestionSeconds,
  exportMeta,
  onImportAppend,
  onImportReplace,
}: QuizFileImportExportBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const [expanded, setExpanded] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stagedImport, setStagedImport] = useState<{
    fileName: string;
    questions: QuizQuestion[];
    meta: ImportedQuizMetadata;
  } | null>(null);

  const processSelectedFile = async (file: File) => {
    setErrorMsg(null);
    setExpanded(true);
    try {
      const result = await parseImportedQuizFile(file, defaultQuestionSeconds);
      setStagedImport({
        fileName: file.name,
        questions: result.questions,
        meta: result.meta,
      });
    } catch (err) {
      setStagedImport(null);
      setErrorMsg(
        err instanceof Error ? err.message : 'Gagal membaca file soal.',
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

  const stagedBannerLabel = stagedImport?.meta.banner
    ? getQuizBannerPreset(stagedImport.meta.banner)?.label || 'Banner Kustom'
    : 'Tanpa Banner';

  return (
    <div className="rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200">
      {/* Collapsible Header */}
      <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex items-center gap-3 min-w-0 text-left cursor-pointer group flex-1"
        >
          <div className="w-9 h-9 rounded-xl bg-accent-soft border border-accent/30 text-accent-text flex items-center justify-center shrink-0">
            <FileUp className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading text-sm font-bold text-text-primary group-hover:text-accent-text transition-colors">
                Impor &amp; Ekspor Soal (.qrquiz v2 / .csv)
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-inset border border-slate-300 dark:border-border-subtle text-[10px] font-mono font-bold text-text-secondary">
                v2.0
              </span>
            </div>
            <p className="text-[11px] text-text-secondary truncate mt-0.5">
              Unduh template, ekspor konfigurasi lengkap + banner, atau impor bank soal
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setExpanded(true);
              fileInputRef.current?.click();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent-soft hover:bg-accent/20 border border-accent/35 text-accent-text text-[11px] font-bold transition-colors cursor-pointer"
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>Impor File</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={
              expanded
                ? 'Sembunyikan panel impor ekspor'
                : 'Tampilkan panel impor ekspor'
            }
            className="p-2 rounded-xl bg-inset hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".qrquiz,.json,.csv"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Expandable Body */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="import-export-body"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { height: 0, opacity: 0 }
            }
            animate={{ height: 'auto', opacity: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { height: 0, opacity: 0 }
            }
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-3 border-t border-slate-200 dark:border-border-subtle space-y-4">
              {/* Tombol Template & Export */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadQrQuizTemplate(defaultQuestionSeconds)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset hover:bg-accent-soft border-[1.5px] border-slate-300 dark:border-border-subtle hover:border-accent/50 text-accent-text text-[11px] font-bold transition-all cursor-pointer"
                  title="Unduh contoh file khusus .qrquiz v2.0 (dengan visibility & banner)"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Template .qrquiz v2</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadCsvTemplate(defaultQuestionSeconds)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset hover:bg-success-soft border-[1.5px] border-slate-300 dark:border-border-subtle hover:border-success/50 text-success-text text-[11px] font-bold transition-all cursor-pointer"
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
                      ...exportMeta,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-soft hover:bg-violet/20 border border-violet/35 text-violet-text text-[11px] font-bold transition-all cursor-pointer"
                  title="Ekspor seluruh soal, visibilitas, banner, & pengaturan ke .qrquiz v2"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Export .qrquiz</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    exportQuestionsToCsv(
                      questions,
                      quizTitle || 'bank-soal-quizrush',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-text-primary text-[11px] font-bold transition-all cursor-pointer"
                  title="Simpan semua soal di layar menjadi file .csv"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Export .csv</span>
                </button>
              </div>

              {/* Dropzone */}
              {!stagedImport && (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`rounded-xl border-2 border-dashed p-4 text-center cursor-pointer transition-all ${
                    isDragging
                      ? 'border-accent bg-accent-soft'
                      : 'border-slate-300 dark:border-border-subtle bg-inset hover:border-accent/60 hover:bg-elevated'
                  }`}
                >
                  <p className="text-xs font-bold text-text-primary">
                    Klik untuk memilih file atau seret file ke area ini
                  </p>
                  <p className="text-[11px] text-text-secondary mt-1">
                    Mendukung{' '}
                    <span className="text-accent-text font-semibold">
                      .qrquiz (v1 &amp; v2)
                    </span>
                    ,{' '}
                    <span className="text-violet-text font-semibold">.json</span>,
                    dan{' '}
                    <span className="text-success-text font-semibold">.csv</span>
                  </p>
                </div>
              )}

              {/* Error */}
              {errorMsg && (
                <div className="flex items-start justify-between gap-2 p-3 rounded-xl bg-danger-soft border border-danger/35 text-xs text-danger-text font-semibold">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setErrorMsg(null)}
                    className="hover:opacity-75 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Staged Import Preview */}
              {stagedImport && (
                <div className="p-4 rounded-xl bg-emerald-50/90 dark:bg-emerald-500/10 border-[1.5px] border-emerald-400/70 dark:border-emerald-500/35 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-success-text shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-text-primary">
                          File siap diimpor: {stagedImport.fileName}
                        </p>
                        <p className="text-[11px] text-success-text font-semibold tabular-nums">
                          {stagedImport.questions.length} soal ({pgCount} PG,{' '}
                          {esaiCount} Esai) · Skema{' '}
                          {stagedImport.meta.schemaVersion} ·{' '}
                          {stagedImport.meta.visibility === 'PRIVATE'
                            ? 'Private (Token)'
                            : 'Public'}{' '}
                          · {stagedBannerLabel}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setStagedImport(null)}
                      className="p-1 text-text-secondary hover:text-text-primary cursor-pointer"
                      title="Batalkan impor"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onImportAppend(
                          stagedImport.questions,
                          stagedImport.meta,
                        );
                        setStagedImport(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent hover:bg-accent-hover border-b-[3px] border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold transition-all cursor-pointer"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Tambahkan ke Daftar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onImportReplace(
                          stagedImport.questions,
                          stagedImport.meta,
                        );
                        setStagedImport(null);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-success hover:bg-success-hover border-b-[3px] border-success-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs font-bold transition-all cursor-pointer"
                    >
                      <Replace className="w-3.5 h-3.5" />
                      <span>Ganti Semua Soal &amp; Pengaturan</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
