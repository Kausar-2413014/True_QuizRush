'use client';

import React from 'react';
import {
  Bird,
  Star,
  Hourglass,
  Flame,
  Telescope,
  Award,
  KeyRound,
  PackageOpen,
  MoonStar,
  BookMarked,
  Compass,
  Sprout,
  Zap,
  ShieldCheck,
  Crown,
  Trophy,
  Lock,
} from 'lucide-react';
import { BadgeArtwork, BadgeItem } from '@/app/api/achievements/route';

interface BadgeMedallionProps {
  artwork: BadgeArtwork;
  theme: BadgeItem['theme'];
  unlocked: boolean;
  size?: 'md' | 'lg';
}

const THEME_STYLES: Record<
  BadgeItem['theme'],
  {
    outerRing: string;
    innerBg: string;
    glow: string;
    iconColor: string;
    ribbon: string;
  }
> = {
  cyan: {
    outerRing: 'from-cyan-300 via-sky-500 to-blue-700',
    innerBg: 'from-[#102a4c] to-[#0b1730]',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.35)]',
    iconColor: 'text-cyan-300',
    ribbon: 'bg-cyan-500',
  },
  gold: {
    outerRing: 'from-amber-200 via-yellow-400 to-amber-600',
    innerBg: 'from-[#3a2810] to-[#1d1408]',
    glow: 'shadow-[0_0_20px_rgba(251,191,36,0.4)]',
    iconColor: 'text-amber-300',
    ribbon: 'bg-amber-500',
  },
  emerald: {
    outerRing: 'from-emerald-300 via-teal-400 to-emerald-700',
    innerBg: 'from-[#0f332c] to-[#081c18]',
    glow: 'shadow-[0_0_20px_rgba(52,211,153,0.35)]',
    iconColor: 'text-emerald-300',
    ribbon: 'bg-emerald-500',
  },
  rose: {
    outerRing: 'from-rose-300 via-pink-500 to-rose-700',
    innerBg: 'from-[#3a1326] to-[#1e0a14]',
    glow: 'shadow-[0_0_20px_rgba(244,114,182,0.35)]',
    iconColor: 'text-rose-300',
    ribbon: 'bg-rose-500',
  },
  purple: {
    outerRing: 'from-purple-300 via-violet-500 to-indigo-700',
    innerBg: 'from-[#281546] to-[#140b26]',
    glow: 'shadow-[0_0_20px_rgba(167,139,250,0.35)]',
    iconColor: 'text-purple-300',
    ribbon: 'bg-purple-500',
  },
  amber: {
    outerRing: 'from-orange-200 via-amber-500 to-red-700',
    innerBg: 'from-[#3b1c0e] to-[#1f0d06]',
    glow: 'shadow-[0_0_20px_rgba(251,146,60,0.35)]',
    iconColor: 'text-orange-300',
    ribbon: 'bg-orange-500',
  },
  indigo: {
    outerRing: 'from-indigo-300 via-blue-500 to-violet-700',
    innerBg: 'from-[#161d4a] to-[#0b0f29]',
    glow: 'shadow-[0_0_20px_rgba(129,140,248,0.35)]',
    iconColor: 'text-indigo-300',
    ribbon: 'bg-indigo-500',
  },
};

export default function BadgeMedallion({
  artwork,
  theme,
  unlocked,
  size = 'md',
}: BadgeMedallionProps) {
  const style = THEME_STYLES[theme];
  const dimension = size === 'lg' ? 'w-24 h-24' : 'w-16 h-16 sm:w-[72px] sm:h-[72px]';
  const iconSize = size === 'lg' ? 'w-11 h-11' : 'w-8 h-8';

  const renderIcon = () => {
    const props = { className: `${iconSize} ${unlocked ? style.iconColor : 'text-gray-500'} drop-shadow` };
    switch (artwork) {
      case 'owl':
        return <Bird {...props} />;
      case 'star':
        return <Star {...props} fill="currentColor" />;
      case 'hourglass':
        return <Hourglass {...props} />;
      case 'lantern':
        return <Flame {...props} />;
      case 'telescope':
        return <Telescope {...props} />;
      case 'medal':
        return <Award {...props} />;
      case 'key':
        return <KeyRound {...props} />;
      case 'chest':
        return <PackageOpen {...props} />;
      case 'moon_owl':
        return <MoonStar {...props} />;
      case 'books':
        return <BookMarked {...props} />;
      case 'compass':
        return <Compass {...props} />;
      case 'sprout':
        return <Sprout {...props} />;
      case 'lightning':
        return <Zap {...props} fill="currentColor" />;
      case 'shield':
        return <ShieldCheck {...props} />;
      case 'crown':
        return <Crown {...props} />;
      case 'trophy':
        return <Trophy {...props} />;
    }
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      {/* Ornamen Sayap / Pita Halus di Sisi Kiri-Kanan */}
      {unlocked && (
        <>
          <span
            className={`absolute -left-1.5 w-3 h-7 rounded-l-full opacity-60 blur-[0.5px] ${style.ribbon}`}
          />
          <span
            className={`absolute -right-1.5 w-3 h-7 rounded-r-full opacity-60 blur-[0.5px] ${style.ribbon}`}
          />
        </>
      )}

      {/* Bingkai Medali Utama */}
      <div
        className={`relative ${dimension} rounded-full p-1 transition-transform duration-300 ${
          unlocked
            ? `bg-linear-to-b ${style.outerRing} ${style.glow} group-hover:scale-105`
            : 'bg-linear-to-b from-gray-600/50 to-gray-800/80 opacity-55'
        }`}
      >
        <div
          className={`w-full h-full rounded-full flex items-center justify-center border border-white/15 ${
            unlocked
              ? `bg-linear-to-b ${style.innerBg}`
              : 'bg-[#12172b]'
          }`}
        >
          {renderIcon()}

          {/* Overlay Gembok jika Lencana Terkunci */}
          {!unlocked && (
            <div className="absolute inset-0 rounded-full bg-black/45 backdrop-blur-[1px] flex items-center justify-center">
              <div className="p-1.5 rounded-full bg-[#1a223d] border border-gray-500/40">
                <Lock className="w-4 h-4 text-gray-300" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}