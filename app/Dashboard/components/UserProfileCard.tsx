'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import { usePopup } from '@/app/components/PopupProvider';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import UserAvatar from '@/app/components/UserAvatar';
import AppIcon from '@/app/components/AppIcon';
import { formatSchoolLevel } from '@/app/lib/school-level';
import { NumberTicker } from '@/app/components/magicui/number-ticker';
import { BorderBeam } from '@/app/components/magicui/border-beam';
import { ShinyButton } from '@/app/components/magicui/shiny-button';
import { fireConfettiBurst } from '@/app/components/magicui/confetti';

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
  const claimBtnRef = useRef<HTMLButtonElement>(null);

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
        fireConfettiBurst(claimBtnRef.current);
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
    <div className="space-y-3 flex flex-col">
      {/* Header Judul */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-heading text-base font-bold text-text-primary">
          Statistik &amp; Profil
        </h2>
        <button
          type="button"
          onClick={() => router.push('/Progress')}
          title="Lihat halaman My Progress lengkap"
          className="text-accent-text hover:underline transition-colors cursor-pointer inline-flex items-center gap-1 text-xs font-bold"
        >
          <span>Progress</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Tactile Card */}
      <div className="bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none rounded-2xl p-5 flex flex-col gap-5 transition-colors duration-200">
        {/* Identitas & Quick Color-Coded Shortcuts */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => router.push('/Account')}
            className="flex items-center gap-3 min-w-0 text-left cursor-pointer group"
          >
            <UserAvatar
              avatarUrl={user.avatarUrl}
              name={user.name}
              size="sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <p className="text-sm font-bold text-text-primary truncate group-hover:text-accent-text transition-colors">
                  {user.name}
                </p>
                {user.role === 'Admin' && (
                  <DeveloperBadge compact className="shrink-0" />
                )}
              </div>
              <p className="text-xs font-medium text-text-secondary truncate">
                {user.role} · {formatSchoolLevel(user.schoolLevel)}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => router.push('/Achievement')}
              title="Pencapaian & Badge"
              aria-label="Pencapaian & Badge"
              className="p-2 rounded-xl bg-reward-soft hover:bg-reward/25 border border-reward/30 transition-colors cursor-pointer"
            >
              <AppIcon name="fluent-color:trophy-24" size={18} />
            </button>
            <button
              type="button"
              onClick={() => router.push('/Account')}
              title="Pengaturan Akun & Foto Profil"
              aria-label="Pengaturan Akun"
              className="p-2 rounded-xl bg-inset hover:bg-elevated border border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              <AppIcon name="solar:settings-bold-duotone" size={18} />
            </button>
            <button
              type="button"
              onClick={() => router.push('/Shop')}
              title="QuizRush Shop"
              aria-label="QuizRush Shop"
              className="p-2 rounded-xl bg-violet-soft hover:bg-violet/25 border border-violet/30 text-violet-text transition-colors cursor-pointer"
            >
              <AppIcon name="solar:bag-4-bold-duotone" size={18} />
            </button>
          </div>
        </div>

        {/* Metrik Utama: Saldo Koin Amber — Outer Wrapper p-[2px] agar BorderBeam 100% berjalan mulus di garis border terluar */}
        <div className="relative overflow-hidden rounded-2xl p-[2px] bg-amber-300/90 dark:bg-amber-500/25 transition-colors duration-200">
          <BorderBeam
            size={96}
            duration={6.5}
            borderRadius={16}
            colorFrom="#F59E0B"
            colorTo="#F97316"
          />

          <div className="relative z-10 rounded-[14px] bg-amber-50 dark:bg-[#1A1F31] p-4 space-y-3.5 transition-colors duration-200">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-reward-text">
                  Saldo Koin Shop
                </p>
                <div className="flex items-baseline gap-2 mt-1">
                  <NumberTicker
                    value={coins}
                    className="font-heading text-3xl font-bold text-text-primary tabular-nums leading-none"
                  />
                  <span className="text-xs font-bold text-reward-text">
                    Koin
                  </span>
                </div>
              </div>
              <div className="w-11 h-11 rounded-xl bg-amber-100/90 dark:bg-amber-500/15 border-2 border-amber-300/80 dark:border-amber-400/35 flex items-center justify-center shrink-0">
                <AppIcon name="fluent-color:coin-multiple-24" size={26} />
              </div>
            </div>

            {claimed ? (
              <button
                type="button"
                disabled
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 bg-elevated text-text-muted border-2 border-border-subtle cursor-not-allowed"
              >
                <AppIcon name="fluent-color:coin-multiple-24" size={17} className="opacity-65 grayscale" />
                <span>Bonus Harian Sudah Diklaim</span>
              </button>
            ) : (
              <ShinyButton
                ref={claimBtnRef}
                type="button"
                onClick={handleClaimCoins}
                disabled={claiming}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-2 bg-reward hover:bg-reward-hover text-[#0F131F] border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] disabled:opacity-60"
              >
                <AppIcon name="fluent-color:coin-multiple-24" size={18} />
                <span>
                  {claiming ? 'Mengklaim...' : 'Klaim +500 Koin Harian'}
                </span>
              </ShinyButton>
            )}
          </div>
        </div>

        {/* 4 Kotak Metrik Performa dengan Ikon Gamifikasi Berwarna Penuh */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Total XP — Violet + Fluent Color Ribbon Star */}
          <div className="rounded-xl bg-violet-50/90 dark:bg-violet-500/10 border-[1.5px] border-violet-200 dark:border-violet-500/25 p-3 flex items-center gap-2.5 transition-all duration-200 ease-out hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-violet-100/90 dark:bg-violet-500/20 border border-violet-300/70 dark:border-violet-400/30 flex items-center justify-center shrink-0">
              <AppIcon name="fluent-color:ribbon-star-24" size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-violet-700/80 dark:text-violet-300/90 truncate">
                Total XP
              </p>
              <p className="font-heading text-base font-bold text-text-primary tabular-nums leading-tight mt-0.5 truncate">
                <NumberTicker value={stats.totalXp} />
              </p>
            </div>
          </div>

          {/* Streak — Coral/Oranye + Fire Duotone */}
          <div className="rounded-xl bg-orange-50/90 dark:bg-orange-500/10 border-[1.5px] border-orange-200 dark:border-orange-500/25 p-3 flex items-center gap-2.5 transition-all duration-200 ease-out hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-orange-100/90 dark:bg-orange-500/20 border border-orange-300/70 dark:border-orange-400/30 flex items-center justify-center shrink-0">
              <AppIcon
                name="solar:fire-bold-duotone"
                size={22}
                className="text-orange-500"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-orange-700/80 dark:text-orange-300/90 truncate">
                Streak
              </p>
              <p className="font-heading text-base font-bold text-text-primary tabular-nums leading-tight mt-0.5 truncate">
                <NumberTicker value={stats.streakDays} /> Hari
              </p>
            </div>
          </div>

          {/* Akurasi — Biru + Fluent Color Gauge */}
          <div className="rounded-xl bg-blue-50/90 dark:bg-blue-500/10 border-[1.5px] border-blue-200 dark:border-blue-500/25 p-3 flex items-center gap-2.5 transition-all duration-200 ease-out hover:-translate-y-0.5">
            <div className="w-10 h-10 rounded-xl bg-blue-100/90 dark:bg-blue-500/20 border border-blue-300/70 dark:border-blue-400/30 flex items-center justify-center shrink-0">
              <AppIcon name="fluent-color:gauge-24" size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-blue-700/80 dark:text-blue-300/90 truncate">
                Akurasi
              </p>
              <p className="font-heading text-base font-bold text-text-primary tabular-nums leading-tight mt-0.5 truncate">
                <NumberTicker value={stats.overallAccuracy} />%
              </p>
            </div>
          </div>

          {/* Selesai — Emerald + Fluent Color Checkmark Circle */}
          <div
            title={`${stats.availableQuizzesCompleted} dari ${stats.availableQuizzesTotal} kuis tersedia selesai (${stats.completedCount} total sesi)`}
            className="rounded-xl bg-emerald-50/90 dark:bg-emerald-500/10 border-[1.5px] border-emerald-200 dark:border-emerald-500/25 p-3 flex items-center gap-2.5 transition-all duration-200 ease-out hover:-translate-y-0.5"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-100/90 dark:bg-emerald-500/20 border border-emerald-300/70 dark:border-emerald-400/30 flex items-center justify-center shrink-0">
              <AppIcon name="fluent-color:checkmark-circle-24" size={22} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-emerald-700/80 dark:text-emerald-300/90 truncate">
                Selesai
              </p>
              <p className="font-heading text-base font-bold text-text-primary tabular-nums leading-tight mt-0.5 truncate">
                {stats.availableQuizzesTotal > 0
                  ? `${stats.availableQuizzesCompleted}/${stats.availableQuizzesTotal}`
                  : `${stats.completedCount} Kuis`}
              </p>
            </div>
          </div>
        </div>

        {/* Metrik Katalog Sekunder */}
        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border-subtle text-center">
          <div>
            <p className="font-heading text-sm font-bold text-text-primary tabular-nums">
              <NumberTicker value={totalQuizzes} />
            </p>
            <p className="text-[11px] font-medium text-text-secondary mt-0.5">
              Total Quiz
            </p>
          </div>
          <div className="border-x border-border-subtle">
            <p className="font-heading text-sm font-bold text-success-text tabular-nums">
              <NumberTicker value={recommendedCount} />
            </p>
            <p className="text-[11px] font-medium text-text-secondary mt-0.5">
              Rekomendasi
            </p>
          </div>
          <div>
            <p className="font-heading text-sm font-bold text-violet-text tabular-nums">
              <NumberTicker value={teacherQuizCount} />
            </p>
            <p className="text-[11px] font-medium text-text-secondary mt-0.5">
              Quiz Guru
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
