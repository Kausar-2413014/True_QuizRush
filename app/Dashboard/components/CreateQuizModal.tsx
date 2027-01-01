'use client';

import React, { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { X, Lock, ArrowRight, ChevronDown } from 'lucide-react';
import { UserData } from './UserProfileCard';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';
import AnimatedModal from '@/app/components/AnimatedModal';
import AppIcon from '@/app/components/AppIcon';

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
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      accent={quizType === 'Ulangan' ? 'violet' : 'emerald'}
      ariaLabelledBy="create-quiz-modal-title"
    >
      <div className="p-6 sm:p-7 max-h-[88vh] overflow-y-auto">
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200 ${
                quizType === 'Ulangan'
                  ? 'bg-violet-soft border-violet/35 text-violet-text'
                  : 'bg-success-soft border-success/35 text-success-text'
              }`}
            >
              <AppIcon
                name={
                  quizType === 'Ulangan'
                    ? 'solar:clipboard-check-bold-duotone'
                    : 'solar:add-circle-bold-duotone'
                }
                size={22}
              />
            </div>

            <div className="min-w-0">
              <span className="inline-block px-2.5 py-0.5 rounded-lg bg-accent-soft border border-accent/30 text-accent-text text-[11px] font-bold mb-1">
                Role: {user.role}
              </span>
              <h2
                id="create-quiz-modal-title"
                className="font-heading text-xl font-bold tracking-tight text-text-primary"
              >
                Buat Quiz Baru
              </h2>
              <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                {isTeacher
                  ? 'Pilih jenis kuis untuk evaluasi ulangan resmi atau latihan mandiri siswa.'
                  : 'Sebagai Student, kamu dapat membuat Quiz Latihan untuk belajar mandiri atau bersama teman.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal buat quiz"
            className="p-2 rounded-xl bg-inset hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
                aria-pressed={quizType === 'Latihan'}
                className={`p-4 rounded-xl border-2 border-b-4 text-left transition-all duration-200 ease-out cursor-pointer active:translate-y-[2px] ${
                  quizType === 'Latihan'
                    ? 'bg-emerald-50/90 dark:bg-emerald-500/15 border-emerald-500 border-b-emerald-700 dark:border-b-emerald-900 shadow-xs'
                    : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-emerald-400/70 dark:hover:border-emerald-500/50 hover:bg-emerald-50/40 dark:hover:bg-elevated'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100/90 dark:bg-emerald-500/20 border border-emerald-300/80 dark:border-emerald-500/35 text-success-text flex items-center justify-center shrink-0">
                    <AppIcon name="solar:book-2-bold-duotone" size={22} />
                  </div>
                  {quizType === 'Latihan' ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 text-success-text text-[11px] font-bold">
                      <AppIcon name="fluent-color:checkmark-circle-24" size={14} />
                      Dipilih
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-success-text">
                      Tersedia
                    </span>
                  )}
                </div>
                <h3 className="font-heading font-bold text-sm text-text-primary">
                  Quiz Latihan
                </h3>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  Mode santai dengan 13 Mini-Game, Spinning Wheel, dan Power-Up.
                </p>
              </button>

              {/* Opsi 2: Quiz Ulangan — Violet */}
              <button
                type="button"
                disabled={!isTeacher}
                onClick={() => handleSelectType('Ulangan')}
                aria-pressed={quizType === 'Ulangan'}
                className={`p-4 rounded-xl border-2 border-b-4 text-left transition-all duration-200 ease-out ${
                  !isTeacher
                    ? 'bg-inset/70 border-slate-300 dark:border-border-subtle border-b-slate-300/80 dark:border-b-border-tactile opacity-60 cursor-not-allowed'
                    : quizType === 'Ulangan'
                      ? 'bg-violet-50/90 dark:bg-violet-500/15 border-violet-500 border-b-violet-700 dark:border-b-violet-900 shadow-xs cursor-pointer active:translate-y-[2px]'
                      : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-violet-400/70 dark:hover:border-violet-500/50 hover:bg-violet-50/40 dark:hover:bg-elevated cursor-pointer active:translate-y-[2px]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                      isTeacher
                        ? 'bg-violet-100/90 dark:bg-violet-500/20 border-violet-300/80 dark:border-violet-500/35 text-violet-text'
                        : 'bg-surface border-slate-300 dark:border-border-subtle text-text-muted'
                    }`}
                  >
                    <AppIcon name="solar:clipboard-check-bold-duotone" size={22} />
                  </div>
                  {isTeacher ? (
                    quizType === 'Ulangan' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-violet-500/15 text-violet-text text-[11px] font-bold">
                        <AppIcon name="fluent-color:checkmark-circle-24" size={14} />
                        Dipilih
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-violet-text">
                        Tersedia
                      </span>
                    )
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-reward-soft border border-reward/30 text-[11px] font-bold text-reward-text">
                      <Lock className="w-3 h-3" /> Teacher
                    </span>
                  )}
                </div>
                <h3 className="font-heading font-bold text-sm text-text-primary">
                  Quiz Ulangan
                </h3>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">
                  {isTeacher
                    ? 'Mode evaluasi CBT layar penuh untuk ujian harian atau penilaian kelas.'
                    : 'Hanya akun Teacher yang dapat membuat Quiz Ulangan.'}
                </p>
              </button>
            </div>
          </div>

          {/* Input Judul Quiz */}
          <div>
            <label
              htmlFor="create-quiz-title"
              className="block text-xs font-bold text-text-secondary mb-1.5"
            >
              Judul {quizType === 'Ulangan' ? 'Quiz Ulangan' : 'Quiz Latihan'}
            </label>
            <input
              id="create-quiz-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                quizType === 'Ulangan'
                  ? 'Contoh: Ulangan Harian Bab 1 - Aljabar'
                  : 'Contoh: Latihan Soal Persiapan Ujian'
              }
              className="w-full px-3.5 py-2.5 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>

          {/* Mata Pelajaran */}
          <div>
            <label
              htmlFor="create-quiz-subject"
              className="block text-xs font-bold text-text-secondary mb-1.5"
            >
              Mata Pelajaran
            </label>
            <input
              id="create-quiz-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Matematika / IPA / Bahasa Indonesia"
              className="w-full px-3.5 py-2.5 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>

          {/* Jenjang / Kategori — Full Width agar teks panjang tidak terpotong */}
          <div>
            <label
              htmlFor="create-quiz-level"
              className="block text-xs font-bold text-text-secondary mb-1.5"
            >
              Jenjang / Kategori
            </label>
            <div className="relative">
              <select
                id="create-quiz-level"
                value={schoolLevel}
                onChange={(e) => setSchoolLevel(e.target.value)}
                className="w-full appearance-none pl-3.5 pr-10 py-2.5 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm font-medium text-text-primary focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all cursor-pointer"
              >
                {SCHOOL_LEVEL_OPTIONS.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    className="bg-surface text-text-primary"
                  >
                    {opt.description}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            </div>
          </div>

          {/* Tombol Lanjut */}
          <div className="pt-4 mt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-border-subtle">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ease-out cursor-pointer"
            >
              <span>Lanjut Buat Soal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </AnimatedModal>
  );
}
