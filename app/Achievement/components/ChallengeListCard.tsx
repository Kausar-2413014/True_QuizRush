'use client';

import React, { useState } from 'react';
import AppIcon from '@/app/components/AppIcon';
import { ChallengeItem } from '@/app/types/api';

interface ChallengeListCardProps {
  challenges: ChallengeItem[];
  role: string;
  onClaimChallenge: (challenge: ChallengeItem) => Promise<void>;
}

export default function ChallengeListCard({
  challenges,
  role,
  onClaimChallenge,
}: ChallengeListCardProps) {
  const [claimingId, setClaimingId] = useState<string | null>(null);

  const handleClaim = async (item: ChallengeItem) => {
    setClaimingId(item.id);
    try {
      await onClaimChallenge(item);
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <div className="qr-card rounded-2xl p-5 md:p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <AppIcon name="fluent-emoji-flat:bullseye" className="w-5 h-5" />
          <h2 className="font-heading text-sm font-bold tracking-wider uppercase text-[#0A1B2E]">
            Misi {role === 'Teacher' ? 'Pengajar' : 'Pelajar'}
          </h2>
        </div>
        <span className="font-mono-num text-[11px] font-bold text-[#112A46] bg-[#E1E8F0] border border-[#C4D2E1] px-2.5 py-0.5 rounded-full">
          {challenges.filter((c) => c.claimed).length}/{challenges.length} Selesai
        </span>
      </div>

      <div className="space-y-3.5 flex-1">
        {challenges.map((item) => {
          const percentage = Math.min(100, Math.round((item.current / item.target) * 100));
          const isCompleted = item.current >= item.target;

          return (
            <div
              key={item.id}
              className={`rounded-xl p-4 border transition-colors ${
                item.claimed
                  ? 'bg-[#E1E8F0]/60 border-emerald-300 opacity-80'
                  : isCompleted
                  ? 'bg-white border-[#557392] shadow-sm'
                  : 'bg-[#E1E8F0] border-[#C4D2E1] hover:border-[#557392]'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-sm font-bold text-[#0A1B2E] leading-snug">{item.title}</h3>
                  <p className="text-xs text-[#34506D]">{item.description}</p>
                </div>

                {item.claimed && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded-full shrink-0">
                    <AppIcon name="fluent-color:checkmark-circle-24" className="w-3.5 h-3.5" /> Diklaim
                  </span>
                )}
              </div>

              {/* Segmented Progress Bar + Pecahan */}
              <div className="flex items-center gap-2.5 my-2.5">
                <span className="font-mono-num text-xs font-bold text-[#112A46] w-9 shrink-0">
                  {percentage}%
                </span>

                <div className="flex-1 h-2.5 bg-white rounded-full overflow-hidden border border-[#C4D2E1] p-0.5 relative">
                  <div
                    className="h-full rounded-full bg-[#557392] transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="font-mono-num text-xs font-semibold text-[#34506D] shrink-0">
                  {item.current}/{item.target}
                </span>
              </div>

              {/* Reward XP & Koin + Tombol Klaim */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-bold text-[#112A46] flex items-center gap-1 font-mono-num">
                  <AppIcon name="fluent-emoji-flat:sparkles" className="w-3.5 h-3.5" />
                  {item.xpReward} XP <span className="text-[#7A8CA6]">•</span>{' '}
                  <AppIcon name="fluent-color:coin-multiple-24" className="w-3.5 h-3.5" />
                  <span className="text-amber-700">{item.coinReward} Koin</span>
                </span>

                {isCompleted && !item.claimed && (
                  <button
                    type="button"
                    disabled={claimingId === item.id}
                    onClick={() => handleClaim(item)}
                    className="px-3 py-1 rounded-lg bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-[11px] font-bold transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
                  >
                    {claimingId === item.id ? 'Mengklaim...' : 'Klaim Hadiah'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}