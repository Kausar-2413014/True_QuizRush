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
import { ClassItem } from '@/app/api/classes/route';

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
      const res = await fetch('/api/classes');
      if (res.ok) {
        const data = await res.json();
        setClasses(data.classes || []);
      }
    } catch (error) {
      console.error('Gagal memuat daftar kelas:', error);
    }
  }, []);

  useEffect(() => {
    const initPage = async () => {
      try {
        const userRes = await fetch('/api/auth/me');
        if (!userRes.ok) {
          router.push('/Login');
          return;
        }
        const userData: UserData = await userRes.json();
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
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium">Memuat ruang kelas...</p>
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'Teacher';

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-cyan-500/20">
            <div>
              <h1 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
                <Users className="w-6 h-6 text-cyan-400" />
                <span>Daftar Kelas</span>
              </h1>
              <p className="text-xs text-gray-400 mt-1">
                {isTeacher
                  ? 'Kelola kelas yang Anda ajar atau bergabung ke kelas rekan pengajar lain.'
                  : 'Lihat kelas yang kamu ikuti atau gabung ke kelas baru menggunakan kode dari guru.'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openJoinModal}
                className="flex items-center gap-2 px-4 py-2.5 bg-[#151c36] hover:bg-[#1e284d] border border-cyan-400/50 text-cyan-300 text-xs md:text-sm font-bold rounded-xl shadow-[0_0_15px_rgba(0,195,255,0.15)] transition-all active:scale-95"
              >
                <LogIn className="w-4 h-4" />
                <span>Gabung Kelas</span>
              </button>

              {isTeacher && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs md:text-sm font-bold rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all active:scale-95"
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
            <div className="w-full bg-[#151c36]/80 backdrop-blur-sm border border-cyan-900/50 rounded-2xl p-12 flex flex-col items-center justify-center text-center shadow-[0_0_20px_rgba(0,0,0,0.2)]">
              <div className="w-20 h-20 bg-[#0b1026] rounded-full flex items-center justify-center mb-5 border-2 border-cyan-500/30 shadow-[0_0_15px_rgba(0,195,255,0.2)]">
                <School className="w-10 h-10 text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">
                Belum Ada Kelas
              </h3>
              <p className="text-sm text-gray-400 max-w-md font-medium">
                {isTeacher
                  ? 'Anda belum membuat atau bergabung dengan kelas mana pun. Mulai buat kelas pertama Anda untuk membagikan kode kepada siswa.'
                  : 'Kamu belum bergabung ke kelas mana pun. Minta kode kelas kepada gurumu lalu klik tombol Gabung Kelas.'}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openJoinModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0b1026] hover:bg-[#1a2342] border border-cyan-400/50 text-cyan-300 text-xs font-bold rounded-full transition-all active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Gabung Kelas</span>
                </button>

                {isTeacher && (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-linear-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white text-xs font-bold rounded-full shadow-[0_0_15px_rgba(168,85,247,0.4)] transition-all active:scale-95"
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