'use client';

import React, { useState } from 'react';
import { Award, X, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { BadgeItem } from '@/app/api/achievements/route';
import BadgeMedallion from './BadgeMedallion';

interface BadgeGridCardProps {
  badges: BadgeItem[];
  role: string;
}

export default function BadgeGridCard({ badges, role }: BadgeGridCardProps) {
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <>
      <div className="bg-[#151c36]/90 backdrop-blur-md border border-cyan-500/30 rounded-3xl p-5 md:p-6 shadow-[0_0_25px_rgba(0,195,255,0.12)] flex flex-col h-full">
        {/* Header Koleksi Lencana */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-sm font-extrabold tracking-wider uppercase text-white">
              Koleksi Lencana {role === 'Teacher' ? 'Guru' : 'Siswa'}
            </h2>
          </div>

          <span className="text-xs font-bold text-amber-300 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-full">
            {unlockedCount} / {badges.length} Terbuka
          </span>
        </div>

        {/* Grid 4x4 Lencana */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-6 my-auto py-2">
          {badges.map((badge) => (
            <button
              key={badge.id}
              type="button"
              onClick={() => setSelectedBadge(badge)}
              className="group flex flex-col items-center text-center focus:outline-none"
            >
              <BadgeMedallion
                artwork={badge.artwork}
                theme={badge.theme}
                unlocked={badge.unlocked}
                size="md"
              />

              <span
                className={`mt-2.5 text-xs font-bold leading-tight line-clamp-1 transition-colors ${
                  badge.unlocked
                    ? 'text-gray-100 group-hover:text-cyan-300'
                    : 'text-gray-500'
                }`}
              >
                {badge.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Modal Detail Lencana saat Diklik */}
      {selectedBadge && (
        <div
          onClick={() => setSelectedBadge(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-[#151c36] border-2 border-cyan-500/40 rounded-3xl p-6 text-center text-white shadow-[0_0_35px_rgba(0,195,255,0.3)]"
          >
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/15 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="my-3">
              <BadgeMedallion
                artwork={selectedBadge.artwork}
                theme={selectedBadge.theme}
                unlocked={selectedBadge.unlocked}
                size="lg"
              />
            </div>

            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 mb-1.5">
              {selectedBadge.subtitle}
            </span>

            <h3 className="text-xl font-extrabold text-white">{selectedBadge.title}</h3>
            <p className="text-xs text-gray-300 mt-2 leading-relaxed">
              {selectedBadge.requirement}
            </p>

            <div className="mt-4 py-2.5 px-4 rounded-2xl bg-[#0b1026] border border-cyan-500/20 flex items-center justify-between text-xs">
              <span className="text-gray-400 font-medium">Bonus XP</span>
              <span className="font-extrabold text-cyan-300 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> +{selectedBadge.xpBonus} XP
              </span>
            </div>

            <div className="mt-4">
              {selectedBadge.unlocked ? (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" /> Lencana Sudah Terbuka
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-xs font-bold">
                  <Lock className="w-4 h-4 text-amber-400" /> Belum Terbuka
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}