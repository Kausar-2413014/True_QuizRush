'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { apiClient, isModerationError } from '@/app/lib/api-client';
import { usePopup } from '@/app/components/PopupProvider';
import {
  QUIZ_BANNER_PRESETS,
  isDefaultQuizBannerId,
  resolveQuizBannerUrl,
} from '@/app/lib/quiz-banners';

type BannerTab = 'none' | 'preset' | 'custom';

interface QuizBannerPickerProps {
  value: string | null;
  onChange: (banner: string | null) => void;
}

const MAX_BANNER_BYTES = 3 * 1024 * 1024; // 3 MB

export default function QuizBannerPicker({
  value,
  onChange,
}: QuizBannerPickerProps) {
  const router = useRouter();
  const { showError, showWarning } = usePopup();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState<boolean>(false);

  const inferredTab: BannerTab = !value
    ? 'none'
    : isDefaultQuizBannerId(value)
      ? 'preset'
      : 'custom';
  const [activeTab, setActiveTab] = useState<BannerTab>(inferredTab);

  // Sinkronkan tab saat nilai banner berubah dari luar (mis. hasil impor .qrquiz)
  useEffect(() => {
    if (!value) return;
    setActiveTab(isDefaultQuizBannerId(value) ? 'preset' : 'custom');
  }, [value]);

  // Sinkronkan tab aktif bila nilai banner berubah dari luar (mis. hasil impor .qrquiz)
  const resolvedPreviewUrl = resolveQuizBannerUrl(value);
  const isPresetValue = isDefaultQuizBannerId(value);
  const isCustomValue = Boolean(value && !isPresetValue);

  const handleSelectTab = (tab: BannerTab) => {
    setActiveTab(tab);
    if (tab === 'none') {
      onChange(null);
    } else if (tab === 'preset' && !isPresetValue) {
      onChange(QUIZ_BANNER_PRESETS[0].id);
    }
  };

  const handleBannerFileSelected = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validExt = /\.(png|jpe?g|webp)$/i.test(file.name);
    const validMime = /^image\/(png|jpe?g|webp)$/i.test(file.type || '');
    if (!validExt && !validMime) {
      await showWarning(
        'Format file tidak didukung. Pilih gambar PNG, JPG, JPEG, atau WEBP.',
        'Format Banner Tidak Valid',
      );
      return;
    }

    if (file.size > MAX_BANNER_BYTES) {
      await showWarning(
        'Ukuran gambar banner maksimal 3 MB agar tetap ringan saat dimuat di Dashboard.',
        'Ukuran Banner Terlalu Besar',
      );
      return;
    }

    setUploading(true);
    try {
      const res = await apiClient.uploadQuizBanner(file);
      if (res?.bannerUrl) {
        onChange(String(res.bannerUrl));
        setActiveTab('custom');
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
          : 'Gagal mengunggah gambar banner.';
      await showError(msg, 'Upload Banner Gagal');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-border-subtle">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-accent-text shrink-0" />
          <span className="text-xs font-bold text-text-primary">
            Banner Kartu Quiz
          </span>
          <span className="text-[11px] text-text-secondary">
            (Tampil di header kartu Dashboard)
          </span>
        </div>

        {/* 3 Pilihan Mode Banner */}
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle">
          <button
            type="button"
            onClick={() => handleSelectTab('none')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'none'
                ? 'bg-slate-800 text-white dark:bg-elevated dark:text-text-primary shadow-2xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Tanpa Banner
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('preset')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'preset'
                ? 'bg-accent text-white shadow-2xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>10 Banner Default</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('custom')}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              activeTab === 'custom'
                ? 'bg-violet text-white shadow-2xs'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Upload className="w-3 h-3" />
            <span>Upload Sendiri</span>
          </button>
        </div>
      </div>

      {/* Konten Berdasarkan Tab */}
      {activeTab === 'none' && (
        <div className="rounded-xl bg-inset border border-dashed border-slate-300 dark:border-border-subtle px-4 py-3 text-xs text-text-secondary flex items-center justify-between gap-3">
          <span>
            Kartu akan menggunakan tampilan{' '}
            <strong className="text-text-primary">
              Pola Titik Warna Semantik
            </strong>{' '}
            otomatis sesuai jenjang/peran pembuat.
          </span>
          <button
            type="button"
            onClick={() => handleSelectTab('preset')}
            className="text-accent-text hover:underline font-bold shrink-0 cursor-pointer"
          >
            Pilih Banner →
          </button>
        </div>
      )}

      {activeTab === 'preset' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {QUIZ_BANNER_PRESETS.map((preset) => {
            const isSelected = value === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onChange(preset.id)}
                title={`${preset.label} — ${preset.subtitle}`}
                aria-pressed={isSelected}
                className={`group relative rounded-xl overflow-hidden border-2 text-left transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'border-accent ring-2 ring-accent/25 scale-[1.01] shadow-sm'
                    : 'border-slate-300 dark:border-border-subtle hover:border-accent/60'
                }`}
              >
                <div className="relative h-16 w-full bg-slate-900 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={preset.url}
                    alt={preset.label}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                  {isSelected && (
                    <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-accent text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div className="px-2 py-1.5 bg-surface">
                  <p className="text-[10px] font-bold text-text-primary leading-tight truncate">
                    {preset.label}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activeTab === 'custom' && (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleBannerFileSelected}
            className="hidden"
          />

          {isCustomValue && resolvedPreviewUrl ? (
            <div className="rounded-xl overflow-hidden border-[1.5px] border-slate-300 dark:border-border-subtle bg-inset">
              <div className="relative h-32 w-full bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolvedPreviewUrl}
                  alt="Preview banner kustom"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <span className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-lg bg-slate-950/75 text-white text-[11px] font-bold backdrop-blur-xs">
                  Banner Kustom Aktif
                </span>
              </div>

              <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-surface border-t border-slate-200 dark:border-border-subtle">
                <span className="text-[11px] text-text-secondary font-medium">
                  Format PNG/JPG/WEBP · Maks. 3 MB
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-elevated hover:bg-inset border border-slate-300 dark:border-border-subtle text-text-primary text-[11px] font-bold cursor-pointer transition-colors disabled:opacity-50"
                  >
                    {uploading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Ganti Gambar</span>
                  </button>

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => {
                      onChange(null);
                      setActiveTab('none');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-danger-soft hover:bg-danger/20 border border-danger/35 text-danger-text text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-5 px-4 rounded-xl bg-inset hover:bg-elevated border-2 border-dashed border-slate-300 dark:border-border-subtle hover:border-violet-500/70 transition-all flex flex-col items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-50"
            >
              <div className="w-10 h-10 rounded-xl bg-violet-soft border border-violet/30 text-violet-text flex items-center justify-center">
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Upload className="w-5 h-5" />
                )}
              </div>
              <div>
                <p className="text-xs font-bold text-text-primary">
                  {uploading
                    ? 'Mengunggah & memverifikasi banner...'
                    : 'Klik untuk unggah gambar banner sendiri'}
                </p>
                <p className="text-[11px] text-text-secondary mt-0.5">
                  Mendukung PNG, JPG, WEBP (maks. 3 MB, rasio ideal 16:6)
                </p>
              </div>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
