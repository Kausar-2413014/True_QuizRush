'use client';

import React from 'react';
import { Search, Home, Trophy, TrendingUp, Users, Plus, LogOut } from 'lucide-react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { apiClient } from '@/app/lib/api-client';

interface DashboardNavbarProps {
  role?: string;
  onOpenCreateQuiz: () => void;
}

export default function DashboardNavbar({ role, onOpenCreateQuiz }: DashboardNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await apiClient.logout();
    router.push('/Login');
  };

  // Deteksi rute aktif untuk garis bawah biru neon
  const isBeranda = pathname === '/Dashboard';
  const isAchievement = pathname?.startsWith('/Achievement');
  const isProgress = pathname?.startsWith('/Progress');
  const isKelas = pathname?.startsWith('/Class');

  const getNavLinkClass = (isActive?: boolean) =>
    `flex items-center gap-1.5 pb-1 text-sm whitespace-nowrap transition-colors ${
      isActive
        ? 'text-cyan-400 font-bold border-b-2 border-cyan-400'
        : 'text-gray-400 hover:text-cyan-300 font-medium border-b-2 border-transparent'
    }`;

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#0b1026]/85 backdrop-blur-md border-b border-cyan-500/30 shadow-[0_4px_30px_rgba(0,195,255,0.1)] px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/Dashboard" className="flex items-center gap-2 shrink-0">
          <img
            src="/quiz-rush-logo.svg"
            alt="QuizRush"
            className="w-10 h-10 object-contain drop-shadow-[0_0_10px_rgba(0,195,255,0.8)]"
          />
          <span className="text-xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-cyan-400 to-blue-500 hidden xl:block">
            QuizRush
          </span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-xs hidden lg:flex items-center relative">
          <Search className="absolute left-3 w-4 h-4 text-cyan-300/70" />
          <input
            type="text"
            placeholder="Temukan quiz..."
            className="w-full pl-10 pr-4 py-2 bg-[#1a2342] border border-cyan-500/30 rounded-full text-sm text-white placeholder-cyan-200/50 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 transition-all"
          />
        </div>

        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-5 xl:gap-7">
          <Link href="/Dashboard" className={getNavLinkClass(isBeranda)}>
            <Home className="w-4 h-4" /> Beranda
          </Link>

          <Link href="/Achievement" className={getNavLinkClass(isAchievement)}>
            <Trophy className="w-4 h-4" /> Achievement
          </Link>

          <Link href="/Progress" className={getNavLinkClass(isProgress)}>
            <TrendingUp className="w-4 h-4" /> My Progress
          </Link>

          <Link href="/Class" className={getNavLinkClass(isKelas)}>
            <Users className="w-4 h-4" /> Kelas
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCreateQuiz}
            className="flex items-center gap-2 px-4 py-2 bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs md:text-sm font-bold rounded-full shadow-[0_0_15px_rgba(0,195,255,0.4)] transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>{role === 'Student' ? 'Buat Quiz Latihan' : 'Buat Quiz'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title="Keluar Akun"
            className="flex items-center gap-1.5 px-3 py-2 bg-red-500/15 hover:bg-red-500/30 border border-red-500/30 text-red-300 text-xs font-bold rounded-full transition-all whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </nav>
  );
}