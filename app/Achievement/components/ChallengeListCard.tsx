'use client';

import React, { useState } from 'react';
import { Target, CheckCircle2, Sparkles } from 'lucide-react';
import { ChallengeItem } from '@/app/api/achievements/route';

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
    <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.12)] flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Target className="w-5 h-5 text-cyan-400" />
          <h2 className="text-sm font-extrabold tracking-wider uppercase text-white">
            Misi {role === 'Teacher' ? 'Pengajar' : 'Pelajar'}
          </h2>
        </div>
        <span className="text-[11px] font-bold text-cyan-300 bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-0.5 rounded-full">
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
              className={`rounded-2xl p-4 border transition-all ${
                item.claimed
                  ? 'bg-[#0b1026]/50 border-emerald-500/25 opacity-75'
                  : isCompleted
                  ? 'bg-[#0b1026]/95 border-amber-400/50 shadow-[0_0_15px_rgba(251,191,36,0.15)]'
                  : 'bg-[#0b1026]/80 border-cyan-500/20 hover:border-cyan-400/45'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </div>

                {item.claimed && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full shrink-0">
                    <CheckCircle2 className="w-3 h-3" /> Diklaim
                  </span>
                )}
              </div>

              {/* Segmented Progress Bar + Pecahan */}
              <div className="flex items-center gap-2.5 my-2.5">
                <span className="text-xs font-extrabold text-cyan-300 w-9 shrink-0">
                  {percentage}%
                </span>

                <div className="flex-1 h-3 bg-[#151c36] rounded-md overflow-hidden border border-white/10 p-0.5 relative">
                  <div
                    className="h-full rounded-sm transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                      backgroundImage:
                        'repeating-linear-gradient(90deg, #22d3ee 0px, #22d3ee 5px, #1e3a8a 5px, #1e3a8a 7px)',
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-gray-300 shrink-0">
                  {item.current}/{item.target}
                </span>
              </div>

              {/* Reward XP & Koin + Tombol Klaim */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-bold text-purple-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  {item.xpReward} XP <span className="text-gray-500">•</span>{' '}
                  <span className="text-amber-300">{item.coinReward} Koin</span>
                </span>

                {isCompleted && !item.claimed && (
                  <button
                    type="button"
                    disabled={claimingId === item.id}
                    onClick={() => handleClaim(item)}
                    className="px-3 py-1 rounded-lg bg-linear-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-[#0b1026] text-[11px] font-extrabold shadow transition-all active:scale-95 disabled:opacity-50"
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