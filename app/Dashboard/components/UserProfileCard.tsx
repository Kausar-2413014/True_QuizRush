'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Coins,
  Flame,
  GraduationCap,
  Settings,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { apiClient } from '@/app/lib/api-client';
import { usePopup } from '@/app/components/PopupProvider';
import { formatSchoolLevel } from '@/app/lib/school-level';

export interface UserData {
  name: string;
  username: string;
  schoolLevel: string;
  role: string;
  coins?: number;
}

interface UserProfileCardProps {
  user: UserData;
  externalCoins?: number | null;
  onCoinsChange?: (newCoins: number) => void;
}

export default function UserProfileCard({
  user,
  externalCoins = null,
  onCoinsChange,
}: UserProfileCardProps) {
  const router = useRouter();
  const { showError } = usePopup();
  const [fetchedCoins, setFetchedCoins] = useState<number>(user.coins ?? 0);
  const [claimed, setClaimed] = useState<boolean>(false);
  const [claiming, setClaiming] = useState<boolean>(false);

  const coins = externalCoins !== null ? externalCoins : fetchedCoins;

  useEffect(() => {
    let active = true;
    const syncCoinStatus = async () => {
      try {
        const data = await apiClient.getShopData();
        if (!active) return;
        if (typeof data.profile?.coins === 'number') {
          setFetchedCoins(data.profile.coins);
        }
        if (typeof data.dailyClaimedToday === 'boolean') {
          setClaimed(data.dailyClaimedToday);
        }
      } catch {
        // Abaikan jika gagal sinkronisasi awal
      }
    };
    syncCoinStatus();
    return () => {
      active = false;
    };
  }, []);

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
        error instanceof Error ? error.message : 'Gagal mengklaim bonus harian.';
      if (msg.toLowerCase().includes('sudah diklaim')) {
        setClaimed(true);
      } else {
        await showError(msg, 'Klaim Gagal');
      }
    } finally {
      setClaiming(false);
    }
  };

  const isTeacher = user.role === 'Teacher';

  return (
    <div className="relative overflow-hidden bg-linear-to-br from-[#2a1b4d] to-[#151c36] border border-purple-500/40 rounded-2xl p-5 h-full shadow-[0_0_25px_rgba(139,92,246,0.25)] flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div
            onClick={() => router.push('/Account')}
            className="flex items-center gap-4 min-w-0 cursor-pointer group"
          >
            {/* Avatar */}
            <div className="w-16 h-16 shrink-0 rounded-xl bg-linear-to-tr from-cyan-400 to-purple-500 p-0.5 shadow-lg group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-[#0b1026] rounded-[10px] flex items-center justify-center">
                <Flame className="w-8 h-8 text-orange-400" />
              </div>
            </div>

            <div className="overflow-hidden">
              <p className="text-gray-400 text-xs font-medium">Halo,</p>
              <h2
                className="text-lg font-bold text-white tracking-wide truncate group-hover:text-cyan-300 transition-colors"
                title={user.name}
              >
                {user.name}
              </h2>
              <p className="text-xs text-cyan-300/80 font-mono truncate">
                @{user.username}
              </p>
            </div>
          </div>

          {/* Kolom Tombol Aksi Kanan Atas: Pengaturan & Shopping */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => router.push('/Account')}
              title="Pengaturan Akun & Daftar Quiz"
              className="p-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/50 text-gray-300 hover:text-cyan-300 transition-all cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => router.push('/Shop')}
              title="QuizRush Shop — Tukar Koin & Item"
              aria-label="QuizRush Shop"
              className="group p-2 rounded-xl bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/50 hover:shadow-[0_0_12px_rgba(34,211,238,0.35)] transition-all cursor-pointer"
            >
              <Image
                src="/icons/shopping-bag.png"
                alt="QuizRush Shop"
                width={16}
                height={16}
                className="w-4 h-4 object-contain brightness-0 invert opacity-80 group-hover:opacity-100 group-hover:drop-shadow-[0_0_6px_rgba(34,211,238,0.9)] transition-all"
              />
            </button>
          </div>
        </div>

        {/* Badge Role & Jenjang Sekolah */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
              isTeacher
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
            }`}
          >
            {isTeacher ? (
              <ShieldCheck className="w-3.5 h-3.5" />
            ) : (
              <UserCheck className="w-3.5 h-3.5" />
            )}
            {user.role}
          </span>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-500/20 text-purple-200 border border-purple-500/40">
            <GraduationCap className="w-3.5 h-3.5" />
            Jenjang {formatSchoolLevel(user.schoolLevel)}
          </span>
        </div>
      </div>

      {/* Bagian Koin & Tombol Akun */}
      <div className="mt-5 pt-3 border-t border-white/10 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => router.push('/Account')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-bold text-xs bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 transition-all cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>Kelola Akun & Kode Quiz</span>
        </button>

        <button
          type="button"
          onClick={handleClaimCoins}
          disabled={claimed || claiming}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-bold text-xs transition-all ${
            claimed
              ? 'bg-gray-800/60 text-gray-500 border border-gray-700 cursor-not-allowed'
              : 'bg-[#ffb800]/15 border border-[#ffb800]/40 text-[#ffcf40] hover:bg-[#ffb800]/25 active:scale-[0.98] cursor-pointer'
          }`}
        >
          <span className="flex items-center gap-2">
            <Coins className="w-4 h-4" />
            {claiming
              ? 'Mengklaim...'
              : claimed
              ? 'Koin Harian Diklaim'
              : 'Klaim Koin Harian +500'}
          </span>
        </button>

        <div className="flex items-center justify-between px-2 pt-1 text-gray-300 font-semibold text-sm">
          <span className="text-xs text-gray-400">Total Saldo:</span>
          <span className="flex items-center gap-1.5 text-[#ffb800] font-bold">
            <Coins className="w-4 h-4" /> {coins} Koin
          </span>
        </div>
      </div>
    </div>
  );
}