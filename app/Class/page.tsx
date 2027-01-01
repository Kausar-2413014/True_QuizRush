'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Users, PlusCircle, LogIn, Loader2, School } from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import ClassCard from '@/app/Class/components/ClassCard';
import ClassActionModal from '@/app/Class/components/ClassActionModal';
import { ClassItem } from '@/app/types/api';
import { apiClient } from '@/app/lib/api-client';

export default function ClassPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [classModalOpen, setClassModalOpen] = useState<boolean>(false);
  const [classModalMode, setClassModalMode] = useState<'join' | 'create'>('join');

  const router = useRouter();

  const fetchClasses = useCallback(async () => {
    try {
      const data = await apiClient.getClasses();
      setClasses(data.classes || []);
    } catch (error) {
      console.error('Gagal memuat daftar kelas:', error);
    }
  }, []);

  useEffect(() => {
    const initPage = async () => {
      try {
        const userData: UserData | null = await apiClient.getCurrentUser();
        if (!userData) {
          router.push('/Login');
          return;
        }
        setUser(userData);
        await fetchClasses();
      } catch (error) {
        console.error('Gagal memuat halaman Class:', error);
        router.push('/Login');
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [router, fetchClasses]);

  const openJoinModal = () => {
    setClassModalMode('join');
    setClassModalOpen(true);
  };

  const openCreateModal = () => {
    setClassModalMode('create');
    setClassModalOpen(true);
  };

  if (loading || !user) {
    return (
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium">Memuat ruang kelas...</p>
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'Teacher';

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#34506D]">
            <div>
              <h1 className="font-heading text-2xl font-bold text-[#F2F6FB] flex items-center gap-2.5">
                <Users className="w-6 h-6 text-[#C4D2E1]" />
                <span>Daftar Kelas</span>
              </h1>
              <p className="text-xs text-[#C4D2E1] mt-1">
                {isTeacher
                  ? 'Kelola kelas yang Anda ajar atau bergabung ke kelas rekan pengajar lain.'
                  : 'Lihat kelas yang kamu ikuti atau gabung ke kelas baru menggunakan kode dari guru.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openJoinModal}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392] text-[#F2F6FB] text-xs md:text-sm font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Gabung Kelas</span>
              </button>

              {isTeacher && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="flex items-center gap-2 px-4 py-2.5 bg-[#F2F6FB] hover:bg-[#E1E8F0] text-[#0A1B2E] text-xs md:text-sm font-bold rounded-xl transition-colors active:scale-95 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Buat Kelas</span>
                </button>
              )}
            </div>
          </div>

          {classes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {classes.map((cls) => (
                <ClassCard
                  key={cls.id}
                  classData={cls}
                  currentUsername={user.username}
                />
              ))}
            </div>
          ) : (
            <div className="w-full qr-card rounded-2xl p-12 flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 bg-[#E1E8F0] rounded-full flex items-center justify-center mb-5 border border-[#C4D2E1]">
                <School className="w-10 h-10 text-[#112A46]" />
              </div>
              <h3 className="font-heading text-xl font-bold text-[#0A1B2E] mb-2">
                Belum Ada Kelas
              </h3>
              <p className="text-sm text-[#34506D] max-w-md font-medium">
                {isTeacher
                  ? 'Anda belum membuat atau bergabung dengan kelas mana pun. Mulai buat kelas pertama Anda untuk membagikan kode kepada siswa.'
                  : 'Kamu belum bergabung ke kelas mana pun. Minta kode kelas kepada gurumu lalu klik tombol Gabung Kelas.'}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openJoinModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#0A1B2E] text-xs font-bold rounded-full transition-colors active:scale-95 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Gabung Kelas</span>
                </button>

                {isTeacher && (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold rounded-full transition-colors active:scale-95 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Buat Kelas Pertama</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <ClassActionModal
        isOpen={classModalOpen}
        initialMode={classModalMode}
        onClose={() => setClassModalOpen(false)}
        user={user}
        onSuccess={() => fetchClasses()}
      />

      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />
    </div>
  );
}