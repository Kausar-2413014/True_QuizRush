'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileQuestion,
  LayoutGrid,
  List,
  Loader2,
} from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
import Background from '../Login/components/Background';
import DashboardNavbar from './components/DashboardNavbar';
import GameCodeInput from './components/GameCodeInput';
import QuickJoinClassCard from './components/QuickJoinClassCard';
import UserProfileCard, { UserData } from './components/UserProfileCard';
import CreateQuizModal from './components/CreateQuizModal';
import DailyChallengeSection from './components/DailyChallengeSection';
import QuizCard from './components/QuizCard';
import DeveloperBadge from '@/app/components/DeveloperBadge';
import { CreatedQuizRecord } from '@/app/Createquiz/types';
import { apiClient, ApiRequestError } from '@/app/lib/api-client';
import {
  formatSchoolLevel,
  getSchoolLevelSearchKeywords,
} from '@/app/lib/school-level';

type DashboardSearchFilter = 'all' | 'teacher' | 'recommended';
type ExploreTab = 'recommended' | 'teacher' | 'public' | 'all';

type HeroPromoVariant = 'arena' | 'daily' | 'shop' | 'classroom';

function HeroSlideBackdrop({ variant }: { variant: HeroPromoVariant }) {
  const glowTint =
    variant === 'arena'
      ? 'radial-gradient(circle at 82% 52%, rgba(56, 189, 248, 0.22), rgba(250, 204, 21, 0.14) 38%, transparent 72%)'
      : variant === 'daily'
        ? 'radial-gradient(circle at 82% 52%, rgba(245, 158, 11, 0.22), rgba(16, 185, 129, 0.12) 40%, transparent 72%)'
        : variant === 'shop'
          ? 'radial-gradient(circle at 82% 52%, rgba(168, 85, 247, 0.20), rgba(56, 189, 248, 0.14) 40%, transparent 72%)'
          : 'radial-gradient(circle at 82% 52%, rgba(16, 185, 129, 0.20), rgba(59, 130, 246, 0.14) 40%, transparent 72%)';

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      {/* Accent Soft Glow on Right Side */}
      <div
        className="absolute inset-0"
        style={{ background: glowTint }}
      />

      {/* Comic Pixel Cubes, Dots & Sparkle Doodles across the Slide Backdrop */}
      <svg
        viewBox="0 0 900 320"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full opacity-75"
        fill="none"
      >
        {/* Subtle Halftone Dots */}
        <g fill="#557392" fillOpacity="0.14">
          <circle cx="520" cy="40" r="3" />
          <circle cx="545" cy="40" r="3" />
          <circle cx="570" cy="40" r="3" />
          <circle cx="532" cy="60" r="3" />
          <circle cx="557" cy="60" r="3" />
          <circle cx="582" cy="60" r="3" />
          <circle cx="840" cy="255" r="3.5" />
          <circle cx="862" cy="255" r="3.5" />
          <circle cx="851" cy="276" r="3.5" />
          <circle cx="62" cy="275" r="3" />
          <circle cx="84" cy="275" r="3" />
          <circle cx="73" cy="292" r="3" />
        </g>

        {/* Bold-Outlined Pixel Squares (Ala Retro Sticker Collage) */}
        <g stroke="#0A1B2E" strokeWidth="2.2">
          <rect x="498" y="218" width="14" height="14" rx="2.5" fill="#E1E8F0" transform="rotate(-12 505 225)" />
          <rect x="526" y="246" width="11" height="11" rx="2" fill="#FACC15" transform="rotate(14 531 251)" />
          <rect x="556" y="92" width="12" height="12" rx="2" fill="#38BDF8" transform="rotate(-18 562 98)" />
          <rect x="595" y="266" width="13" height="13" rx="2.5" fill="#E1E8F0" transform="rotate(8 601 272)" />
          <rect x="822" y="88" width="13" height="13" rx="2.5" fill="#F87171" transform="rotate(18 828 94)" />
          <rect x="846" y="132" width="10" height="10" rx="2" fill="#E1E8F0" transform="rotate(-14 851 137)" />
          <rect x="812" y="232" width="14" height="14" rx="2.5" fill="#34D399" transform="rotate(10 819 239)" />
          <rect x="442" y="54" width="10" height="10" rx="2" fill="#E1E8F0" transform="rotate(20 447 59)" />
          <rect x="38" y="182" width="10" height="10" rx="2" fill="#E1E8F0" opacity="0.55" transform="rotate(-15 43 187)" />
        </g>

        {/* Faint Comic Curves & Plus Doodles */}
        <path
          d="M540 165 Q 575 130, 610 158"
          stroke="#557392"
          strokeOpacity="0.28"
          strokeWidth="2.5"
          strokeDasharray="6 5"
          strokeLinecap="round"
        />
        <path
          d="M475 270 Q 520 292, 565 268"
          stroke="#557392"
          strokeOpacity="0.25"
          strokeWidth="2.5"
          strokeDasharray="5 5"
          strokeLinecap="round"
        />
        <path
          d="M510 56 L514 66 L524 70 L514 74 L510 84 L506 74 L496 70 L506 66 Z"
          fill="#FACC15"
          stroke="#0A1B2E"
          strokeWidth="1.8"
        />
        <path
          d="M862 184 L865 191 L872 194 L865 197 L862 204 L859 197 L852 194 L859 191 Z"
          fill="#38BDF8"
          stroke="#0A1B2E"
          strokeWidth="1.8"
        />
      </svg>
    </div>
  );
}

