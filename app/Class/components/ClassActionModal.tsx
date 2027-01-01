'use client';

import React, { useState, FormEvent } from 'react';
import { X, PlusCircle, LogIn, Loader2 } from 'lucide-react';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import { ClassItem } from '@/app/types/api';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';

interface ClassActionModalProps {
  isOpen: boolean;
  initialMode: 'join' | 'create';
  onClose: () => void;
  user: UserData;
  onSuccess: (newOrJoinedClass: ClassItem) => void;
}

export default function ClassActionModal({
  isOpen,
  initialMode,
  onClose,
  user,
  onSuccess,
}: ClassActionModalProps) {
  const { showSuccess, showError } = usePopup();
  const isTeacher = user.role === 'Teacher';
  const [selectedMode, setSelectedMode] = useState<'join' | 'create' | null>(null);
  const mode: 'join' | 'create' = isTeacher ? (selectedMode ?? initialMode) : 'join';
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [classCode, setClassCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [schoolLevel, setSchoolLevel] = useState<string>(user.schoolLevel || 'SMP');
  const [bannerTheme, setBannerTheme] = useState<ClassItem['bannerTheme']>('cyan');

  if (!isOpen) return null;

  const handleClose = () => {
    setSelectedMode(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data =
        mode === 'create' && isTeacher
          ? await apiClient.createClass({ name, subject, schoolLevel, bannerTheme })
          : await apiClient.joinClass(classCode);

      await showSuccess(
        data.message,
        mode === 'create' && isTeacher ? 'Kelas Dibuat!' : 'Berhasil Bergabung!'
      );
      setClassCode('');
      setName('');
      setSubject('');
      onSuccess(data.classItem);
      handleClose();
    } catch (error: unknown) {
      console.error('Error submitting class action:', error);
      const message =
        error instanceof Error ? error.message : 'Gagal menghubungi server.';
      await showError(message, 'Aksi Kelas Gagal');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#F2F6FB] border border-[#C4D2E1] rounded-2xl p-6 md:p-7 shadow-2xl shadow-[#0A1B2E]/50 text-[#0A1B2E]">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isTeacher ? (
          <div className="flex gap-2 p-1 bg-[#E1E8F0] rounded-xl border border-[#C4D2E1] mb-5 mr-8">
            <button
              type="button"
              onClick={() => setSelectedMode('create')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'create'
                  ? 'bg-[#112A46] text-[#F2F6FB]'
                  : 'text-[#34506D] hover:text-[#0A1B2E]'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" /> Buat Kelas
            </button>
            <button
              type="button"
              onClick={() => setSelectedMode('join')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'join'
                  ? 'bg-[#112A46] text-[#F2F6FB]'
                  : 'text-[#34506D] hover:text-[#0A1B2E]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Gabung Kelas
            </button>
          </div>
        ) : (
          <div className="mb-5">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#E1E8F0] text-[#34506D] border border-[#C4D2E1] mb-1.5">
              Akun Student
            </span>
            <h2 className="font-heading text-xl font-bold text-[#0A1B2E]">Gabung ke Kelas</h2>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'create' && isTeacher ? (
            <>
              <div>
                <label className="block text-xs font-bold text-[#34506D] mb-1.5">Nama Kelas</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kelas 8A - Reguler"
                  className="w-full px-4 py-3 bg-white border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none focus:border-[#557392]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#34506D] mb-1.5">Mata Pelajaran</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Contoh: Ilmu Pengetahuan Alam"
                  className="w-full px-4 py-3 bg-white border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] placeholder-[#7A8CA6] focus:outline-none focus:border-[#557392]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#34506D] mb-1.5">Jenjang / Kategori</label>
                <select
                  value={schoolLevel}
                  onChange={(e) => setSchoolLevel(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#C4D2E1] rounded-xl text-sm text-[#0A1B2E] focus:outline-none focus:border-[#557392]"
                >
                  {SCHOOL_LEVEL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#34506D] mb-1.5">Warna Banner Kelas</label>
                <div className="flex gap-3">
                  {(['cyan', 'purple', 'emerald', 'amber'] as const).map((theme) => {
                    const dotColor =
                      theme === 'cyan'
                        ? 'bg-cyan-500'
                        : theme === 'purple'
                        ? 'bg-purple-500'
                        : theme === 'emerald'
                        ? 'bg-emerald-500'
                        : 'bg-amber-500';
                    return (
                      <button
                        key={theme}
                        type="button"
                        onClick={() => setBannerTheme(theme)}
                        className={`w-8 h-8 rounded-full ${dotColor} transition-transform cursor-pointer ${
                          bannerTheme === theme
                            ? 'scale-110 ring-2 ring-[#112A46] ring-offset-2 ring-offset-[#F2F6FB]'
                            : 'opacity-65 hover:opacity-100'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div>
              <p className="text-xs text-[#34506D] mb-3 leading-relaxed">
                Mintalah kode kelas (6 karakter) kepada pengajarmu, lalu masukkan pada kolom di bawah ini.
              </p>
              <label className="block text-xs font-semibold text-[#34506D] mb-1.5">Kode Kelas</label>
              <input
                type="text"
                required
                maxLength={6}
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="Contoh: QR7X9A"
                className="w-full px-4 py-3.5 bg-white border border-[#C4D2E1] rounded-xl text-center font-mono text-lg font-bold tracking-[0.25em] text-[#112A46] placeholder-[#7A8CA6] uppercase focus:outline-none focus:border-[#557392]"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#34506D] hover:text-[#0A1B2E] hover:bg-[#E1E8F0] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold rounded-xl transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{mode === 'create' && isTeacher ? 'Buat Kelas' : 'Gabung Sekarang'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}