'use client';

import React, { useState } from 'react';
import { X, Lock } from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
import { BadgeItem } from '@/app/types/api';
import BadgeMedallion from './BadgeMedallion';

interface BadgeGridCardProps {
  badges: BadgeItem[];
  role: string;
}

const BADGE_CARD_THEMES: Record<
  BadgeItem['theme'],
  {
    cardClass: string;
    subtitleClass: string;
    statusClass: string;
  }
> = {
  cyan: {
    cardClass:
      'bg-linear-to-br from-sky-50 via-cyan-50 to-sky-100/85 border-sky-300/85 hover:border-sky-400',
    subtitleClass: 'bg-sky-100 border-sky-300/80 text-sky-900',
    statusClass: 'bg-sky-100/90 border-sky-300 text-sky-900',
  },
  gold: {
    cardClass:
      'bg-linear-to-br from-amber-50 via-yellow-50 to-amber-100/85 border-amber-300/90 hover:border-amber-400',
    subtitleClass: 'bg-amber-100 border-amber-300/80 text-amber-900',
    statusClass: 'bg-amber-100/90 border-amber-300 text-amber-900',
  },
  emerald: {
    cardClass:
      'bg-linear-to-br from-emerald-50 via-teal-50 to-emerald-100/85 border-emerald-300/85 hover:border-emerald-400',
    subtitleClass: 'bg-emerald-100 border-emerald-300/80 text-emerald-900',
    statusClass: 'bg-emerald-100/90 border-emerald-300 text-emerald-900',
  },
  rose: {
    cardClass:
      'bg-linear-to-br from-rose-50 via-pink-50 to-rose-100/85 border-rose-300/85 hover:border-rose-400',
    subtitleClass: 'bg-rose-100 border-rose-300/80 text-rose-900',
    statusClass: 'bg-rose-100/90 border-rose-300 text-rose-900',
  },
  purple: {
    cardClass:
      'bg-linear-to-br from-purple-50 via-violet-50 to-purple-100/85 border-purple-300/85 hover:border-purple-400',
    subtitleClass: 'bg-purple-100 border-purple-300/80 text-purple-900',
    statusClass: 'bg-purple-100/90 border-purple-300 text-purple-900',
  },
  amber: {
    cardClass:
      'bg-linear-to-br from-orange-50 via-amber-50 to-orange-100/85 border-orange-300/90 hover:border-orange-400',
    subtitleClass: 'bg-orange-100 border-orange-300/80 text-orange-900',
    statusClass: 'bg-orange-100/90 border-orange-300 text-orange-900',
  },
  indigo: {
    cardClass:
      'bg-linear-to-br from-indigo-50 via-blue-50 to-indigo-100/85 border-indigo-300/85 hover:border-indigo-400',
    subtitleClass: 'bg-indigo-100 border-indigo-300/80 text-indigo-900',
    statusClass: 'bg-indigo-100/90 border-indigo-300 text-indigo-900',
  },
};

export default function BadgeGridCard({ badges, role }: BadgeGridCardProps) {
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <>
      <div className="qr-card rounded-2xl p-5 md:p-6 flex flex-col h-full">
        {/* Header Koleksi Lencana */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div className="flex items-center gap-2">
            <AppIcon name="fluent-color:trophy-24" className="w-5 h-5" />
            <h2 className="font-heading text-sm md:text-base font-bold tracking-wider uppercase text-[#0A1B2E]">
              Koleksi Lencana {role === 'Teacher' ? 'Guru' : 'Siswa'}
            </h2>
          </div>

          <span className="font-mono-num text-xs font-bold text-[#112A46] bg-[#E1E8F0] border border-[#C4D2E1] px-3 py-1 rounded-full">
            {unlockedCount} / {badges.length} Terbuka
          </span>
        </div>

        {/* Grid 4x4 Pencapaian Ringkas (Klik kartu untuk detail lengkap) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5 auto-rows-fr">
          {badges.map((badge) => {
            const themeStyle = BADGE_CARD_THEMES[badge.theme];

            return (
              <button
                key={badge.id}
                type="button"
                onClick={() => setSelectedBadge(badge)}
                title="Klik untuk melihat detail pencapaian"
                className={`group h-full w-full rounded-2xl border px-3 py-3.5 sm:px-4 sm:py-4 flex flex-col items-center text-center justify-center gap-2 transition-all duration-200 focus:outline-none cursor-pointer ${
                  badge.unlocked
                    ? `${themeStyle.cardClass} shadow-xs hover:-translate-y-0.5 hover:shadow-md`
                    : 'bg-slate-200/80 border-slate-300/90 opacity-75 hover:opacity-95'
                }`}
              >
                {/* Atas: Badge Ikon */}
                <BadgeMedallion
                  artwork={badge.artwork}
                  theme={badge.theme}
                  unlocked={badge.unlocked}
                  size="md"
                />

                {/* Tengah: Judul Singkat (Bold) */}
                <h3
                  className={`font-heading text-xs sm:text-sm font-extrabold leading-tight line-clamp-1 ${
                    badge.unlocked ? 'text-[#0A1B2E]' : 'text-slate-700'
                  }`}
                >
                  {badge.title}
                </h3>

                {/* Bawah: Status Ringkas (Detail lengkap muncul saat diklik) */}
                {badge.unlocked ? (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${themeStyle.statusClass}`}
                  >
                    <AppIcon name="fluent-color:checkmark-circle-24" className="w-3 h-3" />
                    Terbuka
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-300/80 border border-slate-400/60 text-slate-700 text-[10px] font-bold">
                    <Lock className="w-2.5 h-2.5" />
                    Terkunci
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Modal Detail Lencana saat Diklik */}
      {selectedBadge && (
        <div
          onClick={() => setSelectedBadge(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1B2E]/75 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm bg-[#F2F6FB] border border-[#C4D2E1] rounded-2xl p-6 text-center text-[#0A1B2E] shadow-2xl shadow-[#0A1B2E]/50"
          >
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#34506D] hover:text-[#0A1B2E] transition-colors cursor-pointer"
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

            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E1E8F0] text-[#34506D] border border-[#C4D2E1] mb-1.5">
              {selectedBadge.subtitle}
            </span>

            <h3 className="font-heading text-xl font-bold text-[#0A1B2E]">{selectedBadge.title}</h3>
            <p className="text-xs text-[#34506D] mt-2 leading-relaxed">
              {selectedBadge.requirement}
            </p>

            <div className="mt-4 py-2.5 px-4 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-between text-xs">
              <span className="text-[#34506D] font-medium">Bonus XP</span>
              <span className="font-mono-num font-bold text-[#112A46] flex items-center gap-1">
                <AppIcon name="fluent-emoji-flat:sparkles" className="w-4 h-4" /> +{selectedBadge.xpBonus} XP
              </span>
            </div>

            <div className="mt-4">
              {selectedBadge.unlocked ? (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-bold">
                  <AppIcon name="fluent-color:checkmark-circle-24" className="w-4 h-4" /> Lencana Sudah Terbuka
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[#557392] text-xs font-bold">
                  <Lock className="w-4 h-4 text-[#34506D]" /> Belum Terbuka
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
