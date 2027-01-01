'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { X, BookOpen, ClipboardCheck, Lock, ArrowRight } from 'lucide-react';
import { UserData } from './UserProfileCard';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';

interface CreateQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserData;
}

export default function CreateQuizModal({
  isOpen,
  onClose,
  user,
}: CreateQuizModalProps) {
  const router = useRouter();
  const isTeacher = user.role === 'Teacher' || user.role === 'Admin';

  const [quizType, setQuizType] = useState<'Latihan' | 'Ulangan'>('Latihan');
  const [title, setTitle] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [schoolLevel, setSchoolLevel] = useState<string>(
    user.schoolLevel || 'SMP',
  );

  if (!isOpen) return null;

  const handleSelectType = (type: 'Latihan' | 'Ulangan') => {
    if (type === 'Ulangan' && !isTeacher) return;
    setQuizType(type);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const finalType = isTeacher ? quizType : 'Latihan';

    const params = new URLSearchParams({
      title: title.trim(),
      subject: subject.trim(),
      level: schoolLevel,
      type: finalType,
    });

    onClose();
    router.push(`/Createquiz?${params.toString()}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-surface border-2 border-border-strong border-b-4 border-b-border-tactile rounded-2xl p-6 md:p-7 shadow-[0_20px_50px_rgba(0,0,0,0.65)] text-text-primary">
        {/* Tombol Tutup */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="absolute top-5 right-5 p-2 rounded-xl bg-inset hover:bg-elevated border border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Modal */}
        <div className="mb-6 pr-8">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-accent-soft border border-accent/30 text-accent-text text-[11px] font-bold mb-2">
            Role: {user.role}
          </span>
          <h2 className="font-heading text-xl font-bold tracking-tight text-text-primary">
            Buat Quiz Baru
          </h2>
          <p className="text-xs text-text-secondary mt-1 leading-relaxed">
            {isTeacher
              ? 'Pilih jenis kuis untuk evaluasi ulangan resmi atau latihan mandiri siswa.'
              : 'Sebagai Student, kamu dapat membuat Quiz Latihan untuk belajar mandiri atau bersama teman.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Pilihan Jenis Quiz */}
          <div>
            <label className="block text-xs font-bold text-text-secondary uppercase tracking-wider mb-2.5">
              Pilih Jenis Quiz
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Opsi 1: Quiz Latihan — Emerald */}
              <button
                type="button"
                onClick={() => handleSelectType('Latihan')}
                className={`p-4 rounded-xl border-2 border-b-4 text-left transition-all cursor-pointer active:translate-y-[2px] ${
                  quizType === 'Latihan'
                    ? 'bg-success-soft border-success border-b-success-lip'
                    : 'bg-inset border-border-subtle border-b-border-tactile hover:border-border-strong'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="p-2 rounded-xl bg-success-soft border border-success/30 text-success">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <span className="text-[11px] font-bold text-success">
                    Tersedia
                  </span>
                </div>
                <h3 className="font-heading font-bold text-sm text-text-primary">
                  Quiz Latihan
                </h3>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Mode santai untuk latihan soal, belajar mandiri, dan Power-Ups.
                </p>
              </button>

              {/* Opsi 2: Quiz Ulangan — Violet */}
              <button
                type="button"
                disabled={!isTeacher}
                onClick={() => handleSelectType('Ulangan')}
                className={`p-4 rounded-xl border-2 border-b-4 text-left transition-all ${
                  !isTeacher
                    ? 'bg-inset/50 border-border-subtle border-b-border-tactile opacity-55 cursor-not-allowed'
                    : quizType === 'Ulangan'
                      ? 'bg-violet-soft border-violet border-b-violet-lip cursor-pointer active:translate-y-[2px]'
                      : 'bg-inset border-border-subtle border-b-border-tactile hover:border-border-strong cursor-pointer active:translate-y-[2px]'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`p-2 rounded-xl border ${
                      isTeacher
                        ? 'bg-violet-soft border-violet/30 text-violet-text'
                        : 'bg-surface border-border-subtle text-text-muted'
                    }`}
                  >
                    <ClipboardCheck className="w-4 h-4" />
                  </div>
                  {isTeacher ? (
                    <span className="text-[11px] font-bold text-violet-text">
                      Tersedia
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-reward-text">
                      <Lock className="w-3 h-3" /> Teacher
                    </span>
                  )}
                </div>
                <h3 className="font-heading font-bold text-sm text-text-primary">
                  Quiz Ulangan
                </h3>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {isTeacher
                    ? 'Mode evaluasi resmi untuk ujian harian atau penilaian kelas.'
                    : 'Hanya akun Teacher yang dapat membuat Quiz Ulangan.'}
                </p>
              </button>
            </div>
          </div>

          {/* Input Judul Quiz */}
          <div>
            <label className="block text-xs font-bold text-text-secondary mb-1.5">
              Judul {quizType === 'Ulangan' ? 'Quiz Ulangan' : 'Quiz Latihan'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                quizType === 'Ulangan'
                  ? 'Contoh: Ulangan Harian Bab 1 - Aljabar'
                  : 'Contoh: Latihan Soal Persiapan Ujian'
              }
              className="w-full px-3.5 py-2.5 bg-inset border-2 border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          {/* Mata Pelajaran & Jenjang */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-text-secondary mb-1.5">
                Mata Pelajaran
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Contoh: Matematika / IPA"
                className="w-full px-3.5 py-2.5 bg-inset border-2 border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-text-secondary mb-1.5">
                Jenjang / Kategori
              </label>
              <select
                value={schoolLevel}
                onChange={(e) => setSchoolLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-inset border-2 border-border-subtle rounded-xl text-sm text-text-primary focus:outline-none focus:border-accent transition-colors"
              >
                {SCHOOL_LEVEL_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-surface">
                    {opt.description}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Tombol Lanjut */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-border-subtle">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-text-secondary hover:text-text-primary hover:bg-elevated transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[3px] text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              <span>Lanjut Buat Soal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
