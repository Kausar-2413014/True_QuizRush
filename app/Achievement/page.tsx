'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { BadgeItem, ChallengeItem } from '@/app/types/api';
import { apiClient } from '@/app/lib/api-client';
import AppIcon from '@/app/components/AppIcon';
import AchievementProfileCard, {
  AchievementProfile,
} from '@/app/Achievement/components/AchievementProfileCard';
import ChallengeListCard from '@/app/Achievement/components/ChallengeListCard';
import BadgeGridCard from '@/app/Achievement/components/BadgeGridCard';
import { usePopup } from '@/app/components/PopupProvider';

export default function AchievementPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [profile, setProfile] = useState<AchievementProfile | null>(null);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);

  const router = useRouter();
  const { showSuccess, showError } = usePopup();
  const usernameRef = useRef<string | null>(null);

  const fetchAchievements = useCallback(async (username?: string) => {
    try {
      const targetUsername = username || usernameRef.current;
      if (!targetUsername) return;
      const data = await apiClient.getAchievements(targetUsername);
      setProfile(data.profile);
      setChallenges(data.challenges || []);
      setBadges(data.badges || []);
    } catch (error) {
      console.error('Gagal memuat data achievement:', error);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const userData: UserData | null = await apiClient.getCurrentUser();
        if (!userData) {
          router.push('/Login');
          return;
        }
        if (!active) return;
        usernameRef.current = userData.username;
        setUser(userData);
        await fetchAchievements(userData.username);
      } catch (error) {
        console.error('Error init achievement page:', error);
        router.push('/Login');
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();
    return () => {
      active = false;
    };
  }, [router, fetchAchievements]);

  const handleClaimChallenge = async (challenge: ChallengeItem) => {
    try {
      const data = await apiClient.claimChallenge(
        challenge.id,
        challenge.xpReward,
        challenge.coinReward
      );
      await showSuccess(data.message, 'Hadiah Diklaim!', 'Mantap!');
      await fetchAchievements();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Gagal mengklaim hadiah';
      await showError(message, 'Gagal Klaim');
    }
  };

  if (loading || !user || !profile) {
    return (
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium">
            Memuat pencapaian...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Konten Achievement: Banner Progres Piala + Grid Profil/Misi & Daftar Pencapaian 2 Kolom */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-6">
          {/* 1. BANNER PROGRES PIALA ATAS */}
          {(() => {
            const totalBadges = badges.length;
            const unlockedBadges = badges.filter((b) => b.unlocked).length;
            const badgePercent =
              totalBadges > 0
                ? Math.round((unlockedBadges / totalBadges) * 100)
                : 0;

            return (
              <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-linear-to-br from-[#0A1D37] via-[#0E314D] to-[#0B4657] border border-cyan-400/20 shadow-xl shadow-[#0A1B2E]/35 p-5 sm:p-7">
                {/* Aksen Titik Bintang & Konstelasi Halus */}
                <svg
                  viewBox="0 0 900 180"
                  preserveAspectRatio="xMidYMid slice"
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
                  aria-hidden="true"
                >
                  <g stroke="#67E8F9" strokeOpacity="0.18" strokeWidth="1">
                    <line x1="640" y1="34" x2="710" y2="62" />
                    <line x1="710" y1="62" x2="785" y2="28" />
                    <line x1="710" y1="62" x2="748" y2="118" />
                    <line x1="748" y1="118" x2="845" y2="95" />
                    <line x1="120" y1="145" x2="185" y2="115" />
                    <line x1="185" y1="115" x2="250" y2="148" />
                  </g>
                  <g fill="#FFFFFF">
                    <circle cx="95" cy="30" r="1.5" fillOpacity="0.35" />
                    <circle cx="215" cy="24" r="1.2" fillOpacity="0.25" />
                    <circle cx="360" cy="42" r="1.4" fillOpacity="0.3" />
                    <circle cx="490" cy="20" r="1.8" fillOpacity="0.4" />
                    <circle cx="575" cy="76" r="1.2" fillOpacity="0.25" />
                    <circle cx="640" cy="34" r="2.2" fill="#67E8F9" fillOpacity="0.65" />
                    <circle cx="710" cy="62" r="2.4" fill="#A5F3FC" fillOpacity="0.7" />
                    <circle cx="785" cy="28" r="1.9" fill="#67E8F9" fillOpacity="0.55" />
                    <circle cx="748" cy="118" r="2.1" fill="#34D399" fillOpacity="0.55" />
                    <circle cx="845" cy="95" r="2.3" fill="#67E8F9" fillOpacity="0.65" />
                    <circle cx="860" cy="36" r="1.5" fillOpacity="0.4" />
                    <circle cx="120" cy="145" r="1.6" fill="#67E8F9" fillOpacity="0.45" />
                    <circle cx="185" cy="115" r="2" fill="#A5F3FC" fillOpacity="0.5" />
                    <circle cx="250" cy="148" r="1.4" fillOpacity="0.35" />
                    <circle cx="430" cy="128" r="1.3" fillOpacity="0.25" />
                  </g>
                </svg>

                {/* Baris Atas Banner: Ikon Piala + Teks Progres */}
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 shadow-inner">
                    <AppIcon name="fluent-color:trophy-24" className="w-7 h-7 sm:w-8 sm:h-8" />
                  </div>

                  <div className="min-w-0">
                    <h1 className="font-heading text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-snug">
                      {unlockedBadges} / {totalBadges} Pencapaian Terbuka
                    </h1>
                    <p className="text-xs sm:text-sm text-sky-200/85 font-medium mt-0.5">
                      Terus tingkatkan progres belajarmu!
                    </p>
                  </div>
                </div>

                {/* Progress Bar Horizontal + Persentase Kanan */}
                <div className="relative z-10 mt-5 flex items-center gap-3.5">
                  <div className="flex-1 h-3 rounded-full bg-[#061322]/75 border border-white/10 overflow-hidden p-0.5">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-cyan-400 via-teal-400 to-emerald-400 transition-all duration-700"
                      style={{ width: `${badgePercent}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-xs sm:text-sm font-extrabold text-cyan-300 shrink-0 min-w-[2.75rem] text-right">
                    {badgePercent}%
                  </span>
                </div>
              </section>
            );
          })()}

          {/* 2. GRID UTAMA: PROFIL & MISI (KIRI) + DAFTAR PENCAPAIAN 2 KOLOM (KANAN) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 space-y-5">
              <AchievementProfileCard profile={profile} />
              <ChallengeListCard
                challenges={challenges}
                role={profile.role}
                onClaimChallenge={handleClaimChallenge}
              />
            </div>

            <div className="lg:col-span-8">
              <BadgeGridCard badges={badges} role={profile.role} />
            </div>
          </div>
        </main>
      </div>

      {/* Modal Buat Quiz dari Navbar */}
      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />
    </div>
  );
}
