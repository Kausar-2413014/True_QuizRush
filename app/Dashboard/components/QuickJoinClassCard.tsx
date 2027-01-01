'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ChevronRight,
  Loader2,
  School,
} from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { ClassItem } from '@/app/types/api';
import { UserData } from './UserProfileCard';
import ClassActionModal from '@/app/Class/components/ClassActionModal';
import AppIcon from '@/app/components/AppIcon';

interface QuickJoinClassCardProps {
  user: UserData;
}

const CLASS_BADGE_COLORS: Record<ClassItem['bannerTheme'], string> = {
  cyan: 'bg-accent text-white',
  purple: 'bg-violet text-white',
  emerald: 'bg-success text-[#0F131F]',
  amber: 'bg-reward text-[#0F131F]',
};

export default function QuickJoinClassCard({
  user,
}: QuickJoinClassCardProps) {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [modalOpen, setModalOpen] = useState<boolean>(false);

  const loadClasses = useCallback(async () => {
    try {
      const data = await apiClient.getClasses();
      const list: ClassItem[] = Array.isArray(data?.classes)
        ? data.classes
        : Array.isArray(data)
          ? data
          : [];
      setClasses(list);
    } catch {
      // Abaikan jika gagal memuat daftar kelas
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initClasses = async () => {
      try {
        const data = await apiClient.getClasses();
        if (!active) return;
        const list: ClassItem[] = Array.isArray(data?.classes)
          ? data.classes
          : Array.isArray(data)
            ? data
            : [];
        setClasses(list);
      } catch {
        // Abaikan jika gagal memuat daftar kelas awal
      } finally {
        if (active) setLoading(false);
      }
    };
    void initClasses();
    return () => {
      active = false;
    };
  }, []);

  const handleClassJoined = (joinedClass: ClassItem) => {
    void loadClasses();
    if (joinedClass?.id) {
      router.push(`/Class/${joinedClass.id}`);
    }
  };

  return (
    <>
      <div className="space-y-3">
        {/* Header Pintasan Kelas */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-success-soft border border-success/30 text-success-text flex items-center justify-center shrink-0">
              <AppIcon name="solar:users-group-rounded-bold-duotone" size={16} />
            </div>
            <h2 className="font-heading text-base font-bold text-text-primary">
              Kelas Saya
            </h2>
            <span className="text-xs font-mono font-bold text-text-muted tabular-nums">
              ({classes.length})
            </span>
          </div>

          <Link
            href="/Class"
            className="text-xs font-bold text-success-text hover:underline inline-flex items-center gap-1 transition-colors shrink-0"
          >
            <span>Semua Kelas</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none p-5 flex flex-col justify-between gap-4 transition-colors duration-200">
          {/* Daftar Kelas Mini */}
          <div className="min-h-28">
            {loading ? (
              <div className="flex items-center justify-center gap-2 text-xs text-text-secondary py-8">
                <Loader2 className="w-4 h-4 text-success animate-spin" />
                <span>Memuat kelas...</span>
              </div>
            ) : classes.length === 0 ? (
              <div className="rounded-xl bg-inset border-2 border-dashed border-border-subtle p-5 flex flex-col items-center justify-center text-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-success-soft text-success-text flex items-center justify-center">
                  <School className="w-4 h-4" />
                </div>
                <p className="text-xs font-bold text-text-primary">
                  Belum ada kelas tergabung
                </p>
                <p className="text-[11px] text-text-secondary">
                  Gabung menggunakan kode 6 karakter dari pengajar.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-0.5">
                {classes.map((cls) => {
                  const isOwnTeacher =
                    cls.teacherUsername?.toLowerCase() ===
                    user.username.toLowerCase();
                  const initial = (cls.name || 'K')
                    .trim()
                    .charAt(0)
                    .toUpperCase();
                  const badgeColor =
                    CLASS_BADGE_COLORS[cls.bannerTheme] ||
                    CLASS_BADGE_COLORS.cyan;

                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => router.push(`/Class/${cls.id}`)}
                      className="w-full group flex items-center justify-between gap-3 rounded-xl bg-inset hover:bg-elevated border-2 border-border-subtle hover:border-border-strong px-3 py-2.5 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center font-heading text-sm font-bold ${badgeColor}`}
                        >
                          {initial}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-text-primary truncate group-hover:text-success-text transition-colors">
                              {cls.name}
                            </p>
                            <span
                              className={`text-[10px] font-bold shrink-0 ${
                                isOwnTeacher
                                  ? 'text-violet-text'
                                  : 'text-text-muted'
                              }`}
                            >
                              · {isOwnTeacher ? 'Pengajar' : 'Siswa'}
                            </span>
                          </div>
                          <p className="text-[11px] text-text-secondary truncate mt-0.5">
                            {cls.subject} · {formatSchoolLevel(cls.schoolLevel)}{' '}
                            ·{' '}
                            <span className="font-mono font-semibold text-success-text tabular-nums">
                              {cls.code}
                            </span>
                          </p>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-success-text shrink-0 transition-colors" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Tombol Tactile Emerald Gabung Kelas */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="w-full py-2.5 px-4 rounded-xl bg-success hover:bg-success-hover border-b-4 border-success-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all duration-200 ease-out cursor-pointer"
          >
            <AppIcon name="solar:login-2-bold-duotone" size={18} />
            <span>Gabung Kelas</span>
          </button>
        </div>
      </div>

      {/* Pop-Up Gabung / Buat Kelas */}
      <ClassActionModal
        isOpen={modalOpen}
        initialMode="join"
        onClose={() => setModalOpen(false)}
        user={user}
        onSuccess={handleClassJoined}
      />
    </>
  );
}
