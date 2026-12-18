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
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validExt = /\.(png|jpe?g|webp|gif)$/i.test(file.name);
    if (!validExt && !file.type.startsWith('image/')) {
      await showWarning(
        'Format file tidak didukung. Pilih gambar PNG, JPG, JPEG, WEBP, atau GIF.',
        'Format Gambar Tidak Valid'
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      await showWarning(
        'Ukuran gambar soal maksimal 5 MB.',
        'Ukuran File Terlalu Besar'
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
            'Ke Halaman Login'
          );
          router.push('/Login');
        } else {
          await showWarning(
            error.message,
            `Peringatan Konten Vulgar (${mod.warningsInStage}/${mod.stageLimit})`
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
      mg.targetType === question.type && !disabledMiniGameIds.includes(mg.id)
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
      (k) => k.toLowerCase() === cleaned.toLowerCase()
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
    <div className="relative rounded-3xl bg-[#151c36]/95 backdrop-blur-md border border-cyan-500/30 p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.1)] space-y-5">
      {/* Header Kartu Soal */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-white/10">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="px-3 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-black">
            SOAL #{index + 1}
          </span>

          {/* Switch Tipe Soal: PG vs Esai */}
          <div className="inline-flex rounded-xl bg-[#0b1026] p-1 border border-white/10">
            <button
              type="button"
              onClick={() => handleTypeSwitch('PG')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                question.type === 'PG'
                  ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" />
              <span>Pilihan Ganda (PG)</span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeSwitch('Esai')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                question.type === 'Esai'
                  ? 'bg-purple-500/25 text-purple-200 border border-purple-400/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Esai</span>
            </button>
          </div>

          {/* Pemilih Mini-Game Khusus Mode Latihan */}
          {quizMode === 'Latihan' && miniGamesEnabled && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-500/15 border border-purple-400/40 text-xs">
              <Gamepad2 className="w-3.5 h-3.5 text-purple-300 shrink-0" />
              <select
                value={question.miniGameId || 'auto'}
                onChange={(e) =>
                  onChange({ ...question, miniGameId: e.target.value })
                }
                title="Pilih gaya mini-game untuk soal ini"
                className="bg-transparent text-purple-200 font-bold text-[11px] focus:outline-none cursor-pointer"
              >
                <option value="auto" className="bg-[#0b1026] text-white">
                  Mini-Game: Acak
                </option>
                <option value="none" className="bg-[#0b1026] text-gray-300">
                  Normal (Tanpa Game)
                </option>
                {compatibleMiniGames.map((mg) => (
                  <option
                    key={mg.id}
                    value={mg.id}
                    className="bg-[#0b1026] text-white"
                  >
                    {mg.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Kontrol Waktu Per Soal (Khusus Latihan) & Aksi Kartu */}
        <div className="flex items-center gap-2">
          {quizMode === 'Latihan' && showPerQuestionTimer && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b1026] border border-amber-500/35 text-xs">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <input
                type="number"
                min={5}
                max={600}
                value={question.timeLimitSeconds}
                onChange={(e) =>
                  onChange({
                    ...question,
                    timeLimitSeconds: Math.max(5, Number(e.target.value) || 30),
                  })
                }
                className="w-14 bg-transparent text-amber-200 font-bold focus:outline-none text-center"
              />
              <span className="text-[11px] text-gray-400">detik</span>
            </div>
          )}

          <button
            type="button"
            onClick={onDuplicate}
            title="Duplikat soal"
            className="p-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 text-gray-300 hover:text-cyan-300 transition-colors cursor-pointer"
          >
            <Copy className="w-4 h-4" />
          </button>

          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              title="Hapus soal"
              className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-gray-300 hover:text-rose-300 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Input Pertanyaan */}
      <div>
        <label className="block text-xs font-bold text-gray-300 mb-1.5">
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
          className="w-full px-4 py-3 rounded-2xl bg-[#0b1026] border border-cyan-500/30 focus:border-cyan-400 text-sm text-white placeholder-gray-500 focus:outline-none resize-y"
        />
      </div>

      {/* Lampiran Gambar Soal (Opsional — Latihan & Ulangan) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-gray-300 inline-flex items-center gap-1.5">
            <ImagePlus className="w-3.5 h-3.5 text-cyan-400" />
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50"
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
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-200 text-[11px] font-bold transition-all cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            )}
          </div>
        </div>

        {question.imageUrl ? (
          <div className="p-3 rounded-2xl bg-[#0b1026]/85 border border-cyan-500/25 flex justify-center">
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
            className="w-full py-2.5 px-4 rounded-xl bg-[#0b1026]/55 hover:bg-[#0b1026]/80 border border-dashed border-cyan-500/25 hover:border-cyan-400/50 text-[11px] text-gray-400 hover:text-cyan-200 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <ImagePlus className="w-4 h-4 text-cyan-400/80" />
            <span>
              Opsional: Klik untuk menyertakan gambar ilustrasi/diagram pada soal ini (PNG, JPG, WEBP, GIF maks. 5 MB)
            </span>
          </button>
        )}
      </div>

      {/* Area Jawaban: PG vs Esai */}
      {question.type === 'PG' ? (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-gray-300">
              Opsi Jawaban (Klik lingkaran untuk memilih kunci jawaban benar)
            </label>
            <span className="text-[11px] font-bold text-emerald-400">
              Kunci: Opsi {OPTION_LABELS[question.correctOptionIndex]}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {OPTION_LABELS.map((label, optIdx) => {
              const isCorrect = question.correctOptionIndex === optIdx;
              return (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl border transition-all ${
                    isCorrect
                      ? 'bg-emerald-500/15 border-emerald-400/60 shadow-[0_0_15px_rgba(16,185,129,0.18)]'
                      : 'bg-[#0b1026] border-white/15 focus-within:border-cyan-400'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onChange({ ...question, correctOptionIndex: optIdx })
                    }
                    title={`Tandai opsi ${label} sebagai jawaban benar`}
                    className="shrink-0 text-emerald-400 hover:scale-110 transition-transform cursor-pointer"
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-500" />
                    )}
                  </button>

                  <span
                    className={`text-xs font-black w-5 ${
                      isCorrect ? 'text-emerald-300' : 'text-cyan-400'
                    }`}
                  >
                    {label}.
                  </span>

                  <input
                    type="text"
                    required
                    value={question.options[optIdx]}
                    onChange={(e) => handleOptionChange(optIdx, e.target.value)}
                    placeholder={`Jawaban opsi ${label}...`}
                    className="flex-1 bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
                  />
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4 p-4 rounded-2xl bg-[#0b1026]/90 border border-purple-500/30">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-extrabold text-purple-300 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>
                Kata Kunci Acuan Jawaban Esai (Bisa tambah beberapa kata/frasa)
              </span>
            </label>

            <select
              value={question.keywordMatchMode}
              onChange={(e) =>
                onChange({
                  ...question,
                  keywordMatchMode: e.target.value as KeywordMatchMode,
                })
              }
              className="px-2.5 py-1 rounded-lg bg-[#151c36] border border-purple-400/40 text-[11px] font-bold text-purple-200 focus:outline-none"
            >
              <option value="any">Benar jika memuat salah satu kata</option>
              <option value="all">Benar jika memuat semua kata kunci</option>
              <option value="proportional">
                Nilai &amp; Poin sesuai jumlah kata kunci terjawab
              </option>
            </select>
          </div>

          {question.keywordMatchMode === 'proportional' && (
            <p className="text-[11px] text-cyan-200/90 bg-cyan-500/10 border border-cyan-400/30 rounded-xl px-3 py-2">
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
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#151c36] border border-purple-500/30 focus:border-purple-400 text-xs text-white placeholder-gray-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddKeyword}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-purple-500/25 hover:bg-purple-500/40 border border-purple-400/50 text-purple-200 text-xs font-extrabold transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Kata</span>
            </button>
          </div>

          {/* Daftar Tag Kata Kunci Acuan */}
          {question.referenceKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {question.referenceKeywords.map((kw, kwIdx) => (
                <span
                  key={`${kw}-${kwIdx}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/45 text-xs font-bold text-purple-100"
                >
                  <span>{kw}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveKeyword(kwIdx)}
                    className="text-purple-300 hover:text-rose-300 cursor-pointer"
                    title="Hapus kata kunci"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-amber-300/90">
              Belum ada kata kunci acuan. Tambahkan minimal 1 kata kunci untuk
              penilaian otomatis esai.
            </p>
          )}

          {/* Contoh Jawaban Lengkap (Opsional) */}
          <div>
            <label className="block text-[11px] font-bold text-gray-400 mb-1">
              Penjelasan / Contoh Jawaban Ideal (Opsional)
            </label>
            <input
              type="text"
              value={question.essaySampleAnswer || ''}
              onChange={(e) =>
                onChange({ ...question, essaySampleAnswer: e.target.value })
              }
              placeholder="Contoh penjelasan lengkap untuk referensi koreksi..."
              className="w-full px-3.5 py-2 rounded-xl bg-[#151c36] border border-white/10 focus:border-purple-400 text-xs text-white placeholder-gray-500 focus:outline-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}