function HeroPromoArtwork({ variant }: { variant: HeroPromoVariant }) {
  return (
    <div className="relative z-10 w-52 sm:w-64 md:w-72 h-44 sm:h-48 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 280 220"
        className="w-full h-full drop-shadow-[0_10px_18px_rgba(10,27,46,0.22)]"
        fill="none"
      >
        {/* SLIDE 1: RETRO GAMEBOY & CONTROLLER STICKER COLLAGE (Ala Gambar Referensi) */}
        {variant === 'arena' && (
          <g>
            {/* Cloud Doodle Top Right */}
            <g transform="translate(178, 8)">
              <path
                d="M14 28 H54 C60 28 64 23 64 17 C64 12 60 7 54 7 C52 2 45 -1 39 2 C35 -2 26 -1 23 5 C16 4 10 9 10 16 C7 17 5 20 5 23 C5 26 9 28 14 28 Z"
                fill="#FFFFFF"
                stroke="#0A1B2E"
                strokeWidth="3"
              />
              <line x1="30" y1="15" x2="30" y2="21" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="38" y1="15" x2="38" y2="21" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            {/* Handheld Game Console (Bottom Layer Tilted) */}
            <g transform="translate(92, 74) rotate(-8)">
              <rect x="4" y="4" width="106" height="132" rx="14" fill="#0A1B2E" />
              <rect x="0" y="0" width="106" height="132" rx="14" fill="#E2E8F0" stroke="#0A1B2E" strokeWidth="3.5" />
              {/* Screen Bezel */}
              <rect x="12" y="12" width="82" height="54" rx="6" fill="#475569" stroke="#0A1B2E" strokeWidth="2.5" />
              <rect x="20" y="18" width="66" height="40" rx="3" fill="#22C55E" stroke="#0A1B2E" strokeWidth="2" />
              <line x1="27" y1="48" x2="47" y2="26" stroke="#BBF7D0" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="39" y1="48" x2="55" y2="31" stroke="#BBF7D0" strokeWidth="2" strokeLinecap="round" />
              <line x1="66" y1="50" x2="78" y2="38" stroke="#BBF7D0" strokeWidth="2" strokeLinecap="round" />
              {/* D-Pad */}
              <rect x="22" y="84" width="22" height="8" rx="2" fill="#0A1B2E" />
              <rect x="29" y="77" width="8" height="22" rx="2" fill="#0A1B2E" />
              {/* A / B Buttons */}
              <circle cx="82" cy="84" r="6" fill="#EF4444" stroke="#0A1B2E" strokeWidth="2" />
              <circle cx="67" cy="94" r="6" fill="#EF4444" stroke="#0A1B2E" strokeWidth="2" />
              {/* Speaker Grille */}
              <line x1="66" y1="112" x2="74" y2="122" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="74" y1="112" x2="82" y2="122" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="82" y1="112" x2="90" y2="122" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            {/* Stacked Retro Controller Top */}
            <g transform="translate(48, 28) rotate(-5)">
              <rect x="4" y="4" width="136" height="58" rx="26" fill="#0A1B2E" />
              <rect x="0" y="0" width="136" height="58" rx="26" fill="#F8FAFC" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="14" y="10" width="108" height="38" rx="18" fill="#1E293B" stroke="#0A1B2E" strokeWidth="2" />
              {/* Left Cross */}
              <rect x="22" y="25" width="20" height="7" rx="2" fill="#F8FAFC" />
              <rect x="28.5" y="18.5" width="7" height="20" rx="2" fill="#F8FAFC" />
              {/* Select/Start */}
              <rect x="52" y="28" width="14" height="5" rx="2.5" fill="#94A3B8" />
              <rect x="70" y="28" width="14" height="5" rx="2.5" fill="#94A3B8" />
              {/* Colored ABXY */}
              <circle cx="104" cy="19" r="5" fill="#3B82F6" stroke="#0A1B2E" strokeWidth="1.5" />
              <circle cx="114" cy="28" r="5" fill="#EF4444" stroke="#0A1B2E" strokeWidth="1.5" />
              <circle cx="104" cy="37" r="5" fill="#FACC15" stroke="#0A1B2E" strokeWidth="1.5" />
              <circle cx="94" cy="28" r="5" fill="#22C55E" stroke="#0A1B2E" strokeWidth="1.5" />
            </g>

            {/* Yellow Star Sticker Right */}
            <g transform="translate(204, 30) rotate(12)">
              <path
                d="M24 2 L30 16 L45 17 L33 27 L37 42 L24 34 L11 42 L15 27 L3 17 L18 16 Z"
                fill="#FACC15"
                stroke="#0A1B2E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <line x1="20" y1="19" x2="20" y2="25" stroke="#0A1B2E" strokeWidth="2.3" strokeLinecap="round" />
              <line x1="28" y1="19" x2="28" y2="25" stroke="#0A1B2E" strokeWidth="2.3" strokeLinecap="round" />
            </g>

            {/* Question Mark Sticker Left */}
            <g transform="translate(16, 46) rotate(-14)">
              <text
                x="6"
                y="34"
                fontFamily="sans-serif"
                fontWeight="900"
                fontSize="36"
                fill="#FACC15"
                stroke="#0A1B2E"
                strokeWidth="3"
              >
                ?
              </text>
            </g>

            {/* Gold Spinning Coins Right */}
            <g transform="translate(216, 106)">
              <ellipse cx="16" cy="20" rx="11" ry="18" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3" transform="rotate(14 16 20)" />
              <line x1="18" y1="10" x2="14" y2="30" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
              <ellipse cx="32" cy="48" rx="10" ry="16" fill="#FDE047" stroke="#0A1B2E" strokeWidth="3" transform="rotate(-10 32 48)" />
              <line x1="30" y1="39" x2="34" y2="57" stroke="#0A1B2E" strokeWidth="2.5" strokeLinecap="round" />
            </g>

            {/* Red & Green Power-Up Badges Bottom */}
            <g transform="translate(22, 148) rotate(-8)">
              <rect x="0" y="0" width="50" height="24" rx="8" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3" />
              <text x="8" y="17" fontFamily="sans-serif" fontWeight="900" fontSize="13" fill="#0A1B2E">
                1UP
              </text>
            </g>
            <g transform="translate(194, 168)">
              <path d="M6 20 C6 7 38 7 38 20 Z" fill="#22C55E" stroke="#0A1B2E" strokeWidth="3" />
              <circle cx="15" cy="14" r="3.5" fill="#FFFFFF" />
              <circle cx="29" cy="14" r="3.5" fill="#FFFFFF" />
              <rect x="12" y="20" width="20" height="12" rx="5" fill="#FDE68A" stroke="#0A1B2E" strokeWidth="3" />
              <line x1="19" y1="24" x2="19" y2="28" stroke="#0A1B2E" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="25" y1="24" x2="25" y2="28" stroke="#0A1B2E" strokeWidth="2.2" strokeLinecap="round" />
            </g>

            {/* Scattered Pixel Cubes */}
            <rect x="34" y="102" width="11" height="11" rx="2" fill="#E2E8F0" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(14 39 107)" />
            <rect x="76" y="180" width="10" height="10" rx="2" fill="#38BDF8" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(-12 81 185)" />
            <rect x="242" y="84" width="10" height="10" rx="2" fill="#EF4444" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(20 247 89)" />
          </g>
        )}

        {/* SLIDE 2: POINT, TROPHY, TARGET & COINS STICKER COLLAGE */}
        {variant === 'daily' && (
          <g>
            {/* Target Dartboard Behind */}
            <g transform="translate(148, 22)">
              <circle cx="48" cy="48" r="42" fill="#EF4444" stroke="#0A1B2E" strokeWidth="3.5" />
              <circle cx="48" cy="48" r="29" fill="#FFFFFF" stroke="#0A1B2E" strokeWidth="2.5" />
              <circle cx="48" cy="48" r="17" fill="#EF4444" stroke="#0A1B2E" strokeWidth="2.5" />
              <circle cx="48" cy="48" r="7" fill="#FACC15" stroke="#0A1B2E" strokeWidth="2" />
            </g>

            {/* Bold Comic Trophy Center */}
            <g transform="translate(76, 52) rotate(-5)">
              <path d="M22 18 H92 V56 C92 78 76 92 57 92 C38 92 22 78 22 56 Z" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3.5" />
              <path d="M22 26 H8 C4 26 2 30 2 36 C2 48 10 56 22 56" stroke="#0A1B2E" strokeWidth="3.5" fill="#FDE047" />
              <path d="M92 26 H106 C110 26 112 30 112 36 C112 48 104 56 92 56" stroke="#0A1B2E" strokeWidth="3.5" fill="#FDE047" />
              <rect x="49" y="92" width="16" height="22" fill="#F59E0B" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="33" y="114" width="48" height="16" rx="5" fill="#1E293B" stroke="#0A1B2E" strokeWidth="3.5" />
              <path d="M57 34 L61 44 L72 45 L64 52 L66 63 L57 57 L48 63 L50 52 L42 45 L53 44 Z" fill="#FFFFFF" stroke="#0A1B2E" strokeWidth="2.2" />
            </g>

            {/* Stacked Gold Coins Left */}
            <g transform="translate(22, 114)">
              <ellipse cx="26" cy="54" rx="22" ry="9" fill="#F59E0B" stroke="#0A1B2E" strokeWidth="3" />
              <ellipse cx="26" cy="42" rx="22" ry="9" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3" />
              <ellipse cx="26" cy="30" rx="22" ry="9" fill="#FDE047" stroke="#0A1B2E" strokeWidth="3" />
              <ellipse cx="26" cy="18" rx="22" ry="9" fill="#FEF08A" stroke="#0A1B2E" strokeWidth="3" />
            </g>

            {/* +100 PTS Comic Badge */}
            <g transform="translate(18, 36) rotate(-10)">
              <rect x="3" y="3" width="76" height="30" rx="10" fill="#0A1B2E" />
              <rect x="0" y="0" width="76" height="30" rx="10" fill="#22C55E" stroke="#0A1B2E" strokeWidth="3" />
              <text x="11" y="20" fontFamily="sans-serif" fontWeight="900" fontSize="14" fill="#FFFFFF">
                +100 PT
              </text>
            </g>

            {/* Lightning Streak Badge Right */}
            <g transform="translate(198, 126) rotate(8)">
              <circle cx="26" cy="26" r="24" fill="#38BDF8" stroke="#0A1B2E" strokeWidth="3.5" />
              <path d="M29 10 L16 28 H26 L22 42 L37 23 H27 Z" fill="#FACC15" stroke="#0A1B2E" strokeWidth="2.5" strokeLinejoin="round" />
            </g>

            {/* Confetti Pixels */}
            <rect x="192" y="182" width="12" height="12" rx="2" fill="#FACC15" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(15 198 188)" />
            <rect x="118" y="22" width="11" height="11" rx="2" fill="#38BDF8" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(-18 123 27)" />
          </g>
        )}

        {/* SLIDE 3: QUIZRUSH SHOP, POWER-UP POTION, GEM & BAG COLLAGE */}
        {variant === 'shop' && (
          <g>
            {/* Comic Gift Box Back Right */}
            <g transform="translate(166, 26) rotate(10)">
              <rect x="4" y="4" width="66" height="62" rx="8" fill="#0A1B2E" />
              <rect x="0" y="14" width="66" height="52" rx="8" fill="#F43F5E" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="-4" y="4" width="74" height="16" rx="5" fill="#FB7185" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="26" y="4" width="14" height="62" fill="#FACC15" stroke="#0A1B2E" strokeWidth="2.5" />
            </g>

            {/* Main Shopping Bag Sticker */}
            <g transform="translate(68, 46) rotate(-4)">
              <path d="M32 34 C32 8, 76 8, 76 34" stroke="#0A1B2E" strokeWidth="6" strokeLinecap="round" />
              <path d="M32 34 C32 8, 76 8, 76 34" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M12 32 H96 L104 128 C105 135 99 140 92 140 H16 C9 140 3 135 4 128 Z" fill="#3B82F6" stroke="#0A1B2E" strokeWidth="3.5" />
              <path d="M16 36 H92 L95 60 H13 Z" fill="#60A5FA" />
              {/* Sparkling Diamond on Bag */}
              <polygon
                points="54,58 76,82 54,112 32,82"
                fill="#38BDF8"
                stroke="#0A1B2E"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <polygon points="54,58 64,82 54,112 44,82" fill="#BAE6FD" />
            </g>

            {/* Rare Star Badge Top Left */}
            <g transform="translate(14, 34) rotate(-14)">
              <rect x="3" y="3" width="72" height="28" rx="9" fill="#0A1B2E" />
              <rect x="0" y="0" width="72" height="28" rx="9" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3" />
              <text x="10" y="19" fontFamily="sans-serif" fontWeight="900" fontSize="13" fill="#0A1B2E">
                ★ RARE
              </text>
            </g>

            {/* Power-Up Potion Bottle Bottom Left */}
            <g transform="translate(22, 118) rotate(-12)">
              <rect x="18" y="0" width="16" height="12" rx="3" fill="#F59E0B" stroke="#0A1B2E" strokeWidth="2.5" />
              <circle cx="26" cy="36" r="22" fill="#A855F7" stroke="#0A1B2E" strokeWidth="3.5" />
              <path d="M12 38 C16 48 36 48 40 38" stroke="#E9D5FF" strokeWidth="3" strokeLinecap="round" />
              <circle cx="19" cy="27" r="4" fill="#FFFFFF" fillOpacity="0.65" />
            </g>

            {/* Gold Coins Bottom Right */}
            <g transform="translate(194, 134)">
              <circle cx="20" cy="24" r="18" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3.5" />
              <text x="14" y="30" fontFamily="sans-serif" fontWeight="900" fontSize="18" fill="#0A1B2E">
                $
              </text>
              <circle cx="46" cy="40" r="14" fill="#FDE047" stroke="#0A1B2E" strokeWidth="3" />
            </g>

            <rect x="128" y="14" width="11" height="11" rx="2" fill="#22C55E" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(14 133 19)" />
            <rect x="242" y="102" width="10" height="10" rx="2" fill="#38BDF8" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(-16 247 107)" />
          </g>
        )}

        {/* SLIDE 4: TEXT BOOK, NOTEBOOK, GRADUATION & PENCIL STICKER COLLAGE */}
        {variant === 'classroom' && (
          <g>
            {/* Graduation Cap Top Right */}
            <g transform="translate(166, 14) rotate(12)">
              <polygon points="44,4 86,20 44,36 2,20" fill="#1E293B" stroke="#0A1B2E" strokeWidth="3.5" strokeLinejoin="round" />
              <path d="M22 28 V44 C22 50 66 50 66 44 V28" fill="#334155" stroke="#0A1B2E" strokeWidth="3" />
              <line x1="78" y1="23" x2="78" y2="46" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
              <circle cx="78" cy="48" r="4.5" fill="#FACC15" stroke="#0A1B2E" strokeWidth="2" />
            </g>

            {/* Stacked Textbooks Center */}
            <g transform="translate(56, 62) rotate(-4)">
              {/* Bottom Emerald Textbook */}
              <rect x="8" y="86" width="136" height="34" rx="8" fill="#10B981" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="20" y="94" width="114" height="18" rx="4" fill="#ECFDF5" stroke="#0A1B2E" strokeWidth="2" />
              {/* Middle Blue Textbook */}
              <rect x="0" y="48" width="144" height="36" rx="8" fill="#3B82F6" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="14" y="56" width="116" height="18" rx="4" fill="#EFF6FF" stroke="#0A1B2E" strokeWidth="2" />
              {/* Top Open/Cover Textbook */}
              <rect x="12" y="10" width="128" height="38" rx="8" fill="#F59E0B" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="28" y="20" width="76" height="8" rx="3" fill="#FEF3C7" />
              <rect x="28" y="32" width="50" height="6" rx="3" fill="#FEF3C7" />
            </g>

            {/* Open Notebook / A+ Badge Left */}
            <g transform="translate(18, 28) rotate(-12)">
              <rect x="3" y="3" width="60" height="32" rx="10" fill="#0A1B2E" />
              <rect x="0" y="0" width="60" height="32" rx="10" fill="#38BDF8" stroke="#0A1B2E" strokeWidth="3" />
              <text x="12" y="22" fontFamily="sans-serif" fontWeight="900" fontSize="16" fill="#0A1B2E">
                A+
              </text>
            </g>

            {/* Cartoon Yellow Pencil Right */}
            <g transform="translate(216, 86) rotate(22)">
              <rect x="0" y="16" width="22" height="72" rx="4" fill="#FACC15" stroke="#0A1B2E" strokeWidth="3.5" />
              <rect x="0" y="8" width="22" height="14" rx="4" fill="#FB7185" stroke="#0A1B2E" strokeWidth="3" />
              <polygon points="0,88 22,88 11,108" fill="#FDE68A" stroke="#0A1B2E" strokeWidth="3" strokeLinejoin="round" />
              <polygon points="7,100 15,100 11,108" fill="#0A1B2E" />
            </g>

            {/* Checkmark Seal Bottom Left */}
            <g transform="translate(22, 134)">
              <circle cx="22" cy="22" r="20" fill="#22C55E" stroke="#0A1B2E" strokeWidth="3.5" />
              <path d="M13 22 L19 28 L31 15" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </g>

            <rect x="130" y="14" width="11" height="11" rx="2" fill="#FACC15" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(-12 135 19)" />
            <rect x="190" y="182" width="11" height="11" rx="2" fill="#38BDF8" stroke="#0A1B2E" strokeWidth="2.5" transform="rotate(15 195 187)" />
          </g>
        )}
      </svg>
    </div>
  );
}

