'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  ChevronRight,
  Loader2,
  LogIn,
  School,
  Users,
} from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { ClassItem } from '@/app/types/api';
import { UserData } from './UserProfileCard';
import ClassActionModal from '@/app/Class/components/ClassActionModal';

interface QuickJoinClassCardProps {
  user: UserData;
}

const BANNER_BADGE_STYLES: Record<ClassItem['bannerTheme'], string> = {
  cyan: 'bg-linear-to-br from-cyan-500 to-blue-600',
  purple: 'bg-linear-to-br from-purple-500 to-indigo-600',
  emerald: 'bg-linear-to-br from-emerald-500 to-teal-600',
  amber: 'bg-linear-to-br from-amber-400 to-orange-500',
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
      <div className="h-full rounded-3xl bg-linear-to-b from-[#17234d]/95 via-[#151c36]/95 to-[#121630]/95 border border-emerald-400/35 p-4 sm:p-5 shadow-[0_0_25px_rgba(16,185,129,0.12)] flex flex-col justify-between gap-3.5">
        {/* Header Pintasan Kelas */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-extrabold uppercase tracking-wider shrink-0">
              <Users className="w-3 h-3" />
              Kelas Saya
            </span>
            <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-gray-200 tabular-nums">
              {classes.length}
            </span>
          </div>

          <Link
            href="/Class"
            className="text-[11px] font-bold text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1 shrink-0"
          >
            <span>Semua Kelas</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Daftar Kelas Mini (Simple & Ringkas) */}
        <div className="flex-1 min-h-32">
          {loading ? (
            <div className="h-full flex items-center justify-center gap-2 text-xs text-gray-400 py-6">
              <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />
              <span>Memuat kelas...</span>
            </div>
          ) : classes.length === 0 ? (
            <div className="h-full rounded-2xl bg-[#0b1026]/70 border border-dashed border-white/10 p-4 flex flex-col items-center justify-center text-center gap-1.5">
              <School className="w-6 h-6 text-emerald-300/70" />
              <p className="text-xs font-bold text-gray-200">
                Belum ada kelas tergabung
              </p>
              <p className="text-[11px] text-gray-400">
                Klik tombol di bawah untuk gabung menggunakan kode kelas.
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto pr-0.5">
              {classes.map((cls) => {
                const isOwnTeacher =
                  cls.teacherUsername?.toLowerCase() ===
                  user.username.toLowerCase();
                const avatarStyle =
                  BANNER_BADGE_STYLES[cls.bannerTheme] ||
                  BANNER_BADGE_STYLES.cyan;
                const initial = (cls.name || 'K').trim().charAt(0).toUpperCase();

                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => router.push(`/Class/${cls.id}`)}
                    className="w-full group flex items-center justify-between gap-2.5 rounded-2xl bg-[#0b1026]/80 hover:bg-[#10183a] border border-white/10 hover:border-emerald-400/50 px-3 py-2 text-left transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center text-xs font-black text-white shadow-sm ${avatarStyle}`}
                      >
                        {initial}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-extrabold text-white truncate group-hover:text-emerald-300 transition-colors">
                            {cls.name}
                          </p>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold shrink-0 ${
                              isOwnTeacher
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-cyan-500/15 text-cyan-200'
                            }`}
                          >
                            {isOwnTeacher ? 'Pengajar' : 'Siswa'}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 truncate mt-0.5">
                          {cls.subject} • {formatSchoolLevel(cls.schoolLevel)} •{' '}
                          <span className="font-mono text-emerald-300/90">
                            {cls.code}
                          </span>
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-emerald-300 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tombol Gabung Kelas -> Membuka Pop-Up Modal */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full py-2.5 px-4 rounded-xl bg-linear-to-r from-emerald-400 to-teal-500 hover:brightness-110 text-[#071324] text-xs sm:text-sm font-black shadow-[0_0_16px_rgba(16,185,129,0.35)] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
        >
          <LogIn className="w-4 h-4" />
          <span>Gabung Kelas</span>
        </button>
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
