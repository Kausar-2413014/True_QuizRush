'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Flame,
  ImagePlus,
  Loader2,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import UserAvatar from '@/app/components/UserAvatar';
import { DEFAULT_AVATAR_PRESETS } from '@/app/lib/avatars';
import { apiClient } from '@/app/lib/api-client';

interface AvatarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentAvatarUrl?: string | null;
  userName: string;
  onAvatarUpdated: (newAvatarUrl: string | null) => void;
}

type PickerTab = 'presets' | 'gallery';

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function AvatarPickerModal(props: AvatarPickerModalProps) {
  if (!props.isOpen) return null;
  return <AvatarPickerModalContent {...props} />;
}

function AvatarPickerModalContent({
  onClose,
  currentAvatarUrl,
  userName,
  onAvatarUpdated,
}: AvatarPickerModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<PickerTab>('presets');
  const [selectedPreset, setSelectedPreset] = useState<string | null>(
    currentAvatarUrl ?? null,
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (filePreviewUrl) {
        URL.revokeObjectURL(filePreviewUrl);
      }
    };
  }, [filePreviewUrl]);

  const handleFilePicked = (file?: File | null) => {
    if (!file) return;
    setErrorMsg(null);

    if (!file.type.startsWith('image/')) {
      setErrorMsg('Pilih file gambar yang valid (PNG, JPG, WEBP, atau GIF).');
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('Ukuran gambar maksimal 5 MB.');
      return;
    }

    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setSelectedFile(file);
    setFilePreviewUrl(URL.createObjectURL(file));
    setActiveTab('gallery');
  };

  const handleSavePreset = async () => {
    if (saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.updateAvatar(selectedPreset);
      onAvatarUpdated(res?.avatarUrl ?? selectedPreset ?? null);
      onClose();
    } catch (error: unknown) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan avatar default.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUploadGallery = async () => {
    if (!selectedFile || saving) return;
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await apiClient.uploadAvatar(selectedFile);
      onAvatarUpdated(res?.avatarUrl ?? null);
      onClose();
    } catch (error: unknown) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'Gagal mengunggah foto dari galeri.',
      );
    } finally {
      setSaving(false);
    }
  };

  const previewUrl =
    activeTab === 'gallery' && filePreviewUrl
      ? filePreviewUrl
      : selectedPreset;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#151c36] border-2 border-cyan-400/45 rounded-3xl p-6 shadow-[0_0_40px_rgba(34,211,238,0.28)] text-white space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan foto profil"
          className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header + Live Preview */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pr-8">
          <UserAvatar avatarUrl={previewUrl} name={userName} size="xl" />
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-black uppercase tracking-wider text-cyan-300">
              <Camera className="w-3 h-3" />
              Pengaturan Foto Profil
            </span>
            <h2 className="text-xl font-black text-white">
              Pilih Avatar atau Foto Galeri
            </h2>
            <p className="text-xs text-gray-400">
              Gunakan koleksi avatar karakter lucu default QuizRush atau ambil
              foto langsung dari galeri perangkatmu.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#0b1026] border border-white/10">
          <button
            type="button"
            onClick={() => {
              setActiveTab('presets');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'presets'
                ? 'bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Avatar Default ({DEFAULT_AVATAR_PRESETS.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('gallery');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'gallery'
                ? 'bg-linear-to-r from-purple-500 to-fuchsia-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.35)]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <ImagePlus className="w-4 h-4" />
            <span>Ambil dari Galeri</span>
          </button>
        </div>

        {/* TAB 1: AVATAR DEFAULT */}
        {activeTab === 'presets' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {/* Opsi Reset ke Ikon Api Default */}
              <button
                type="button"
                onClick={() => setSelectedPreset(null)}
                className={`group relative rounded-2xl p-2.5 border-2 transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                  selectedPreset === null
                    ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_16px_rgba(251,191,36,0.3)]'
                    : 'bg-[#0b1026]/80 border-white/10 hover:border-cyan-400/50'
                }`}
              >
                <div className="w-16 h-16 rounded-2xl bg-[#101733] border border-white/10 flex items-center justify-center">
                  <Flame className="w-8 h-8 text-orange-400" />
                </div>
                <span className="text-[11px] font-bold text-gray-200">
                  Api Klasik
                </span>
                {selectedPreset === null && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-amber-400 text-[#0b1026] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </button>

              {DEFAULT_AVATAR_PRESETS.map((preset) => {
                const isSelected = selectedPreset === preset.url;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPreset(preset.url)}
                    className={`group relative rounded-2xl p-2.5 border-2 transition-all flex flex-col items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.35)] scale-[1.02]'
                        : 'bg-[#0b1026]/80 border-white/10 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[#101733] border border-white/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[11px] font-bold text-gray-200 truncate max-w-full">
                      {preset.label}
                    </span>
                    {isSelected && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-cyan-400 text-[#0b1026] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs font-semibold text-rose-200">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSavePreset}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-xs font-black shadow-[0_0_18px_rgba(34,211,238,0.35)] cursor-pointer disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>{saving ? 'Menyimpan...' : 'Terapkan Avatar'}</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: UPLOAD DARI GALERI PRIBADI */}
        {activeTab === 'gallery' && (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => handleFilePicked(e.target.files?.[0])}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full rounded-2xl border-2 border-dashed border-purple-400/50 hover:border-cyan-400 bg-[#0b1026]/85 hover:bg-[#101733] p-7 transition-all flex flex-col items-center justify-center gap-3 text-center cursor-pointer"
            >
              <div className="w-14 h-14 rounded-2xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
                <Upload className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-white">
                  {selectedFile
                    ? `Terpilih: ${selectedFile.name}`
                    : 'Klik untuk Pilih Foto dari Galeri / Perangkat'}
                </p>
                <p className="text-[11px] text-gray-400">
                  Format didukung: PNG, JPG, JPEG, WEBP, GIF • Maksimal 5 MB
                </p>
              </div>
              {selectedFile && (
                <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-bold text-cyan-200">
                  Klik lagi untuk mengganti gambar
                </span>
              )}
            </button>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs font-semibold text-rose-200">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleUploadGallery}
                disabled={!selectedFile || saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-linear-to-r from-purple-500 to-fuchsia-600 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-black shadow-[0_0_18px_rgba(168,85,247,0.35)] cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4" />
                )}
                <span>
                  {saving ? 'Mengunggah...' : 'Unggah & Pasang Foto'}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