const PROMO_SLIDE_COUNT = 4;

export default function DashboardPage() {
  const [user, setUser] = useState<UserData | null>(null);
  const [allQuizzes, setAllQuizzes] = useState<CreatedQuizRecord[]>([]);
  const [recommendedQuizzes, setRecommendedQuizzes] = useState<
    CreatedQuizRecord[]
  >([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<DashboardSearchFilter>('all');
  const [exploreTab, setExploreTab] = useState<ExploreTab>('recommended');
  const [quizViewMode, setQuizViewMode] = useState<'grid' | 'list'>('grid');
  const [heroIdx, setHeroIdx] = useState<number>(0);
  const [dragOffsetX, setDragOffsetX] = useState<number>(0);
  const dragStartXRef = useRef<number | null>(null);
  const [carouselOffset, setCarouselOffset] = useState<number>(0);
  const [showAllGrid, setShowAllGrid] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [liveCoins, setLiveCoins] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    let active = true;

    const fetchDashboardData = async () => {
      try {
        const userData: UserData | null = await apiClient.getCurrentUser();
        if (!userData) {
          router.push('/Login');
          return;
        }

        if (!active) return;
        setUser(userData);

        if (typeof window !== 'undefined') {
          const initialSearch = new URLSearchParams(window.location.search).get(
            'search',
          );
          if (initialSearch) {
            setSearchQuery(initialSearch);
          }
        }

        const quizzesData = await apiClient.getQuizzes();
        if (active) {
          const loadedQuizzes: CreatedQuizRecord[] = (
            Array.isArray(quizzesData)
              ? quizzesData
              : Array.isArray(quizzesData?.quizzes)
                ? quizzesData.quizzes
                : []
          ).sort(
            (a: CreatedQuizRecord, b: CreatedQuizRecord) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          );

          setAllQuizzes(loadedQuizzes);

          const userLevel = String(userData.schoolLevel || '').toUpperCase();
          const filtered = loadedQuizzes
            .filter(
              (q) =>
                q.mode !== 'Ulangan' &&
                q.mode === 'Latihan' &&
                String(q.schoolLevel || '').toUpperCase() === userLevel,
            )
            .slice(0, 12);

          setRecommendedQuizzes(filtered);
        }
      } catch (error) {
        if (
          error instanceof ApiRequestError &&
          (error.status === 401 ||
            error.status === 403 ||
            error.code === 'NETWORK_ERROR')
        ) {
          console.warn('Dashboard dialihkan ke Login:', error.message);
        } else {
          console.warn('Gagal memuat data dashboard:', error);
        }
        if (active) {
          router.push('/Login');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void fetchDashboardData();
    return () => {
      active = false;
    };
  }, [router]);

  // Auto-slide iklan QuizRush otomatis setiap 3 detik
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % PROMO_SLIDE_COUNT);
    }, 3000);
    return () => clearInterval(timer);
  }, [heroIdx]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    return allQuizzes.filter((quiz) => {
      if (searchFilter === 'teacher' && quiz.authorRole !== 'Teacher') {
        return false;
      }
      if (searchFilter === 'recommended' && quiz.mode !== 'Latihan') {
        return false;
      }

      const haystack = [
        quiz.title,
        quiz.subject,
        quiz.gameCode,
        quiz.authorName,
        quiz.authorUsername,
        getSchoolLevelSearchKeywords(quiz.schoolLevel),
        quiz.mode,
        quiz.authorRole === 'Teacher' ? 'guru teacher' : 'siswa student',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [allQuizzes, searchQuery, searchFilter]);

  const latihanQuizzes = useMemo(() => {
    return allQuizzes.filter(
      (q) => String(q.mode || 'Latihan').toLowerCase() !== 'ulangan',
    );
  }, [allQuizzes]);

  const publicQuizzes = useMemo(() => {
    return latihanQuizzes
      .filter(
        (q) =>
          q.mode === 'Latihan' &&
          String(q.schoolLevel || '').toUpperCase() === 'PUBLIC',
      )
      .slice(0, 12);
  }, [latihanQuizzes]);

  const teacherQuizzes = useMemo(() => {
    return latihanQuizzes
      .filter((q) => q.authorRole === 'Teacher')
      .slice(0, 12);
  }, [latihanQuizzes]);

  if (loading || !user) {
    return (
      <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] flex flex-col items-center justify-center">
        <Background />
        <div className="relative z-10 flex flex-col items-center gap-3">
          <Loader2 className="w-10 h-10 text-[#C4D2E1] animate-spin" />
          <p className="text-sm text-[#E1E8F0] font-medium">Memuat data akun...</p>
        </div>
      </div>
    );
  }

  const isTeacher = user.role === 'Teacher';
  const hasActiveSearch = searchQuery.trim().length > 0;
  const userLevelLabel = formatSchoolLevel(user.schoolLevel);
  const isUserPublicLevel =
    String(user.schoolLevel || '').toUpperCase() === 'PUBLIC';

  const promoSlides = [
    {
      id: 'promo-arena',
      variant: 'arena' as HeroPromoVariant,
      badge: 'QUIZRUSH ARENA',
      tag: '13 MINI-GAME & WHEEL',
      title: 'Mainkan Kuis Interaktif Seru dengan 13 Mini-Game & Power-Up!',
      description:
        'Mode Latihan dilengkapi Spinning Wheel berhadiah, 13 Mini-Game acak anti-bosan, dan koin hadiah otomatis hingga 1.000+ Koin per sesi.',
      bgClass: 'bg-[#F2F6FB]',
      tagClass: 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]',
      ctaLabel: 'Buat Quiz Baru',
      ctaClass: 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB]',
      secondaryLabel: 'Lihat Pencapaian',
      onPrimary: () => setIsCreateModalOpen(true),
      onSecondary: () => router.push('/Achievement'),
    },
    {
      id: 'promo-daily',
      variant: 'daily' as HeroPromoVariant,
      badge: 'TANTANGAN HARIAN',
      tag: '10 SOAL ACAK TIAP HARI',
      title: 'Selesaikan Tantangan Harian & Raih Hingga +100 Koin Tiap Hari!',
      description: `Setiap hari tersedia 10 soal acak baru khusus jenjang ${userLevelLabel} yang berbeda dari hari kemarin, lengkap dengan fakta seru pembahasannya.`,
      bgClass: 'bg-[#F2F6FB]',
      tagClass: 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]',
      ctaLabel: 'Main Tantangan',
      ctaClass: 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB]',
      secondaryLabel: 'Reset 00:00 WIB',
      onPrimary: () => {
        document
          .getElementById('daily-challenge-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
      onSecondary: () => {
        document
          .getElementById('daily-challenge-section')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      },
    },
    {
      id: 'promo-shop',
      variant: 'shop' as HeroPromoVariant,
      badge: 'QUIZRUSH SHOP',
      tag: '24 POWER-UP + ITEM LANGKA',
      title: 'Klaim Bonus Harian & Koleksi Power-Up Langka di Shop!',
      description:
        'Tukarkan koinmu untuk 50:50 Neon, Koin Ganda 2x, Perisai Poin, hingga Putar Roda Instan yang langsung tersimpan ke Tas Power-Up di Arena.',
      bgClass: 'bg-[#F2F6FB]',
      tagClass: 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]',
      ctaLabel: 'Kunjungi Shop',
      ctaClass: 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB]',
      secondaryLabel: 'Klaim +500 Koin',
      onPrimary: () => router.push('/Shop'),
      onSecondary: () => router.push('/Shop'),
    },
    {
      id: 'promo-class',
      variant: 'classroom' as HeroPromoVariant,
      badge: 'RUANG KELAS & PROKTORING',
      tag: 'KELAS DIGITAL TERPADU',
      title: 'Kelola Materi, Tugas & Ulangan Kelas dengan Penilaian Instan!',
      description:
        'Gabung kelas lewat kode 6 karakter, unduh materi, kumpulkan hingga 10 lampiran tugas, serta pantau grafik perkembanganmu di My Progress.',
      bgClass: 'bg-[#F2F6FB]',
      tagClass: 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D]',
      ctaLabel: 'Buka Ruang Kelas',
      ctaClass: 'bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB]',
      secondaryLabel: 'Pantau Progress',
      onPrimary: () => router.push('/Class'),
      onSecondary: () => router.push('/Progress'),
    },
  ];
  const safeHeroIdx = heroIdx % promoSlides.length;

  const handleHeroPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartXRef.current = e.clientX;
    setDragOffsetX(0);
  };

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    setDragOffsetX(e.clientX - dragStartXRef.current);
  };

  const handleHeroPointerEnd = () => {
    if (dragStartXRef.current === null) return;
    if (dragOffsetX < -45) {
      setHeroIdx((prev) => (prev + 1) % PROMO_SLIDE_COUNT);
    } else if (dragOffsetX > 45) {
      setHeroIdx(
        (prev) => (prev - 1 + PROMO_SLIDE_COUNT) % PROMO_SLIDE_COUNT,
      );
    }
    dragStartXRef.current = null;
    setDragOffsetX(0);
  };

  const tabQuizzes =
    exploreTab === 'recommended'
      ? recommendedQuizzes
      : exploreTab === 'teacher'
      ? teacherQuizzes
      : exploreTab === 'public'
      ? publicQuizzes
      : latihanQuizzes;

  const visibleGridQuizzes = showAllGrid
    ? tabQuizzes
    : tabQuizzes.slice(carouselOffset, carouselOffset + 3);

  return (
    <div className="relative min-h-screen w-full bg-[#112A46] text-[#F2F6FB] overflow-x-hidden select-none">
      {/* Animasi Background */}
      <Background />

      <div className="relative z-10 flex flex-col min-h-screen">
        <DashboardNavbar
          role={user.role}
          onOpenCreateQuiz={() => setIsCreateModalOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          quizzes={allQuizzes}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto px-4 md:px-7 py-6 space-y-6">
          {/* TOP BAR: GREETING + INPUT KODE GAME + AKSI CEPAT */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-[#F2F6FB] tracking-tight flex flex-wrap items-center gap-2">
                <span>
                  Welcome back,{' '}
                  <span className="font-black text-[#C4D2E1] uppercase">
                    {user.name}
                  </span>
                </span>
                {user.role === 'Admin' && <DeveloperBadge />}
              </h1>
              <p className="text-xs text-[#A1B2C4] mt-0.5">
                {user.role} • Jenjang {userLevelLabel} •{' '}
                {latihanQuizzes.length} kuis latihan siap dimainkan
              </p>
            </div>

            <div className="w-full lg:max-w-md">
              <GameCodeInput />
            </div>
          </div>

          {/* MAIN 2-COLUMN LAYOUT: LEFT 8 COLS (HERO + KUIS + TANTANGAN) | RIGHT 4 COLS (STATISTIK & PROFIL ATAS + PINTASAN KELAS BAWAH) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT 8 COLS */}
            <div className="lg:col-span-8 space-y-6 min-w-0">
              {/* HERO CAROUSEL IKLAN QUIZRUSH OTOMATIS (SWIPE + TRANSISI HALUS) */}
              {!hasActiveSearch && (
                <div
                  onPointerDown={handleHeroPointerDown}
                  onPointerMove={handleHeroPointerMove}
                  onPointerUp={handleHeroPointerEnd}
                  onPointerCancel={handleHeroPointerEnd}
                  onPointerLeave={handleHeroPointerEnd}
                  className="relative overflow-hidden rounded-2xl border border-[#C4D2E1] shadow-lg shadow-[#0A1B2E]/30 touch-pan-y select-none cursor-grab active:cursor-grabbing"
                >
                  {/* Kontrol Slide (Panah + Indikator) di Kanan Atas */}
                  <div className="absolute top-4 right-5 flex items-center gap-2 z-20">
                    <button
                      type="button"
                      onClick={() =>
                        setHeroIdx(
                          (prev) =>
                            (prev - 1 + promoSlides.length) %
                            promoSlides.length,
                        )
                      }
                      aria-label="Slide iklan sebelumnya"
                      className="w-6 h-6 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#112A46] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <AppIcon name="solar:alt-arrow-left-bold-duotone" className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      {promoSlides.map((slide, idx) => (
                        <button
                          key={slide.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Lihat slide promo ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            idx === safeHeroIdx
                              ? 'w-6 bg-[#112A46]'
                              : 'w-2 bg-[#C4D2E1] hover:bg-[#7A8CA6]'
                          }`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setHeroIdx((prev) => (prev + 1) % promoSlides.length)
                      }
                      aria-label="Slide iklan berikutnya"
                      className="w-6 h-6 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#112A46] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <AppIcon name="solar:alt-arrow-right-bold-duotone" className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Horizontal Sliding Track */}
                  <div
                    className={`flex h-full ${
                      dragOffsetX !== 0
                        ? 'transition-none'
                        : 'transition-transform duration-700 ease-out'
                    }`}
                    style={{
                      transform: `translateX(calc(-${safeHeroIdx * 100}% + ${dragOffsetX}px))`,
                    }}
                  >
                    {promoSlides.map((slide) => (
                      <div
                        key={slide.id}
                        className={`qr-hero-slide relative overflow-hidden w-full shrink-0 h-full p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-5 ${slide.bgClass}`}
                      >
                        <HeroSlideBackdrop variant={slide.variant} />
                        <div className="relative z-10 space-y-3 flex-1 text-center sm:text-left pt-2 sm:pt-0">
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#112A46] border border-[#112A46] text-[#F2F6FB] text-[11px] font-extrabold">
                              <AppIcon name="fluent-emoji-flat:fire" className="w-3.5 h-3.5" />
                              {slide.badge}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${slide.tagClass}`}
                            >
                              {slide.tag}
                            </span>
                          </div>

                          <h2 className="font-heading text-xl sm:text-2xl lg:text-3xl font-bold text-[#0A1B2E] tracking-tight leading-snug">
                            {slide.title}
                          </h2>

                          <p className="text-xs sm:text-sm text-[#34506D] max-w-lg leading-relaxed">
                            {slide.description}
                          </p>

                          <div className="pt-1 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                            <button
                              type="button"
                              onClick={slide.onPrimary}
                              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors active:scale-95 cursor-pointer ${slide.ctaClass}`}
                            >
                              {slide.variant === 'arena' && (
                                <AppIcon name="solar:add-circle-bold-duotone" className="w-4 h-4" />
                              )}
                              {slide.variant === 'daily' && (
                                <AppIcon name="fluent-emoji-flat:bullseye" className="w-4 h-4" />
                              )}
                              {slide.variant === 'shop' && (
                                <AppIcon name="solar:bag-4-bold-duotone" className="w-4 h-4" />
                              )}
                              {slide.variant === 'classroom' && (
                                <AppIcon name="solar:square-academic-cap-bold-duotone" className="w-4 h-4" />
                              )}
                              <span>{slide.ctaLabel}</span>
                            </button>

                            <button
                              type="button"
                              onClick={slide.onSecondary}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E1E8F0] hover:bg-[#C4D2E1] border border-[#C4D2E1] text-[11px] font-bold text-[#0A1B2E] cursor-pointer transition-colors"
                            >
                              {slide.variant === 'arena' && (
                                <AppIcon name="fluent-color:trophy-24" className="w-3.5 h-3.5" />
                              )}
                              {slide.variant === 'daily' && (
                                <AppIcon name="fluent-color:coin-multiple-24" className="w-3.5 h-3.5" />
                              )}
                              {slide.variant === 'shop' && (
                                <AppIcon name="fluent-color:coin-multiple-24" className="w-3.5 h-3.5" />
                              )}
                              {slide.variant === 'classroom' && (
                                <AppIcon name="solar:graph-new-up-bold-duotone" className="w-3.5 h-3.5 text-[#34506D]" />
                              )}
                              <span>{slide.secondaryLabel}</span>
                            </button>
                          </div>
                        </div>

                        <HeroPromoArtwork variant={slide.variant} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {hasActiveSearch ? (
                /* HASIL PENCARIAN QUIZ */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-heading text-lg font-bold tracking-tight text-[#F2F6FB] flex items-center gap-2">
                      <AppIcon name="solar:magnifer-bold-duotone" className="w-5 h-5 text-[#C4D2E1]" />
                      <span>
                        Hasil Pencarian &ldquo;{searchQuery.trim()}&rdquo;
                      </span>
                      <span className="ml-1 px-2.5 py-0.5 rounded-full bg-[#1B3B5A] border border-[#34506D] text-[#E1E8F0] text-xs font-bold font-mono-num">
                        {searchResults.length} Quiz
                      </span>
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSearchFilter('all')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          searchFilter === 'all'
                            ? 'bg-[#F2F6FB] text-[#0A1B2E]'
                            : 'bg-[#1B3B5A] border border-[#34506D] text-[#E1E8F0] hover:bg-[#34506D]'
                        }`}
                      >
                        Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchFilter('teacher')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          searchFilter === 'teacher'
                            ? 'bg-[#F2F6FB] text-[#0A1B2E]'
                            : 'bg-[#1B3B5A] border border-[#34506D] text-[#E1E8F0] hover:bg-[#34506D]'
                        }`}
                      >
                        Quiz Guru
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchFilter('recommended')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                          searchFilter === 'recommended'
                            ? 'bg-[#F2F6FB] text-[#0A1B2E]'
                            : 'bg-[#1B3B5A] border border-[#34506D] text-[#E1E8F0] hover:bg-[#34506D]'
                        }`}
                      >
                        Rekomendasi
                      </button>
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold cursor-pointer"
                      >
                        <AppIcon name="solar:close-circle-bold-duotone" className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    </div>
                  </div>

                  {searchResults.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {searchResults.map((quiz) => (
                        <QuizCard
                          key={quiz.id}
                          title={quiz.title}
                          subject={quiz.subject}
                          questionCount={quiz.questions?.length || 0}
                          schoolLevel={quiz.schoolLevel}
                          mode={quiz.mode}
                          authorName={quiz.authorName}
                          authorRole={quiz.authorRole}
                          onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="w-full qr-card rounded-2xl p-8 text-center">
                      <p className="text-sm text-[#34506D] font-medium">
                        Tidak ditemukan quiz yang cocok dengan &ldquo;
                        {searchQuery.trim()}&rdquo;.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* Workspace Explorer Kuis Pilihan (Grid / List terstruktur) */
                <div className="qr-workspace-panel rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base md:text-lg font-bold tracking-tight text-[#F2F6FB] mr-1">
                        Kuis Pilihan
                      </h2>

                      <button
                        type="button"
                        onClick={() => {
                          setExploreTab('recommended');
                          setCarouselOffset(0);
                          setShowAllGrid(false);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                          exploreTab === 'recommended'
                            ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                            : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                        }`}
                      >
                        Rekomendasi ({recommendedQuizzes.length})
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setExploreTab('teacher');
                          setCarouselOffset(0);
                          setShowAllGrid(false);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                          exploreTab === 'teacher'
                            ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                            : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                        }`}
                      >
                        Quiz Guru ({teacherQuizzes.length})
                      </button>

                      {!isUserPublicLevel && (
                        <button
                          type="button"
                          onClick={() => {
                            setExploreTab('public');
                            setCarouselOffset(0);
                            setShowAllGrid(false);
                          }}
                          className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                            exploreTab === 'public'
                              ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                              : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                          }`}
                        >
                          Public ({publicQuizzes.length})
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setExploreTab('all');
                          setCarouselOffset(0);
                          setShowAllGrid(false);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                          exploreTab === 'all'
                            ? 'bg-[#F2F6FB] text-[#0A1B2E] border-[#F2F6FB]'
                            : 'bg-[#1B3B5A] text-[#E1E8F0] border-[#34506D] hover:bg-[#34506D]'
                        }`}
                      >
                        Semua ({latihanQuizzes.length})
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {/* Switch Tampilan List / Grid */}
                      <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#1B3B5A] border border-[#34506D]">
                        <button
                          type="button"
                          onClick={() => setQuizViewMode('list')}
                          title="Tampilan Daftar"
                          aria-label="Tampilan Daftar"
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            quizViewMode === 'list'
                              ? 'bg-[#F2F6FB] text-[#0A1B2E]'
                              : 'text-[#C4D2E1] hover:text-[#F2F6FB]'
                          }`}
                        >
                          <List className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setQuizViewMode('grid')}
                          title="Tampilan Grid"
                          aria-label="Tampilan Grid"
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            quizViewMode === 'grid'
                              ? 'bg-[#F2F6FB] text-[#0A1B2E]'
                              : 'text-[#C4D2E1] hover:text-[#F2F6FB]'
                          }`}
                        >
                          <LayoutGrid className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => setShowAllGrid((prev) => !prev)}
                        className="px-3 py-1.5 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#34506D] text-xs font-bold text-[#F2F6FB] cursor-pointer transition-colors"
                      >
                        {showAllGrid ? 'Ringkas' : 'Lihat Semua'}
                      </button>
                    </div>
                  </div>

                  {visibleGridQuizzes.length === 0 ? (
                    <div className="rounded-2xl qr-card p-8 text-center space-y-3">
                      <FileQuestion className="w-8 h-8 text-[#557392] mx-auto" />
                      <p className="text-sm font-bold text-[#0A1B2E]">
                        Belum ada quiz di kategori ini
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="px-5 py-2 rounded-full bg-[#557392] hover:bg-[#34506D] text-[#F2F6FB] text-xs font-bold transition-colors cursor-pointer"
                      >
                        {isTeacher
                          ? `Buat Quiz (${userLevelLabel})`
                          : 'Buat Quiz Latihan'}
                      </button>
                    </div>
                  ) : quizViewMode === 'list' ? (
                    <div className="space-y-2.5">
                      {visibleGridQuizzes.map((quiz) => (
                        <button
                          key={quiz.id}
                          type="button"
                          onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                          className="w-full text-left qr-card rounded-xl px-4 py-3 hover:border-[#557392] transition-all flex items-center justify-between gap-3 cursor-pointer group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-[#112A46] text-[#F2F6FB] flex items-center justify-center shrink-0">
                              <AppIcon
                                name={
                                  quiz.authorRole === 'Teacher'
                                    ? 'solar:square-academic-cap-bold-duotone'
                                    : 'solar:book-2-bold-duotone'
                                }
                                className="w-5 h-5"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-heading text-sm font-bold text-[#0A1B2E] truncate group-hover:text-[#34506D]">
                                {quiz.title}
                              </p>
                              <p className="text-[11px] text-[#557392] truncate">
                                {quiz.subject || 'Umum'} • {quiz.questions?.length || 0} Soal •{' '}
                                {formatSchoolLevel(quiz.schoolLevel)} • Oleh {quiz.authorName}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded-lg bg-[#E1E8F0] border border-[#C4D2E1] text-[#34506D] text-[10px] font-bold">
                              {quiz.mode || 'Latihan'}
                            </span>
                            <span className="w-8 h-8 rounded-full bg-[#112A46] text-[#F2F6FB] flex items-center justify-center group-hover:scale-105 transition-transform">
                              <AppIcon name="solar:play-bold-duotone" className="w-4 h-4 ml-0.5" />
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="relative flex items-center gap-3">
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {visibleGridQuizzes.map((quiz) => (
                          <QuizCard
                            key={quiz.id}
                            title={quiz.title}
                            subject={quiz.subject}
                            questionCount={quiz.questions?.length || 0}
                            schoolLevel={quiz.schoolLevel}
                            mode={quiz.mode}
                            authorName={quiz.authorName}
                            authorRole={quiz.authorRole}
                            onClick={() => router.push(`/Play/${quiz.gameCode}`)}
                          />
                        ))}
                      </div>

                      {!showAllGrid && tabQuizzes.length > 3 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCarouselOffset((prev) =>
                              prev + 3 >= tabQuizzes.length ? 0 : prev + 3
                            )
                          }
                          title="Geser kuis berikutnya"
                          aria-label="Geser kuis berikutnya"
                          className="hidden sm:flex w-10 h-10 rounded-full bg-[#F2F6FB] text-[#112A46] hover:bg-[#E1E8F0] border border-[#C4D2E1] items-center justify-center shrink-0 cursor-pointer transition-colors active:scale-95"
                        >
                          <AppIcon name="solar:alt-arrow-right-bold-duotone" className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* BOTTOM-LEFT WIDE STRIP: TANTANGAN HARIAN ("Last Downloads" Position) */}
              <div id="daily-challenge-section">
                <DailyChallengeSection
                  userSchoolLevel={user.schoolLevel}
                  onCoinsUpdated={(newCoins) => setLiveCoins(newCoins)}
                />
              </div>
            </div>

            {/* RIGHT 4 COLS: STATISTIK & PROFIL (ATAS) + PINTASAN KELAS (BAWAH) */}
            <div className="lg:col-span-4 space-y-5">
              <UserProfileCard
                user={user}
                externalCoins={liveCoins}
                onCoinsChange={(newCoins) => setLiveCoins(newCoins)}
                totalQuizzes={allQuizzes.length}
                recommendedCount={recommendedQuizzes.length}
                teacherQuizCount={teacherQuizzes.length}
              />

              <QuickJoinClassCard user={user} />
            </div>
          </section>
        </main>
      </div>

      {/* Modal Pemilihan Jenis Quiz (Latihan vs Ulangan) */}
      <CreateQuizModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        user={user}
      />
    </div>
  );
}
