'use client';

import React, { useState, FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X, Loader2, ChevronDown, Check } from 'lucide-react';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import { ClassItem } from '@/app/types/api';
import { usePopup } from '@/app/components/PopupProvider';
import { apiClient } from '@/app/lib/api-client';
import { SCHOOL_LEVEL_OPTIONS } from '@/app/lib/school-level';
import AnimatedModal from '@/app/components/AnimatedModal';
import AppIcon from '@/app/components/AppIcon';

interface ClassActionModalProps {
  isOpen: boolean;
  initialMode: 'join' | 'create';
  onClose: () => void;
  user: UserData;
  onSuccess: (newOrJoinedClass: ClassItem) => void;
}

const BANNER_THEME_OPTIONS: Array<{
  value: ClassItem['bannerTheme'];
  label: string;
  swatchClass: string;
}> = [
  { value: 'cyan', label: 'Biru', swatchClass: 'bg-blue-500' },
  { value: 'purple', label: 'Ungu', swatchClass: 'bg-violet-500' },
  { value: 'emerald', label: 'Hijau', swatchClass: 'bg-emerald-500' },
  { value: 'amber', label: 'Amber', swatchClass: 'bg-amber-500' },
];

export default function ClassActionModal({
  isOpen,
  initialMode,
  onClose,
  user,
  onSuccess,
}: ClassActionModalProps) {
  const { showSuccess, showError } = usePopup();
  const prefersReducedMotion = useReducedMotion();
  const isTeacher = user.role === 'Teacher';
  const [selectedMode, setSelectedMode] = useState<'join' | 'create' | null>(
    null,
  );
  const mode: 'join' | 'create' = isTeacher
    ? (selectedMode ?? initialMode)
    : 'join';
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [classCode, setClassCode] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [schoolLevel, setSchoolLevel] = useState<string>(
    user.schoolLevel || 'SMP',
  );
  const [bannerTheme, setBannerTheme] =
    useState<ClassItem['bannerTheme']>('cyan');

  const isCreateMode = mode === 'create' && isTeacher;
  const isCodeComplete = classCode.trim().length === 6;

  const handleClose = () => {
    if (submitting) return;
    setSelectedMode(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = isCreateMode
        ? await apiClient.createClass({
            name,
            subject,
            schoolLevel,
            bannerTheme,
          })
        : await apiClient.joinClass(classCode);

      await showSuccess(
        data.message,
        isCreateMode ? 'Kelas Dibuat!' : 'Berhasil Bergabung!',
      );
      setClassCode('');
      setName('');
      setSubject('');
      onSuccess(data.classItem);
      setSelectedMode(null);
      onClose();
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
    <AnimatedModal
      isOpen={isOpen}
      onClose={handleClose}
      size="md"
      accent={isCreateMode ? 'blue' : 'emerald'}
      disableClose={submitting}
      ariaLabelledBy="class-action-modal-title"
    >
      <div className="p-6 sm:p-7">
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors duration-200 ${
                isCreateMode
                  ? 'bg-accent-soft border-accent/35 text-accent-text'
                  : 'bg-success-soft border-success/35 text-success-text'
              }`}
            >
              <AppIcon
                name={
                  isCreateMode
                    ? 'solar:users-group-rounded-bold-duotone'
                    : 'solar:login-2-bold-duotone'
                }
                size={22}
              />
            </div>
            <div className="min-w-0">
              <span
                className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider mb-0.5 ${
                  isTeacher
                    ? 'bg-violet-soft text-violet-text border border-violet/30'
                    : 'bg-success-soft text-success-text border border-success/30'
                }`}
              >
                {isTeacher ? 'Ruang Pengajar' : 'Akun Student'}
              </span>
              <h2
                id="class-action-modal-title"
                className="font-heading text-lg sm:text-xl font-bold tracking-tight text-text-primary truncate"
              >
                {isCreateMode ? 'Buat Kelas Baru' : 'Gabung ke Kelas'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            disabled={submitting}
            aria-label="Tutup modal kelas"
            className="p-2 rounded-xl bg-inset hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer disabled:opacity-40 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Control dengan Sliding Pill (Khusus Teacher) */}
        {isTeacher && (
          <div
            role="tablist"
            aria-label="Mode aksi kelas"
            className="grid grid-cols-2 gap-1 p-1 mb-5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'create'}
              onClick={() => setSelectedMode('create')}
              className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer ${
                mode === 'create'
                  ? 'text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {mode === 'create' && (
                <motion.div
                  layoutId="class-action-tab-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 -z-10 rounded-lg bg-accent border-b-[3px] border-accent-lip shadow-xs"
                />
              )}
              <AppIcon name="solar:add-circle-bold-duotone" size={16} />
              <span>Buat Kelas</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === 'join'}
              onClick={() => setSelectedMode('join')}
              className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer ${
                mode === 'join'
                  ? 'text-[#0F131F]'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {mode === 'join' && (
                <motion.div
                  layoutId="class-action-tab-pill"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.01 }
                      : { type: 'spring', stiffness: 420, damping: 32 }
                  }
                  className="absolute inset-0 -z-10 rounded-lg bg-success border-b-[3px] border-success-lip shadow-xs"
                />
              )}
              <AppIcon name="solar:login-2-bold-duotone" size={16} />
              <span>Gabung Kelas</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence mode="wait" initial={false}>
            {isCreateMode ? (
              <motion.div
                key="create-class-fields"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? undefined : { opacity: 0, y: -6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-1.5">
                    Nama Kelas
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Kelas 8A - Reguler"
                    className="w-full px-3.5 py-2.5 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-1.5">
                    Mata Pelajaran
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Contoh: Ilmu Pengetahuan Alam"
                    className="w-full px-3.5 py-2.5 bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-1.5">
                    Jenjang / Kategori
                  </label>
                  <div className="relative">
                    <select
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
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-text-secondary mb-2">
                    Warna Banner Kelas
                  </label>
                  <div className="flex items-center gap-3">
                    {BANNER_THEME_OPTIONS.map((theme) => {
                      const isSelected = bannerTheme === theme.value;
                      return (
                        <button
                          key={theme.value}
                          type="button"
                          onClick={() => setBannerTheme(theme.value)}
                          aria-label={`Pilih warna banner ${theme.label}`}
                          aria-pressed={isSelected}
                          className={`w-9 h-9 rounded-xl ${theme.swatchClass} flex items-center justify-center transition-all duration-200 cursor-pointer ${
                            isSelected
                              ? 'scale-110 ring-2 ring-offset-2 ring-offset-surface ring-text-primary shadow-sm'
                              : 'opacity-70 hover:opacity-100 hover:scale-105'
                          }`}
                        >
                          {isSelected && (
                            <Check className="w-4 h-4 text-white stroke-[3]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="join-class-fields"
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? undefined : { opacity: 0, y: -6 }
                }
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-3"
              >
                <p className="text-xs text-text-secondary leading-relaxed">
                  Mintalah kode kelas (6 karakter) kepada pengajarmu, lalu
                  masukkan pada kolom di bawah ini.
                </p>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="class-code-input"
                      className="text-xs font-bold text-text-secondary"
                    >
                      Kode Kelas (6 Karakter)
                    </label>
                    <span
                      className={`px-2 py-0.5 rounded-md font-mono text-[11px] font-bold tabular-nums transition-colors ${
                        isCodeComplete
                          ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'bg-inset border border-slate-300 dark:border-border-subtle text-text-secondary'
                      }`}
                    >
                      {classCode.length}/6
                    </span>
                  </div>

                  <div className="rounded-xl bg-inset border-2 border-slate-300 dark:border-border-subtle focus-within:border-emerald-500 dark:focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/15 transition-all duration-200 px-3 py-1">
                    <input
                      id="class-code-input"
                      type="text"
                      required
                      maxLength={6}
                      value={classCode}
                      onChange={(e) =>
                        setClassCode(e.target.value.toUpperCase())
                      }
                      placeholder="QR7X9A"
                      className="w-full py-2.5 border-0 outline-none ring-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 shadow-none bg-transparent text-center font-mono text-xl font-extrabold tracking-[0.25em] text-text-primary placeholder:text-text-muted/60 uppercase tabular-nums"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer Aksi */}
          <div className="pt-4 mt-2 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-border-subtle">
            <button
              type="button"
              onClick={handleClose}
              disabled={submitting}
              className="px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-secondary hover:text-text-primary transition-colors cursor-pointer disabled:opacity-40"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={submitting}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border-b-4 active:border-b-0 active:translate-y-[2px] transition-all duration-200 ease-out cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isCreateMode
                  ? 'bg-accent hover:bg-accent-hover border-accent-lip text-white'
                  : 'bg-success hover:bg-success-hover border-success-lip text-[#0F131F]'
              }`}
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <AppIcon
                  name={
                    isCreateMode
                      ? 'solar:add-circle-bold-duotone'
                      : 'solar:login-2-bold-duotone'
                  }
                  size={17}
                />
              )}
              <span>
                {isCreateMode ? 'Buat Kelas' : 'Gabung Sekarang'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </AnimatedModal>
  );
}
