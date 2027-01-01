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
  cyan: 'bg-cyan-600',
  purple: 'bg-purple-600',
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-500',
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
      <div className="h-full rounded-2xl qr-card p-4 sm:p-5 flex flex-col justify-between gap-3.5">
        {/* Header Pintasan Kelas */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#112A46] text-[#F2F6FB] text-[10px] font-bold uppercase tracking-wider shrink-0">
              <Users className="w-3 h-3" />
              Kelas Saya
            </span>
            <span className="font-mono-num px-2 py-0.5 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[10px] font-bold text-[#112A46]">
              {classes.length}
            </span>
          </div>

          <Link
            href="/Class"
            className="text-[11px] font-semibold text-[#34506D] hover:text-[#0A1B2E] inline-flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>Semua Kelas</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Daftar Kelas Mini (Simple & Ringkas) */}
        <div className="flex-1 min-h-32">
          {loading ? (
            <div className="h-full flex items-center justify-center gap-2 text-xs text-[#557392] py-6">
              <Loader2 className="w-4 h-4 text-[#557392] animate-spin" />
              <span>Memuat kelas...</span>
            </div>
          ) : classes.length === 0 ? (
            <div className="h-full rounded-xl bg-[#E1E8F0] border border-dashed border-[#A1B2C4] p-4 flex flex-col items-center justify-center text-center gap-1.5">
              <School className="w-6 h-6 text-[#557392]" />
              <p className="text-xs font-bold text-[#112A46]">
                Belum ada kelas tergabung
              </p>
              <p className="text-[11px] text-[#557392]">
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
                    className="w-full group flex items-center justify-between gap-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#E1E8F0] border border-[#C4D2E1] hover:border-[#557392] px-3 py-2 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold text-[#F2F6FB] ${avatarStyle}`}
                      >
                        {initial}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-[#0A1B2E] truncate group-hover:text-[#34506D] transition-colors">
                            {cls.name}
                          </p>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-semibold shrink-0 ${
                              isOwnTeacher
                                ? 'bg-[#112A46] text-[#F2F6FB]'
                                : 'bg-[#E1E8F0] text-[#34506D]'
                            }`}
                          >
                            {isOwnTeacher ? 'Pengajar' : 'Siswa'}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#557392] truncate mt-0.5">
                          {cls.subject} • {formatSchoolLevel(cls.schoolLevel)} •{' '}
                          <span className="font-mono font-semibold text-[#112A46]">
                            {cls.code}
                          </span>
                        </p>
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-[#7A8CA6] group-hover:text-[#112A46] shrink-0 transition-transform group-hover:translate-x-0.5" />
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
          className="w-full py-2.5 px-4 rounded-xl qr-btn-cyan text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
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
