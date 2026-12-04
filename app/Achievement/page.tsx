'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import Background from '@/app/Login/components/Background';
import DashboardNavbar from '@/app/Dashboard/components/DashboardNavbar';
import { UserData } from '@/app/Dashboard/components/UserProfileCard';
import CreateQuizModal from '@/app/Dashboard/components/CreateQuizModal';
import { BadgeItem, ChallengeItem } from '@/app/api/achievements/route';
import AchievementProfileCard, {
  AchievementProfile,
} from '@/app/Achievement/components/AchievementProfileCard';
import ChallengeListCard from '@/app/Achievement/components/ChallengeListCard';
import BadgeGridCard from '@/app/Achievement/components/BadgeGridCard';
import RedeemModal from '@/app/Achievement/components/RedeemModal';
import { usePopup } from '@/app/components/PopupProvider';

export default function AchievementPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [profile, setProfile] = useState<AchievementProfile | null>(null);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [badges, setBadges] = useState<BadgeItem[]>([]);
  const [redeemedItems, setRedeemedItems] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [isQuizModalOpen, setIsQuizModalOpen] = useState<boolean>(false);
  const [isRedeemOpen, setIsRedeemOpen] = useState<boolean>(false);

  const router = useRouter();
  const { showSuccess, showError } = usePopup();

  const fetchAchievements = useCallback(async () => {
    try {
      const res = await fetch('/api/achievements');
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile);
        setChallenges(data.challenges || []);
        setBadges(data.badges || []);
        setRedeemedItems(data.redeemedItems || []);
      }
    } catch (error) {
      console.error('Gagal memuat data achievement:', error);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        const userRes = await fetch('/api/auth/me');
        if (!userRes.ok) {
          router.push('/Login');
          return;
        }
        const userData: UserData = await userRes.json();
        setUser(userData);
        await fetchAchievements();
      } catch (error) {
        console.error('Error init achievement page:', error);
        router.push('/Login');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [router, fetchAchievements]);

  const handleClaimChallenge = async (challenge: ChallengeItem) => {
    const res = await fetch('/api/achievements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'claim_challenge',
        challengeId: challenge.id,
        xpReward: challenge.xpReward,
        coinReward: challenge.coinReward,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      await showSuccess(data.message, 'Hadiah Diklaim!', 'Mantap!');
      await fetchAchievements();
    } else {
      await showError(data.error || 'Gagal mengklaim hadiah', 'Gagal Klaim');
    }
  };

  if (loading || !user || !profile) {
    return (
      <div className="relative min-h-screen w-full bg-[#0b1026] text-white flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          <p className="text-sm text-cyan-200 font-medium">Memuat pencapaian...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#0b1026] text-white overflow-x-hidden select-none">
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsQuizModalOpen(true)}
        />

        {/* Grid 3 Kolom: Profil & Rank (3) | Misi Aktif (4) | Koleksi Lencana (5) */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-3">
              <AchievementProfileCard
                profile={profile}
                onOpenRedeem={() => setIsRedeemOpen(true)}
              />
            </div>

            <div className="lg:col-span-4">
              <ChallengeListCard
                challenges={challenges}
                role={profile.role}
                onClaimChallenge={handleClaimChallenge}
              />
            </div>

            <div className="lg:col-span-5">
              <BadgeGridCard badges={badges} role={profile.role} />
            </div>
          </div>
        </main>
      </div>

      {/* Modal Redeem Koin */}
      <RedeemModal
        isOpen={isRedeemOpen}
        onClose={() => setIsRedeemOpen(false)}
        coins={profile.coins}
        role={profile.role}
        redeemedItems={redeemedItems}
        onRedeemSuccess={(newCoins, itemId) => {
          setProfile((prev) => (prev ? { ...prev, coins: newCoins } : prev));
          setRedeemedItems((prev) => [...prev, itemId]);
        }}
      />

      {/* Modal Buat Quiz dari Navbar */}
      <CreateQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        user={user}
      />
    </div>
  );
}