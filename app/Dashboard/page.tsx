'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Target, Sparkles, Activity, FileQuestion, Loader2, Plus } from 'lucide-react';
import Background from '../Login/components/Background';
import DashboardNavbar from './components/DashboardNavbar';
import GameCodeInput from './components/GameCodeInput';
import UserProfileCard, { UserData } from './components/UserProfileCard';
import CreateQuizModal from './components/CreateQuizModal';

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUserSession = async () => {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data: UserData = await res.json();
          setUser(data);
        } else {
          router.push('/Login');
        }
      } catch (error) {
        console.error('Gagal memuat data profil:', error);
        router.push('/Login');
      } finally {
        setLoading(false);
      }
    };

    fetchUserSession();
  }, [router]);

  if (loading || !user) {
    return (
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium">Memuat data akun...</p>
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'Teacher';

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
      {/* Animasi Background */}
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar 
          role={user.role} 
          onOpenCreateQuiz={() => setIsCreateModalOpen(true)} 
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6">
          
          {/* Top Section: Game Code & Profile */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
            <div className="lg:col-span-2">
              <GameCodeInput />
            </div>
            <div className="lg:col-span-1">
              <UserProfileCard user={user} />
            </div>
          </div>

          {/* Rekomendasi Section (Empty State) */}
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" /> 
                Rekomendasi Jenjang {user.schoolLevel}
              </h2>
            </div>

            <div className="w-full bg-[#151c36]/80 backdrop-blur-sm border border-cyan-900/50 rounded-2xl p-12 flex flex-col items-center justify-center text-center shadow-[0_0_20px_rgba(0,0,0,0.2)]">
              <div className="w-20 h-20 bg-[#0b1026] rounded-full flex items-center justify-center mb-5 border-2 border-cyan-500/30 shadow-[0_0_15px_rgba(0,195,255,0.2)]">
                <FileQuestion className="w-10 h-10 text-cyan-400" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2 tracking-wide">
                Belum Ada Kuis Jenjang {user.schoolLevel}
              </h3>
              <p className="text-sm text-gray-400 max-w-md font-medium">
                {isTeacher
                  ? `Halo ${user.name}, saat ini belum ada soal untuk jenjang ${user.schoolLevel} di server. Buat Quiz Ulangan atau Quiz Latihan pertama Anda sekarang.`
                  : `Halo ${user.name}, saat ini belum ada soal untuk jenjang ${user.schoolLevel} di server. Kamu bisa membuat Quiz Latihan mandiri atau memasukkan kode game di atas.`
                }
              </p>

              <button
                type="button"
                onClick={() => setIsCreateModalOpen(true)}
                className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-bold rounded-full shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>
                  {isTeacher
                    ? `Buat Quiz Ulangan / Latihan (${user.schoolLevel})`
                    : `Buat Quiz Latihan Pertama (${user.schoolLevel})`}
                </span>
              </button>
            </div>
          </div>

          {/* Tantangan Harian Section (Empty State) */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-yellow-400" /> Tantangan Harian
              </h2>
            </div>
            
            <div className="w-full bg-[#151c36]/50 backdrop-blur-sm border border-dashed border-gray-600 rounded-2xl p-8 flex flex-col items-center justify-center text-center">
              <Activity className="w-8 h-8 text-gray-500 mb-3" />
              <p className="text-sm text-gray-500 font-medium">
                Tantangan harian untuk jenjang {user.schoolLevel} akan terbuka setelah ada kuis yang ditambahkan.
              </p>
            </div>
          </div>

        </main>
      </div>

      {/* Modal Pemilihan Jenis Quiz (Latihan vs Ulangan) */}
      <CreateQuizModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        user={user}
      />
    </div>
  );
}