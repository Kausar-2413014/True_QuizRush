'use client';

import React, { useState, FormEvent } from 'react';
import { X, PlusCircle, LogIn, Loader2 } from 'lucide-react';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import { ClassItem } from '@/app/api/classes/route';
import { usePopup } from '@/app/components/PopupProvider';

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
      const payload =
        mode === 'create' && isTeacher
          ? { action: 'create', name, subject, schoolLevel, bannerTheme }
          : { action: 'join', code: classCode };

      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        await showSuccess(
          data.message,
          mode === 'create' && isTeacher ? 'Kelas Dibuat!' : 'Berhasil Bergabung!'
        );
        setClassCode('');
        setName('');
        setSubject('');
        onSuccess(data.classItem);
        handleClose();
      } else {
        await showError(data.error || 'Terjadi kesalahan', 'Aksi Kelas Gagal');
      }
    } catch (error) {
      console.error('Error submitting class action:', error);
      await showError('Gagal menghubungi server.', 'Koneksi Bermasalah');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-[#151c36] border-2 border-cyan-500/40 rounded-3xl p-6 md:p-7 shadow-[0_0_35px_rgba(0,195,255,0.35)] text-white">
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isTeacher ? (
          <div className="flex gap-2 p-1 bg-[#0b1026] rounded-xl border border-cyan-500/20 mb-5 mr-8">
            <button
              type="button"
              onClick={() => setSelectedMode('create')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'create'
                  ? 'bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <PlusCircle className="w-3.5 h-3.5" /> Buat Kelas
            </button>
            <button
              type="button"
              onClick={() => setSelectedMode('join')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                mode === 'join'
                  ? 'bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" /> Gabung Kelas
            </button>
          </div>
        ) : (
          <div className="mb-5">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 mb-1.5">
              Akun Student
            </span>
            <h2 className="text-xl font-bold">Gabung ke Kelas</h2>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'create' && isTeacher ? (
            <>
              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Nama Kelas</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Kelas 8A - Reguler"
                  className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Mata Pelajaran</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Contoh: Ilmu Pengetahuan Alam"
                  className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Jenjang Sekolah</label>
                <select
                  value={schoolLevel}
                  onChange={(e) => setSchoolLevel(e.target.value)}
                  className="w-full px-4 py-3 bg-[#0b1026] border border-cyan-500/30 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="SD">SD</option>
                  <option value="SMP">SMP</option>
                  <option value="SMA">SMA</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 mb-1.5">Warna Banner Kelas</label>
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
                        className={`w-8 h-8 rounded-full ${dotColor} transition-transform ${
                          bannerTheme === theme
                            ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#151c36]'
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
              <p className="text-xs text-gray-400 mb-3 leading-relaxed">
                Mintalah kode kelas (6 karakter) kepada pengajarmu, lalu masukkan pada kolom di bawah ini.
              </p>
              <label className="block text-xs font-bold text-gray-300 mb-1.5">Kode Kelas</label>
              <input
                type="text"
                required
                maxLength={6}
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="Contoh: QR7X9A"
                className="w-full px-4 py-3.5 bg-[#0b1026] border-2 border-cyan-500/40 rounded-xl text-center font-mono text-lg font-extrabold tracking-[0.25em] text-cyan-300 placeholder-gray-600 uppercase focus:outline-none focus:border-cyan-400"
              />
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-white hover:bg-white/5"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold rounded-xl shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95 disabled:opacity-50"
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