'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  Flame,
  GraduationCap,
  Layers,
  Settings,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import { usePopup } from '@/app/components/PopupProvider';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import { formatSchoolLevel } from '@/app/lib/school-level';

export interface UserData {
  name: string;
  username: string;
  schoolLevel: string;
  role: string;
  avatarUrl?: string | null;
  coins?: number;
}

interface ProgressStatsSnapshot {
  totalXp: number;
  completedCount: number;
  availableQuizzesCompleted: number;
  availableQuizzesTotal: number;
  overallAccuracy: number;
  streakDays: number;
}

interface UserProfileCardProps {
  user: UserData;
  externalCoins?: number | null;
  onCoinsChange?: (newCoins: number) => void;
  totalQuizzes?: number;
  recommendedCount?: number;
  teacherQuizCount?: number;
}

const DEFAULT_STATS: ProgressStatsSnapshot = {
  totalXp: 0,
  completedCount: 0,
  availableQuizzesCompleted: 0,
  availableQuizzesTotal: 0,
  overallAccuracy: 0,
  streakDays: 0,
};

export default function UserProfileCard({
  user,
  externalCoins = null,
  onCoinsChange,
  totalQuizzes = 0,
  recommendedCount = 0,
  teacherQuizCount = 0,
}: UserProfileCardProps) {
  const router = useRouter();
  const { showError } = usePopup();
  const [fetchedCoins, setFetchedCoins] = useState<number>(user.coins ?? 0);
  const [claimed, setClaimed] = useState<boolean>(false);
  const [claiming, setClaiming] = useState<boolean>(false);
  const [stats, setStats] = useState<ProgressStatsSnapshot>(DEFAULT_STATS);

  const coins = externalCoins !== null ? externalCoins : fetchedCoins;

  useEffect(() => {
    let active = true;
    const syncProfileAndStats = async () => {
      try {
        const [shopResult, progressResult] = await Promise.allSettled([
          apiClient.getShopData(),
          apiClient.getProgressHistory(user.username, 'ALL'),
        ]);
        if (!active) return;

        if (shopResult.status === 'fulfilled' && shopResult.value) {
          const data = shopResult.value;
          if (typeof data.profile?.coins === 'number') {
            setFetchedCoins(data.profile.coins);
          }
          if (typeof data.dailyClaimedToday === 'boolean') {
            setClaimed(data.dailyClaimedToday);
          }
        }

        if (progressResult.status === 'fulfilled' && progressResult.value) {
          const summary = progressResult.value.summary || {};
          setStats({
            totalXp: Number(summary.totalXp) || 0,
            completedCount: Number(summary.completedCount) || 0,
            availableQuizzesCompleted:
              Number(summary.availableQuizzesCompleted) || 0,
            availableQuizzesTotal: Number(summary.availableQuizzesTotal) || 0,
            overallAccuracy: Number(summary.overallAccuracy) || 0,
            streakDays: Number(summary.streakDays) || 0,
          });
        }
      } catch {
        // Abaikan jika gagal sinkronisasi awal
      }
    };
    void syncProfileAndStats();
    return () => {
      active = false;
    };
  }, [user.username, user.schoolLevel]);

  const handleClaimCoins = async () => {
    if (claimed || claiming) return;
    setClaiming(true);
    try {
      const data = await apiClient.claimDailyCoins();
      if (typeof data.newCoins === 'number') {
        setFetchedCoins(data.newCoins);
        onCoinsChange?.(data.newCoins);
        setClaimed(true);
      }
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Gagal mengklaim bonus harian.';
      if (msg.toLowerCase().includes('sudah diklaim')) {
        setClaimed(true);
      } else {
        await showError(msg, 'Klaim Gagal');
      }
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="space-y-2.5 flex flex-col">
      {/* Header Judul "Statistik & Profil" -> /Progress */}
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="text-base md:text-lg font-extrabold text-white">
          Statistik &amp; Profil
        </h2>
        <button
          type="button"
          onClick={() => router.push('/Progress')}
          title="Lihat halaman My Progress lengkap"
          className="text-gray-300 hover:text-cyan-300 transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-bold"
        >
          <span>Progress</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Main Card — Ukuran Kompak dengan Statistik Mengisi Sisi Kiri & Kanan Cincin */}
      <div className="bg-linear-to-b from-[#1a2248]/95 via-[#151c36]/95 to-[#11152c]/95 border border-cyan-500/30 rounded-3xl p-4 sm:p-5 shadow-[0_0_28px_rgba(34,211,238,0.12)] flex flex-col justify-between gap-4">
        {/* Baris Identitas Atas */}
        <div className="flex items-center justify-between gap-2">
          <div
            onClick={() => router.push('/Account')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
          >
            <UserAvatar
              avatarUrl={user.avatarUrl}
              name={user.name}
              size="sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="text-xs font-extrabold text-white truncate group-hover:text-cyan-300 transition-colors">
                  {user.name}
                </p>
                {user.role === 'Admin' && (
                  <DeveloperBadge compact className="shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-cyan-300/80 truncate">
                {user.role} • {formatSchoolLevel(user.schoolLevel)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => router.push('/Achievement')}
              title="Pencapaian & Badge"
              className="p-1.5 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 text-amber-300 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/Account')}
              title="Pengaturan Akun & Foto Profil"
              className="p-1.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-gray-300 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/Shop')}
              title="QuizRush Shop"
              aria-label="QuizRush Shop"
              className="p-1.5 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 cursor-pointer"
            >
              <Image
                src="/icons/shopping-bag.png"
                alt="QuizRush Shop"
                width={14}
                height={14}
                className="w-3.5 h-3.5 object-contain brightness-0 invert opacity-80"
              />
            </button>
          </div>
        </div>

        {/* Center HUD: 2 Stat Kiri + Cincin Koin Tengah + 2 Stat Kanan */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
            {/* Sisi Kiri Cincin: Total XP & Streak */}
            <div className="flex flex-col gap-2 min-w-0">
              <div className="rounded-2xl bg-[#0b1026]/80 border border-purple-500/30 px-2.5 py-2 flex flex-col justify-center">
                <div className="flex items-center gap-1 text-[9px] font-bold text-purple-300">
                  <Award className="w-3 h-3 shrink-0" />
                  <span className="truncate">Total XP</span>
                </div>
                <span className="text-sm font-black text-white tabular-nums leading-tight mt-0.5 truncate">
                  {stats.totalXp.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="rounded-2xl bg-[#0b1026]/80 border border-amber-500/30 px-2.5 py-2 flex flex-col justify-center">
                <div className="flex items-center gap-1 text-[9px] font-bold text-amber-300">
                  <Flame className="w-3 h-3 text-orange-400 shrink-0" />
                  <span className="truncate">Streak</span>
                </div>
                <span className="text-sm font-black text-white tabular-nums leading-tight mt-0.5 truncate">
                  {stats.streakDays} Hari
                </span>
              </div>
            </div>

            {/* Tengah: Cincin Saldo Koin Ringkas */}
            <div className="relative w-28 h-28 sm:w-30 sm:h-30 flex items-center justify-center shrink-0">
              <div className="absolute inset-0.5 rounded-full bg-linear-to-tr from-cyan-500/40 via-purple-500/35 to-amber-400/40 blur-md animate-pulse" />
              <div className="absolute inset-1 rounded-full bg-linear-to-br from-amber-400 via-cyan-400 to-purple-500 p-1 shadow-[0_0_20px_rgba(34,211,238,0.35)]">
                <div className="w-full h-full rounded-full bg-[#0e1430] flex flex-col items-center justify-center text-center px-2">
                  <span className="text-[8px] font-bold uppercase tracking-wider text-gray-400">
                    Saldo
                  </span>
                  <span className="text-xl font-black text-[#ffcf40] tabular-nums leading-tight">
                    {coins.toLocaleString('id-ID')}
                  </span>
                  <span className="text-[9px] font-bold text-amber-300/80">
                    Koin Shop
                  </span>
                </div>
              </div>
            </div>

            {/* Sisi Kanan Cincin: Akurasi & Kuis Selesai */}
            <div className="flex flex-col gap-2 min-w-0">
              <div className="rounded-2xl bg-[#0b1026]/80 border border-cyan-500/30 px-2.5 py-2 flex flex-col justify-center">
                <div className="flex items-center gap-1 text-[9px] font-bold text-cyan-300">
                  <Target className="w-3 h-3 shrink-0" />
                  <span className="truncate">Akurasi</span>
                </div>
                <span className="text-sm font-black text-white tabular-nums leading-tight mt-0.5 truncate">
                  {stats.overallAccuracy}%
                </span>
              </div>

              <div
                title={`${stats.availableQuizzesCompleted} dari ${stats.availableQuizzesTotal} kuis tersedia selesai (${stats.completedCount} total sesi)`}
                className="rounded-2xl bg-[#0b1026]/80 border border-emerald-500/30 px-2.5 py-2 flex flex-col justify-center"
              >
                <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-300">
                  <CheckCircle2 className="w-3 h-3 shrink-0" />
                  <span className="truncate">Selesai</span>
                </div>
                <span className="text-sm font-black text-white tabular-nums leading-tight mt-0.5 truncate">
                  {stats.availableQuizzesTotal > 0
                    ? `${stats.availableQuizzesCompleted}/${stats.availableQuizzesTotal}`
                    : `${stats.completedCount} Kuis`}
                </span>
              </div>
            </div>
          </div>

          {/* Tombol Klaim Harian */}
          <button
            type="button"
            onClick={handleClaimCoins}
            disabled={claimed || claiming}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 transition-all ${
              claimed
                ? 'bg-white/5 text-gray-400 border border-white/10 cursor-not-allowed'
                : 'bg-linear-to-r from-[#ffb800] to-amber-500 hover:brightness-110 text-[#0b1026] shadow-[0_0_16px_rgba(255,184,0,0.4)] active:scale-95 cursor-pointer'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>
              {claiming
                ? 'Mengklaim...'
                : claimed
                ? 'Bonus Harian Diklaim'
                : 'Klaim +500 Koin Harian'}
            </span>
          </button>
        </div>

        {/* 3 Circular Stat Badges di Bawah */}
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/10 text-center">
          <div className="flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-xs font-black text-white tabular-nums">
              {totalQuizzes}
            </span>
            <span className="text-[9px] text-gray-400 font-semibold">
              Total Quiz
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.2)]">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xs font-black text-white tabular-nums">
              {recommendedCount}
            </span>
            <span className="text-[9px] text-gray-400 font-semibold">
              Rekomendasi
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.2)]">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-xs font-black text-white tabular-nums">
              {teacherQuizCount}
            </span>
            <span className="text-[9px] text-gray-400 font-semibold">
              Quiz Guru
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
