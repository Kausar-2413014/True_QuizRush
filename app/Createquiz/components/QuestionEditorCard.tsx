'use client';

import React, { useRef, useState, KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Circle,
  Copy,
  ListChecks,
  FileText,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
  Clock,
  Tag,
  Gamepad2,
} from 'lucide-react';
import { apiClient, isModerationError } from '@/app/lib/api-client';
import { usePopup } from '@/app/components/PopupProvider';
import QuestionImageViewer from '@/app/components/QuestionImageViewer';
import {
  ALL_MINIGAMES,
  KeywordMatchMode,
  LatihanMiniGameMode,
  QuestionType,
  QuizMode,
  QuizQuestion,
} from '../types';

interface QuestionEditorCardProps {
  index: number;
  question: QuizQuestion;
  quizMode: QuizMode;
  showPerQuestionTimer: boolean;
  miniGamesEnabled?: boolean;
  miniGameMode?: LatihanMiniGameMode;
  disabledMiniGameIds?: string[];
  canDelete: boolean;
  onChange: (updated: QuizQuestion) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export default function QuestionEditorCard({
  index,
  question,
  quizMode,
  showPerQuestionTimer,
  miniGamesEnabled = false,
  miniGameMode = 'random_pool',
  disabledMiniGameIds = [],
  canDelete,
  onChange,
  onDuplicate,
  onDelete,
}: QuestionEditorCardProps) {
  const router = useRouter();
  const { showError, showWarning } = usePopup();
  const [keywordDraft, setKeywordDraft] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validExt = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    if (!validExt && !file.type.startsWith('image/')) {
      await showWarning(
        'Format file tidak didukung. Pilih gambar PNG, JPG, JPEG, WEBP, atau GIF.',
        'Format Gambar Tidak Valid',
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      await showWarning(
        'Ukuran gambar soal maksimal 5 MB.',
        'Ukuran File Terlalu Besar',
      );
      return;
    }

    setUploadingImage(true);
    try {
      const res = await apiClient.uploadQuizQuestionImage(file);
      if (res?.imageUrl) {
        onChange({
          ...question,
          imageUrl: String(res.imageUrl),
        });
      }
    } catch (error: unknown) {
      if (isModerationError(error)) {
        const mod = error.moderation;
        if (mod.banned) {
          await showError(
            error.message,
            `Akun Diban Otomatis (${mod.banDurationLabel || 'Diblokir'})`,
            'Ke Halaman Login',
          );
          router.push('/Login');
        } else {
          await showWarning(
            error.message,
            `Peringatan Konten Vulgar (${mod.warningsInStage}/${mod.stageLimit})`,
          );
        }
        return;
      }

      const msg =
        error instanceof Error
          ? error.message
          : 'Gagal mengunggah gambar soal.';
      await showError(msg, 'Upload Gambar Gagal');
    } finally {
      setUploadingImage(false);
    }
  };

  const compatibleMiniGames = ALL_MINIGAMES.filter(
    (mg) =>
      mg.targetType === question.type && !disabledMiniGameIds.includes(mg.id),
  );

  const handleTypeSwitch = (nextType: QuestionType) => {
    if (nextType === question.type) return;
    onChange({
      ...question,
      type: nextType,
      miniGameId: 'auto',
    });
  };

  const handleOptionChange = (optIdx: number, val: string) => {
    const nextOptions = [...question.options] as [
      string,
      string,
      string,
      string,
    ];
    nextOptions[optIdx] = val;
    onChange({
      ...question,
      options: nextOptions,
    });
  };

  const handleAddKeyword = () => {
    const cleaned = keywordDraft.trim();
    if (!cleaned) return;
    const exists = question.referenceKeywords.some(
      (k) => k.toLowerCase() === cleaned.toLowerCase(),
    );
    if (!exists) {
      onChange({
        ...question,
        referenceKeywords: [...question.referenceKeywords, cleaned],
      });
    }
    setKeywordDraft('');
  };

  const handleKeywordKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleRemoveKeyword = (idx: number) => {
    onChange({
      ...question,
      referenceKeywords: question.referenceKeywords.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="relative rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200">
      {/* Accent strip sesuai tipe soal */}
      <div
        aria-hidden="true"
        className={`h-1 w-full ${
          question.type === 'PG' ? 'bg-accent' : 'bg-violet'
        }`}
      />

      <div className="p-5 sm:p-6 space-y-5">
        {/* Header Kartu Soal */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-200 dark:border-border-subtle">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-xl bg-accent-soft border border-accent/30 text-accent-text font-mono text-xs font-bold tabular-nums">
              SOAL #{index + 1}
            </span>

            {/* Switch Tipe Soal: PG vs Esai */}
            <div className="inline-flex rounded-xl bg-inset p-1 border-[1.5px] border-slate-300 dark:border-border-subtle">
              <button
                type="button"
                onClick={() => handleTypeSwitch('PG')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  question.type === 'PG'
                    ? 'bg-accent text-white shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <ListChecks className="w-3.5 h-3.5" />
                <span>Pilihan Ganda</span>
              </button>

              <button
                type="button"
                onClick={() => handleTypeSwitch('Esai')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  question.type === 'Esai'
                    ? 'bg-violet text-white shadow-2xs'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Esai</span>
              </button>
            </div>

            {/* Pemilih Mini-Game Khusus Mode Latihan saat AKTIF + Mode "Atur Per Soal" */}
            {quizMode === 'Latihan' &&
              miniGamesEnabled &&
              miniGameMode === 'per_question' && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-violet-soft border border-violet/30 text-xs">
                <Gamepad2 className="w-3.5 h-3.5 text-violet-text shrink-0" />
                <select
                  value={question.miniGameId || 'auto'}
                  onChange={(e) =>
                    onChange({ ...question, miniGameId: e.target.value })
                  }
                  title="Pilih gaya mini-game untuk soal ini"
                  className="bg-transparent text-violet-text font-bold text-[11px] border-0 outline-none focus:outline-none focus-visible:outline-none cursor-pointer"
                >
                  <option
                    value="auto"
                    className="bg-surface text-text-primary"
                  >
                    Mini-Game: Acak
                  </option>
                  <option
                    value="none"
                    className="bg-surface text-text-secondary"
                  >
                    Normal (Tanpa Game)
                  </option>
                  {compatibleMiniGames.map((mg) => (
                    <option
                      key={mg.id}
                      value={mg.id}
                      className="bg-surface text-text-primary"
                    >
                      {mg.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Kontrol Waktu Per Soal & Aksi Kartu */}
          <div className="flex items-center gap-2">
            {quizMode === 'Latihan' && showPerQuestionTimer && (
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/35 text-xs focus-within:border-amber-500">
                <Clock className="w-3.5 h-3.5 text-reward-text shrink-0" />
                <input
                  type="number"
                  min={5}
                  max={600}
                  value={question.timeLimitSeconds}
                  onChange={(e) =>
                    onChange({
                      ...question,
                      timeLimitSeconds: Math.max(
                        5,
                        Number(e.target.value) || 30,
                      ),
                    })
                  }
                  className="w-12 border-0 outline-none ring-0 focus:outline-none focus-visible:outline-none bg-transparent text-reward-text font-mono font-bold text-center tabular-nums"
                />
                <span className="text-[11px] font-semibold text-text-secondary">
                  dtk
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onDuplicate}
              title="Duplikat soal"
              aria-label={`Duplikat soal ${index + 1}`}
              className="p-2 rounded-xl bg-inset hover:bg-accent-soft border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-accent-text transition-colors cursor-pointer"
            >
              <Copy className="w-4 h-4" />
            </button>

            {canDelete && (
              <button
                type="button"
                onClick={onDelete}
                title="Hapus soal"
                aria-label={`Hapus soal ${index + 1}`}
                className="p-2 rounded-xl bg-inset hover:bg-danger-soft border border-slate-300 dark:border-border-subtle hover:border-danger/40 text-text-secondary hover:text-danger-text transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Input Pertanyaan */}
        <div>
          <label className="block text-xs font-bold text-text-secondary mb-1.5">
            Pertanyaan Soal
          </label>
          <textarea
            rows={3}
            required
            value={question.prompt}
            onChange={(e) => onChange({ ...question, prompt: e.target.value })}
            placeholder={
              question.type === 'PG'
                ? 'Tuliskan pertanyaan Pilihan Ganda di sini...'
                : 'Tuliskan pertanyaan Esai di sini...'
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-accent focus:ring-2 focus:ring-accent/20 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none resize-y transition-all"
          />
        </div>

        {/* Lampiran Gambar Soal (Opsional) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary inline-flex items-center gap-1.5">
              <ImagePlus className="w-3.5 h-3.5 text-accent-text" />
              <span>Gambar Soal (Opsional)</span>
            </span>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleImageSelected}
              className="hidden"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset hover:bg-accent-soft border border-slate-300 dark:border-border-subtle hover:border-accent/45 text-accent-text text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50"
              >
                {uploadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>
                  {uploadingImage
                    ? 'Mengunggah...'
                    : question.imageUrl
                      ? 'Ganti Gambar'
                      : 'Tambah Gambar'}
                </span>
              </button>

              {question.imageUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ ...question, imageUrl: null })}
                  title="Hapus gambar soal"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-danger-soft hover:bg-danger/20 border border-danger/35 text-danger-text text-[11px] font-bold transition-all cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              )}
            </div>
          </div>

          {question.imageUrl ? (
            <div className="p-3 rounded-xl bg-inset border border-slate-300 dark:border-border-subtle flex justify-center">
              <QuestionImageViewer
                imageUrl={question.imageUrl}
                alt={`Gambar Soal #${index + 1}`}
                compact
              />
            </div>
          ) : (
            <button
              type="button"
              disabled={uploadingImage}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 px-4 rounded-xl bg-inset hover:bg-elevated border border-dashed border-slate-300 dark:border-border-subtle hover:border-accent/60 text-[11px] font-medium text-text-secondary hover:text-accent-text flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <ImagePlus className="w-4 h-4 text-accent-text shrink-0" />
              <span>
                Opsional: Klik untuk menyertakan gambar ilustrasi/diagram
                (PNG, JPG, WEBP, GIF maks. 5 MB)
              </span>
            </button>
          )}
        </div>

        {/* Area Jawaban: PG vs Esai */}
        {question.type === 'PG' ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-text-secondary">
                Opsi Jawaban (Klik lingkaran untuk menandai kunci benar)
              </label>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/35 text-[11px] font-bold text-success-text">
                Kunci: Opsi {OPTION_LABELS[question.correctOptionIndex]}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {OPTION_LABELS.map((label, optIdx) => {
                const isCorrect = question.correctOptionIndex === optIdx;
                return (
                  <div
                    key={label}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-[1.5px] transition-all ${
                      isCorrect
                        ? 'bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-500 shadow-2xs'
                        : 'bg-inset border-slate-300 dark:border-border-subtle focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/15'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ ...question, correctOptionIndex: optIdx })
                      }
                      title={`Tandai opsi ${label} sebagai jawaban benar`}
                      className="shrink-0 hover:scale-110 transition-transform cursor-pointer"
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-5 h-5 text-success-text" />
                      ) : (
                        <Circle className="w-5 h-5 text-text-muted hover:text-success-text" />
                      )}
                    </button>

                    <span
                      className={`font-mono text-xs font-bold w-4 shrink-0 ${
                        isCorrect ? 'text-success-text' : 'text-accent-text'
                      }`}
                    >
                      {label}.
                    </span>

                    <input
                      type="text"
                      required
                      value={question.options[optIdx]}
                      onChange={(e) =>
                        handleOptionChange(optIdx, e.target.value)
                      }
                      placeholder={`Jawaban opsi ${label}...`}
                      className="flex-1 min-w-0 border-0 outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 shadow-none bg-transparent text-xs font-medium text-text-primary placeholder:text-text-muted"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-4 rounded-xl bg-inset border-[1.5px] border-violet-300/80 dark:border-violet-500/35">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-violet-text flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                <span>Kata Kunci Acuan Jawaban Esai</span>
              </label>

              <select
                value={question.keywordMatchMode}
                onChange={(e) =>
                  onChange({
                    ...question,
                    keywordMatchMode: e.target.value as KeywordMatchMode,
                  })
                }
                className="px-2.5 py-1.5 rounded-lg bg-surface border border-slate-300 dark:border-border-subtle text-[11px] font-bold text-violet-text focus:outline-none focus-visible:outline-none focus:border-violet cursor-pointer"
              >
                <option value="any" className="bg-surface text-text-primary">
                  Benar jika memuat salah satu kata
                </option>
                <option value="all" className="bg-surface text-text-primary">
                  Benar jika memuat semua kata kunci
                </option>
                <option
                  value="proportional"
                  className="bg-surface text-text-primary"
                >
                  Nilai &amp; Poin sesuai jumlah kata kunci terjawab
                </option>
              </select>
            </div>

            {question.keywordMatchMode === 'proportional' && (
              <p className="text-[11px] text-accent-text bg-accent-soft border border-accent/25 rounded-xl px-3 py-2 font-medium">
                Mode Proporsional: Nilai &amp; Poin soal ini dihitung sesuai
                persentase kata kunci yang disebutkan (misal{' '}
                {question.referenceKeywords.length > 0
                  ? `1 dari ${question.referenceKeywords.length} kata kunci = ${Math.round((1 / question.referenceKeywords.length) * 10000) / 100}% nilai soal`
                  : '1 dari 4 kata kunci = 25% nilai soal'}
                ).
              </p>
            )}

            {/* Input Tambah Kata Kunci Acuan */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={keywordDraft}
                onChange={(e) => setKeywordDraft(e.target.value)}
                onKeyDown={handleKeywordKeyDown}
                placeholder="Ketik kata/frasa acuan lalu tekan Enter (misal: fotosintesis)..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-violet focus:ring-2 focus:ring-violet/20 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-all"
              />
              <button
                type="button"
                onClick={handleAddKeyword}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-violet hover:bg-violet-hover border-b-[3px] border-violet-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold transition-all cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            </div>

            {/* Daftar Tag Kata Kunci Acuan */}
            {question.referenceKeywords.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {question.referenceKeywords.map((kw, kwIdx) => (
                  <span
                    key={`${kw}-${kwIdx}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-violet-soft border border-violet/35 text-xs font-bold text-violet-text"
                  >
                    <span>{kw}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveKeyword(kwIdx)}
                      className="text-violet-text hover:text-danger-text cursor-pointer"
                      title="Hapus kata kunci"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-reward-text font-semibold">
                Belum ada kata kunci acuan. Tambahkan minimal 1 kata kunci untuk
                penilaian otomatis esai.
              </p>
            )}

            {/* Contoh Jawaban Lengkap (Opsional) */}
            <div>
              <label className="block text-[11px] font-bold text-text-secondary mb-1">
                Penjelasan / Contoh Jawaban Ideal (Opsional)
              </label>
              <input
                type="text"
                value={question.essaySampleAnswer || ''}
                onChange={(e) =>
                  onChange({ ...question, essaySampleAnswer: e.target.value })
                }
                placeholder="Contoh penjelasan lengkap untuk referensi koreksi..."
                className="w-full px-3.5 py-2 rounded-xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle focus:border-violet focus:ring-2 focus:ring-violet/20 text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-all"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
