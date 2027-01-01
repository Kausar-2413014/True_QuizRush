'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/app/lib/api-client';
import AppIcon from '@/app/components/AppIcon';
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
        <h2 className="font-heading text-base md:text-lg font-bold tracking-tight text-[#F2F6FB]">
          Statistik &amp; Profil
        </h2>
        <button
          type="button"
          onClick={() => router.push('/Progress')}
          title="Lihat halaman My Progress lengkap"
          className="text-[#C4D2E1] hover:text-[#F2F6FB] transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-bold"
        >
          <span>Progress</span>
          <AppIcon name="solar:arrow-right-bold-duotone" className="w-4 h-4" />
        </button>
      </div>

      {/* Main Card — Arctic Haze Front Layer */}
      <div className="qr-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4">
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
                <p className="text-xs font-bold text-[#0A1B2E] truncate group-hover:text-[#34506D] transition-colors">
                  {user.name}
                </p>
                {user.role === 'Admin' && (
                  <DeveloperBadge compact className="shrink-0" />
                )}
              </div>
              <p className="text-[10px] text-[#557392] truncate">
                {user.role} • {formatSchoolLevel(user.schoolLevel)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => router.push('/Achievement')}
              title="Pencapaian & Badge"
              className="p-1.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#34506D] transition-colors cursor-pointer"
            >
              <AppIcon name="fluent-color:trophy-24" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/Account')}
              title="Pengaturan Akun & Foto Profil"
              className="p-1.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[#34506D] transition-colors cursor-pointer"
            >
              <AppIcon name="solar:settings-bold-duotone" className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => router.push('/Shop')}
              title="QuizRush Shop"
              aria-label="QuizRush Shop"
              className="p-1.5 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] transition-colors cursor-pointer"
            >
              <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center HUD: 2 Stat Kiri + Cincin Koin Tengah + 2 Stat Kanan */}
        <div className="flex flex-col items-center gap-3">
          <div className="w-full grid grid-cols-[1fr_auto_1fr] items-center gap-2.5">
            {/* Sisi Kiri Cincin: Total XP & Streak */}
            <div className="flex flex-col gap-2 min-w-0">
              <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] px-2.5 py-2 flex flex-col justify-center">
                <div className="flex items-center gap-1 text-[9px] font-semibold text-[#34506D]">
                  <AppIcon name="fluent-color:ribbon-star-24" className="w-3.5 h-3.5" />
                  <span className="truncate">Total XP</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#0A1B2E] leading-tight mt-0.5 truncate">
                  {stats.totalXp.toLocaleString('id-ID')}
                </span>
              </div>

              <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] px-2.5 py-2 flex flex-col justify-center">
                <div className="flex items-center gap-1 text-[9px] font-semibold text-[#34506D]">
                  <AppIcon name="fluent-emoji-flat:fire" className="w-3.5 h-3.5" />
                  <span className="truncate">Streak</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#0A1B2E] leading-tight mt-0.5 truncate">
                  {stats.streakDays} Hari
                </span>
              </div>
            </div>

            {/* Tengah: Cincin Saldo Koin Ringkas */}
            <div className="relative w-28 h-28 sm:w-30 sm:h-30 flex items-center justify-center shrink-0">
              <div className="w-full h-full rounded-full bg-[#112A46] border-2 border-[#557392] ring-4 ring-[#E1E8F0] flex flex-col items-center justify-center text-center px-2 shadow-inner">
                <div className="flex items-center gap-1">
                  <AppIcon name="fluent-color:coin-multiple-24" className="w-3.5 h-3.5" />
                  <span className="text-[8px] font-semibold uppercase tracking-wider text-[#C4D2E1]">
                    Saldo
                  </span>
                </div>
                <span className="font-mono-num text-xl font-bold text-[#F2F6FB] leading-tight">
                  {coins.toLocaleString('id-ID')}
                </span>
                <span className="text-[9px] font-semibold text-[#A1B2C4]">
                  Koin Shop
                </span>
              </div>
            </div>

            {/* Sisi Kanan Cincin: Akurasi & Kuis Selesai */}
            <div className="flex flex-col gap-2 min-w-0">
              <div className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] px-2.5 py-2 flex flex-col justify-center">
                <div className="flex items-center gap-1 text-[9px] font-semibold text-[#34506D]">
                  <AppIcon name="fluent-emoji-flat:bullseye" className="w-3.5 h-3.5" />
                  <span className="truncate">Akurasi</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#0A1B2E] leading-tight mt-0.5 truncate">
                  {stats.overallAccuracy}%
                </span>
              </div>

              <div
                title={`${stats.availableQuizzesCompleted} dari ${stats.availableQuizzesTotal} kuis tersedia selesai (${stats.completedCount} total sesi)`}
                className="rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] px-2.5 py-2 flex flex-col justify-center"
              >
                <div className="flex items-center gap-1 text-[9px] font-semibold text-[#34506D]">
                  <AppIcon name="fluent-color:checkmark-circle-24" className="w-3.5 h-3.5" />
                  <span className="truncate">Selesai</span>
                </div>
                <span className="font-mono-num text-sm font-bold text-[#0A1B2E] leading-tight mt-0.5 truncate">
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
            className={`px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
              claimed
                ? 'bg-[#E1E8F0] text-[#7A8CA6] border border-[#C4D2E1] cursor-not-allowed'
                : 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] active:scale-95 cursor-pointer'
            }`}
          >
            <AppIcon name="fluent-color:coin-multiple-24" className="w-4 h-4" />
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
        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#E1E8F0] text-center">
          <div className="flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center text-[#112A46]">
              <AppIcon name="solar:layers-bold-duotone" className="w-4 h-4" />
            </div>
            <span className="font-mono-num text-xs font-bold text-[#0A1B2E]">
              {totalQuizzes}
            </span>
            <span className="text-[9px] text-[#557392] font-semibold">
              Total Quiz
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center text-[#34506D]">
              <AppIcon name="solar:stars-minimalistic-bold-duotone" className="w-4 h-4" />
            </div>
            <span className="font-mono-num text-xs font-bold text-[#0A1B2E]">
              {recommendedCount}
            </span>
            <span className="text-[9px] text-[#557392] font-semibold">
              Rekomendasi
            </span>
          </div>

          <div className="flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center text-[#112A46]">
              <AppIcon name="solar:square-academic-cap-bold-duotone" className="w-4 h-4" />
            </div>
            <span className="font-mono-num text-xs font-bold text-[#0A1B2E]">
              {teacherQuizCount}
            </span>
            <span className="text-[9px] text-[#557392] font-semibold">
              Quiz Guru
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
