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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/75 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F2F6FB] border border-[#C4D2E1] rounded-2xl p-6 shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E] space-y-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pengaturan foto profil"
          className="absolute top-4 right-4 p-2 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header + Live Preview */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pr-8">
          <UserAvatar avatarUrl={previewUrl} name={userName} size="xl" />
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[10px] font-bold uppercase tracking-wider text-[#34506D]">
              <Camera className="w-3 h-3" />
              Pengaturan Foto Profil
            </span>
            <h2 className="font-heading text-xl font-bold text-[#0A1B2E]">
              Pilih Avatar atau Foto Galeri
            </h2>
            <p className="text-xs text-[#34506D]">
              Gunakan koleksi avatar karakter lucu default QuizRush atau ambil
              foto langsung dari galeri perangkatmu.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1]">
          <button
            type="button"
            onClick={() => {
              setActiveTab('presets');
              setErrorMsg(null);
            }}
            className={`py-2.5 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'presets'
                ? 'bg-[#112A46] text-[#F2F6FB]'
                : 'text-[#34506D] hover:text-[#0A1B2E]'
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
            className={`py-2.5 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              activeTab === 'gallery'
                ? 'bg-[#112A46] text-[#F2F6FB]'
                : 'text-[#34506D] hover:text-[#0A1B2E]'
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
                className={`group relative rounded-xl p-2.5 border transition-colors flex flex-col items-center gap-1.5 cursor-pointer ${
                  selectedPreset === null
                    ? 'bg-[#E1E8F0] border-[#112A46]'
                    : 'bg-white border-[#C4D2E1] hover:border-[#557392]'
                }`}
              >
                <div className="w-16 h-16 rounded-xl bg-[#112A46] border border-[#34506D] flex items-center justify-center">
                  <Flame className="w-8 h-8 text-amber-400" />
                </div>
                <span className="text-[11px] font-semibold text-[#0A1B2E]">
                  Api Klasik
                </span>
                {selectedPreset === null && (
                  <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#112A46] text-[#F2F6FB] flex items-center justify-center">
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
                    className={`group relative rounded-xl p-2.5 border transition-colors flex flex-col items-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-[#E1E8F0] border-[#112A46]'
                        : 'bg-white border-[#C4D2E1] hover:border-[#557392]'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-[#E1E8F0] border border-[#C4D2E1]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preset.url}
                        alt={preset.label}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[11px] font-semibold text-[#0A1B2E] truncate max-w-full">
                      {preset.label}
                    </span>
                    {isSelected && (
                      <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#112A46] text-[#F2F6FB] flex items-center justify-center">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#C4D2E1]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#34506D] hover:text-[#0A1B2E] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSavePreset}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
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
              className="w-full rounded-xl border-2 border-dashed border-[#C4D2E1] hover:border-[#557392] bg-white hover:bg-[#E1E8F0]/50 p-7 transition-colors flex flex-col items-center justify-center gap-3 text-center cursor-pointer"
            >
              <div className="w-14 h-14 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center text-[#112A46]">
                <Upload className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#0A1B2E]">
                  {selectedFile
                    ? `Terpilih: ${selectedFile.name}`
                    : 'Klik untuk Pilih Foto dari Galeri / Perangkat'}
                </p>
                <p className="text-[11px] text-[#34506D]">
                  Format didukung: PNG, JPG, JPEG, WEBP, GIF • Maksimal 5 MB
                </p>
              </div>
              {selectedFile && (
                <span className="px-3 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[11px] font-bold text-[#112A46]">
                  Klik lagi untuk mengganti gambar
                </span>
              )}
            </button>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-300 text-xs font-semibold text-rose-800">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#C4D2E1]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#34506D] hover:text-[#0A1B2E] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleUploadGallery}
                disabled={!selectedFile || saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#557392] hover:bg-[#34506D] disabled:opacity-45 disabled:cursor-not-allowed text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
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
