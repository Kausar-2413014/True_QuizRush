'use client';

import React from 'react';

export type PowerUpSvgId =
  | 'fifty_fifty'
  | 'second_chance'
  | 'freeze_time'
  | 'extra_time'
  | 'double_points'
  | 'triple_points'
  | 'streak_shield'
  | 'smart_hint'
  | 'auto_solve'
  | 'skip_question'
  | 'bonus_points'
  | 'streak_boost';

export interface PowerUpVisualTheme {
  id: PowerUpSvgId;
  stripClass: string;
  badgeClass: string;
  slotClass: string;
  glowRingClass: string;
  accentHex: string;
}

export const POWERUP_VISUAL_THEMES: Record<PowerUpSvgId, PowerUpVisualTheme> = {
  fifty_fifty: {
    id: 'fifty_fifty',
    stripClass: 'bg-rose-500',
    badgeClass:
      'bg-rose-100 dark:bg-rose-500/20 border-rose-300 dark:border-rose-400/45 text-rose-700 dark:text-rose-300',
    slotClass:
      'bg-rose-50 dark:bg-rose-500/15 border-rose-400/75 border-b-rose-600/90 dark:border-b-rose-900 hover:bg-rose-100 dark:hover:bg-rose-500/25',
    glowRingClass: 'border-rose-500 dark:border-rose-400',
    accentHex: '#F43F5E',
  },
  second_chance: {
    id: 'second_chance',
    stripClass: 'bg-cyan-500',
    badgeClass:
      'bg-cyan-100 dark:bg-cyan-500/20 border-cyan-300 dark:border-cyan-400/45 text-cyan-800 dark:text-cyan-300',
    slotClass:
      'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-400/75 border-b-cyan-600/90 dark:border-b-cyan-900 hover:bg-cyan-100 dark:hover:bg-cyan-500/25',
    glowRingClass: 'border-cyan-500 dark:border-cyan-400',
    accentHex: '#06B6D4',
  },
  freeze_time: {
    id: 'freeze_time',
    stripClass: 'bg-sky-500',
    badgeClass:
      'bg-sky-100 dark:bg-sky-500/20 border-sky-300 dark:border-sky-400/45 text-sky-800 dark:text-sky-300',
    slotClass:
      'bg-sky-50 dark:bg-sky-500/15 border-sky-400/75 border-b-sky-600/90 dark:border-b-sky-900 hover:bg-sky-100 dark:hover:bg-sky-500/25',
    glowRingClass: 'border-sky-500 dark:border-sky-400',
    accentHex: '#0EA5E9',
  },
  extra_time: {
    id: 'extra_time',
    stripClass: 'bg-teal-500',
    badgeClass:
      'bg-teal-100 dark:bg-teal-500/20 border-teal-300 dark:border-teal-400/45 text-teal-800 dark:text-teal-300',
    slotClass:
      'bg-teal-50 dark:bg-teal-500/15 border-teal-400/75 border-b-teal-600/90 dark:border-b-teal-900 hover:bg-teal-100 dark:hover:bg-teal-500/25',
    glowRingClass: 'border-teal-500 dark:border-teal-400',
    accentHex: '#14B8A6',
  },
  double_points: {
    id: 'double_points',
    stripClass: 'bg-amber-500',
    badgeClass:
      'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-400/45 text-amber-800 dark:text-amber-300',
    slotClass:
      'bg-amber-50 dark:bg-amber-500/15 border-amber-400/80 border-b-amber-600/90 dark:border-b-amber-900 hover:bg-amber-100 dark:hover:bg-amber-500/25',
    glowRingClass: 'border-amber-500 dark:border-amber-400',
    accentHex: '#F59E0B',
  },
  triple_points: {
    id: 'triple_points',
    stripClass: 'bg-orange-500',
    badgeClass:
      'bg-orange-100 dark:bg-orange-500/20 border-orange-300 dark:border-orange-400/45 text-orange-800 dark:text-orange-300',
    slotClass:
      'bg-orange-50 dark:bg-orange-500/15 border-orange-400/80 border-b-orange-600/90 dark:border-b-orange-900 hover:bg-orange-100 dark:hover:bg-orange-500/25',
    glowRingClass: 'border-orange-500 dark:border-orange-400',
    accentHex: '#F97316',
  },
  streak_shield: {
    id: 'streak_shield',
    stripClass: 'bg-emerald-500',
    badgeClass:
      'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-400/45 text-emerald-800 dark:text-emerald-300',
    slotClass:
      'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/75 border-b-emerald-600/90 dark:border-b-emerald-900 hover:bg-emerald-100 dark:hover:bg-emerald-500/25',
    glowRingClass: 'border-emerald-500 dark:border-emerald-400',
    accentHex: '#10B981',
  },
  smart_hint: {
    id: 'smart_hint',
    stripClass: 'bg-yellow-500',
    badgeClass:
      'bg-yellow-100 dark:bg-yellow-500/20 border-yellow-400/70 dark:border-yellow-400/45 text-amber-800 dark:text-yellow-300',
    slotClass:
      'bg-yellow-50 dark:bg-yellow-500/15 border-yellow-400/80 border-b-amber-600/90 dark:border-b-amber-900 hover:bg-yellow-100 dark:hover:bg-yellow-500/25',
    glowRingClass: 'border-yellow-500 dark:border-yellow-400',
    accentHex: '#EAB308',
  },
  auto_solve: {
    id: 'auto_solve',
    stripClass: 'bg-violet-500',
    badgeClass:
      'bg-violet-100 dark:bg-violet-500/20 border-violet-300 dark:border-violet-400/45 text-violet-800 dark:text-violet-300',
    slotClass:
      'bg-violet-50 dark:bg-violet-500/15 border-violet-400/75 border-b-violet-600/90 dark:border-b-violet-900 hover:bg-violet-100 dark:hover:bg-violet-500/25',
    glowRingClass: 'border-violet-500 dark:border-violet-400',
    accentHex: '#8B5CF6',
  },
  skip_question: {
    id: 'skip_question',
    stripClass: 'bg-indigo-500',
    badgeClass:
      'bg-indigo-100 dark:bg-indigo-500/20 border-indigo-300 dark:border-indigo-400/45 text-indigo-800 dark:text-indigo-300',
    slotClass:
      'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-400/75 border-b-indigo-600/90 dark:border-b-indigo-900 hover:bg-indigo-100 dark:hover:bg-indigo-500/25',
    glowRingClass: 'border-indigo-500 dark:border-indigo-400',
    accentHex: '#6366F1',
  },
  bonus_points: {
    id: 'bonus_points',
    stripClass: 'bg-amber-400',
    badgeClass:
      'bg-amber-100 dark:bg-amber-400/20 border-amber-400/70 dark:border-amber-400/45 text-amber-800 dark:text-amber-300',
    slotClass:
      'bg-amber-50 dark:bg-amber-400/15 border-amber-400/80 border-b-amber-600/90 dark:border-b-amber-900 hover:bg-amber-100 dark:hover:bg-amber-400/25',
    glowRingClass: 'border-amber-400',
    accentHex: '#FACC15',
  },
  streak_boost: {
    id: 'streak_boost',
    stripClass: 'bg-orange-500',
    badgeClass:
      'bg-orange-100 dark:bg-orange-500/20 border-orange-300 dark:border-orange-400/45 text-orange-800 dark:text-orange-300',
    slotClass:
      'bg-orange-50 dark:bg-orange-500/15 border-orange-400/75 border-b-orange-600/90 dark:border-b-orange-900 hover:bg-orange-100 dark:hover:bg-orange-500/25',
    glowRingClass: 'border-orange-500 dark:border-orange-400',
    accentHex: '#F97316',
  },
};

const SHOP_ITEM_TO_POWERUP_ID: Record<string, PowerUpSvgId> = {
  // 1. Answer Assists
  assist_50_50_neon: 'fifty_fifty',
  assist_eliminate_one: 'fifty_fifty',
  assist_hint_reveal: 'smart_hint',
  assist_audience_poll: 'smart_hint',
  assist_typo_autofix: 'smart_hint',
  assist_instant_key: 'auto_solve',
  // 2. Time & Flow
  time_extra_30s: 'extra_time',
  time_freeze: 'freeze_time',
  time_slow_mo: 'freeze_time',
  flow_skip: 'skip_question',
  flow_reroll: 'second_chance',
  // 3. Score & Streak Boosters
  boost_double_coins: 'bonus_points',
  boost_double_points_1q: 'double_points',
  boost_final_score_10: 'triple_points',
  boost_streak_freeze: 'streak_shield',
  boost_overdrive_streak: 'streak_boost',
  boost_speed_rush: 'streak_boost',
  // 4. Defense & Recovery
  def_point_shield: 'streak_shield',
  def_anti_penalty: 'streak_shield',
  def_second_chance: 'second_chance',
  def_extra_heart: 'second_chance',
  // 5. Arcade Special
  special_minigame_bypass: 'skip_question',
  special_lucky_spin: 'auto_solve',
  special_mega_combo: 'triple_points',
};

/**
 * Memetakan ID Power-Up (12 Power-Up Spinning Wheel, nama, atau ID Shop Item)
 * ke salah satu dari 12 desain SVG unik.
 */
export function resolvePowerUpSvgId(
  idOrName: string,
  fallbackName = '',
): PowerUpSvgId {
  if (idOrName in POWERUP_VISUAL_THEMES) {
    return idOrName as PowerUpSvgId;
  }
  if (idOrName in SHOP_ITEM_TO_POWERUP_ID) {
    return SHOP_ITEM_TO_POWERUP_ID[idOrName];
  }

  const key = `${idOrName} ${fallbackName}`.toLowerCase();

  if (key.includes('fifty') || key.includes('50') || key.includes('pangkas') || key.includes('elimin')) {
    return 'fifty_fifty';
  }
  if (key.includes('second') || key.includes('chance') || key.includes('kesempatan') || key.includes('heart') || key.includes('reroll')) {
    return 'second_chance';
  }
  if (key.includes('freeze') || key.includes('beku') || key.includes('slow')) {
    return 'freeze_time';
  }
  if (key.includes('extra_time') || key.includes('+15') || key.includes('+30') || key.includes('ekstra waktu')) {
    return 'extra_time';
  }
  if (key.includes('triple') || key.includes('3x') || key.includes('mega') || key.includes('final_score')) {
    return 'triple_points';
  }
  if (key.includes('double') || key.includes('2x')) {
    return 'double_points';
  }
  if (key.includes('shield') || key.includes('perisai') || key.includes('anti_penalty') || key.includes('streak_freeze')) {
    return 'streak_shield';
  }
  if (key.includes('hint') || key.includes('petunjuk') || key.includes('poll') || key.includes('typo')) {
    return 'smart_hint';
  }
  if (key.includes('auto_solve') || key.includes('solve') || key.includes('instant_key') || key.includes('lucky_spin')) {
    return 'auto_solve';
  }
  if (key.includes('skip') || key.includes('lompat') || key.includes('bypass')) {
    return 'skip_question';
  }
  if (key.includes('bonus') || key.includes('250') || key.includes('coin') || key.includes('koin')) {
    return 'bonus_points';
  }
  if (key.includes('streak') || key.includes('overdrive') || key.includes('speed_rush')) {
    return 'streak_boost';
  }

  return 'double_points';
}

export function getPowerUpVisualTheme(
  idOrName: string,
  fallbackName = '',
): PowerUpVisualTheme {
  return POWERUP_VISUAL_THEMES[resolvePowerUpSvgId(idOrName, fallbackName)];
}

interface PowerUpSvgIconProps {
  id: string;
  name?: string;
  size?: number;
  className?: string;
}

/**
 * 12 Ikon SVG Kustom bergaya Bold-Outline Game Sticker / Tactile Vector
 * (selaras dengan HeroIllustrations & warna semantik MASTER.md, tajam di Dark & Light Mode).
 */
export default function PowerUpSvgIcon({
  id,
  name = '',
  size = 40,
  className = '',
}: PowerUpSvgIconProps) {
  const resolvedId = resolvePowerUpSvgId(id, name);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 overflow-visible select-none ${className}`}
    >
      {/* 1. 50:50 Pangkas — Gunting tajam memotong kartu warna pink-rose */}
      {resolvedId === 'fifty_fifty' && (
        <g>
          {/* Potongan Kartu Atas-Kanan */}
          <g transform="rotate(6 38 22)">
            <rect
              x="22"
              y="8"
              width="32"
              height="24"
              rx="6"
              fill="#FFF1F2"
              stroke="#0F172A"
              strokeWidth="2.6"
            />
            <rect
              x="26"
              y="13"
              width="24"
              height="5"
              rx="2.5"
              fill="#FB7185"
            />
            <text
              x="38"
              y="28"
              textAnchor="middle"
              fill="#BE123C"
              fontSize="11"
              fontWeight="900"
              fontFamily="var(--font-mono), monospace"
            >
              50:50
            </text>
          </g>

          {/* Potongan Kartu Bawah-Kanan (Terpotong jatuh) */}
          <g transform="rotate(-8 44 45)">
            <rect
              x="31"
              y="36"
              width="24"
              height="16"
              rx="5"
              fill="#FFE4E6"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeDasharray="4 2.5"
            />
            <line
              x1="36"
              y1="44"
              x2="50"
              y2="44"
              stroke="#F43F5E"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </g>

          {/* Bilah Gunting Metal Tajam */}
          <path
            d="M23 35 L52 21 C54 20 55 23 53 25 L28 40 Z"
            fill="#F1F5F9"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M25 32 L54 41 C56 42 55 45 52 45 L24 38 Z"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Gagang Gunting Pink-Rose */}
          <circle
            cx="15"
            cy="27"
            r="8.5"
            fill="#F43F5E"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <circle
            cx="15"
            cy="27"
            r="3.8"
            fill="#FFF1F2"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <circle
            cx="16"
            cy="46"
            r="8.5"
            fill="#FB7185"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <circle
            cx="16"
            cy="46"
            r="3.8"
            fill="#FFF1F2"
            stroke="#0F172A"
            strokeWidth="2"
          />
          {/* Poros Baut Gunting */}
          <circle
            cx="28.5"
            cy="35.5"
            r="3"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
          />
        </g>
      )}

      {/* 2. Second Chance — Panah putar balik + hati cadangan warna cyan-biru */}
      {resolvedId === 'second_chance' && (
        <g>
          {/* Lingkar Panah Putar Balik Cyan-Biru */}
          <path
            d="M16 26 A19 19 0 1 1 17 44"
            stroke="#0F172A"
            strokeWidth="10.5"
            strokeLinecap="round"
          />
          <path
            d="M16 26 A19 19 0 1 1 17 44"
            stroke="#06B6D4"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Kepala Panah Putar Balik */}
          <polygon
            points="7,26 22,30 16,13"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Hati Cadangan Bercahaya di Tengah */}
          <path
            d="M32 45 C32 45 19 36.8 19 28.5 C19 24.3 22.2 21.5 26 21.5 C28.6 21.5 30.8 23 32 25.1 C33.2 23 35.4 21.5 38 21.5 C41.8 21.5 45 24.3 45 28.5 C45 36.8 32 45 32 45 Z"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Kilau Hati */}
          <path
            d="M24 27.5 C24 25.8 25.5 24.7 27.2 25"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Bintang Kilau Kanan Atas */}
          <path
            d="M52 10 L53.8 14.2 L58 16 L53.8 17.8 L52 22 L50.2 17.8 L46 16 L50.2 14.2 Z"
            fill="#BAE6FD"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 3. Freeze Time — Kristal es & stopwatch beku warna biru es */}
      {resolvedId === 'freeze_time' && (
        <g>
          {/* Tombol Atas Stopwatch */}
          <rect
            x="25"
            y="6"
            width="14"
            height="6"
            rx="2.5"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="2.4"
          />
          <rect
            x="29"
            y="12"
            width="6"
            height="5"
            fill="#0284C7"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          {/* Tombol Samping Kanan */}
          <rect
            x="45"
            y="14"
            width="7"
            height="5"
            rx="2"
            transform="rotate(35 45 14)"
            fill="#7DD3FC"
            stroke="#0F172A"
            strokeWidth="2.2"
          />

          {/* Badan Stopwatch Biru Es */}
          <circle
            cx="32"
            cy="36"
            r="21"
            fill="#0EA5E9"
            stroke="#0F172A"
            strokeWidth="2.8"
          />
          <circle
            cx="32"
            cy="36"
            r="15.5"
            fill="#E0F2FE"
            stroke="#0F172A"
            strokeWidth="2.2"
          />

          {/* Jarum Jam Beku */}
          <line
            x1="32"
            y1="36"
            x2="32"
            y2="25"
            stroke="#0369A1"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line
            x1="32"
            y1="36"
            x2="40"
            y2="36"
            stroke="#0284C7"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="32" cy="36" r="2.8" fill="#0F172A" />

          {/* Es Tetesan Membeku di Sisi Kiri */}
          <path
            d="M11 33 C11 26 16 20 22 18 L24 24 L20 29 L18 39 L13 38 Z"
            fill="#BAE6FD"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Kristal Salju Besar Kanan Bawah */}
          <g transform="translate(47 47)">
            <circle
              cx="0"
              cy="0"
              r="11"
              fill="#38BDF8"
              stroke="#0F172A"
              strokeWidth="2.4"
            />
            <path
              d="M0 -7 V7 M-6.2 -3.5 L6.2 3.5 M6.2 -3.5 L-6.2 3.5"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="2.2" fill="#E0F2FE" />
          </g>
        </g>
      )}

      {/* 4. Extra Time +15s — Jam pasir + lencana +15 warna teal-emerald */}
      {resolvedId === 'extra_time' && (
        <g>
          {/* Bingkai Atas & Bawah Jam Pasir */}
          <rect
            x="12"
            y="8"
            width="30"
            height="6.5"
            rx="3"
            fill="#0D9488"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <rect
            x="12"
            y="49.5"
            width="30"
            height="6.5"
            rx="3"
            fill="#0D9488"
            stroke="#0F172A"
            strokeWidth="2.5"
          />

          {/* Tabung Kaca Jam Pasir */}
          <path
            d="M16 14.5 H38 V20 C38 25 32 29.5 30 32 C32 34.5 38 39 38 44 V49.5 H16 V44 C16 39 22 34.5 24 32 C22 29.5 16 25 16 20 Z"
            fill="#CCFBF1"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />

          {/* Pasir Emerald Atas & Bawah */}
          <path d="M19.5 21 H34.5 L27 29.5 Z" fill="#10B981" />
          <path d="M19 48 H35 L27 38.5 Z" fill="#14B8A6" />
          <line
            x1="27"
            y1="30"
            x2="27"
            y2="39"
            stroke="#059669"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Lencana +15 Teal-Emerald */}
          <rect
            x="30"
            y="26"
            width="29"
            height="20"
            rx="8"
            fill="#10B981"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <text
            x="44.5"
            y="40"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="12"
            fontWeight="900"
            fontFamily="var(--font-mono), monospace"
          >
            +15
          </text>
        </g>
      )}

      {/* 5. Double Points 2x — Lencana petir ganda 2X warna amber-emas */}
      {resolvedId === 'double_points' && (
        <g>
          {/* Petir Kiri Belakang */}
          <path
            d="M17 10 L7 31 H16 L12 48 L27 25 H18 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Petir Kanan Belakang */}
          <path
            d="M49 12 L39 33 H48 L44 50 L59 27 H50 Z"
            fill="#F59E0B"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />

          {/* Lencana Segi Enam Emas Utama */}
          <polygon
            points="32,8 52,18 52,44 32,56 12,44 12,18"
            fill="#F59E0B"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <polygon
            points="32,14 46,21.5 46,41 32,50 18,41 18,21.5"
            fill="#FEF08A"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Teks 2X Tegas */}
          <text
            x="32"
            y="38.5"
            textAnchor="middle"
            fill="#0F172A"
            fontSize="19"
            fontWeight="900"
            fontFamily="var(--font-heading), sans-serif"
          >
            2X
          </text>
        </g>
      )}

      {/* 6. Triple Points 3x — Mahkota & api menyala 3X warna oranye-coral */}
      {resolvedId === 'triple_points' && (
        <g>
          {/* Lidah Api Coral Menyala di Belakang */}
          <path
            d="M32 6 C39 14 52 21 52 36 C52 48 43 56 32 56 C21 56 12 48 12 36 C12 24 20 17 24 12 C24 18 28 19 29 14 C30 10 31 8 32 6 Z"
            fill="#F97316"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M32 18 C37 23 44 29 44 38 C44 45 38.8 50 32 50 C25.2 50 20 45 20 38 C20 30 27 24 32 18 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Mahkota Emas-Coral di Atas */}
          <path
            d="M17 30 L21 15 L32 23 L43 15 L47 30 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle cx="21" cy="14" r="2.6" fill="#FB7185" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="32" cy="21" r="2.6" fill="#F97316" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="43" cy="14" r="2.6" fill="#FB7185" stroke="#0F172A" strokeWidth="1.8" />

          {/* Pita Emblem 3X */}
          <rect
            x="16"
            y="30"
            width="32"
            height="19"
            rx="6"
            fill="#EA580C"
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <text
            x="32"
            y="44.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="15.5"
            fontWeight="900"
            fontFamily="var(--font-heading), sans-serif"
          >
            3X
          </text>
        </g>
      )}

      {/* 7. Streak Shield — Perisai baja dengan emblem bintang/api warna emerald-biru */}
      {resolvedId === 'streak_shield' && (
        <g>
          {/* Bingkai Baja Luar */}
          <path
            d="M32 7 L54 15 V32 C54 45 44.5 53.5 32 58 C19.5 53.5 10 45 10 32 V15 Z"
            fill="#E2E8F0"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Belahan Perisai Kiri Emerald */}
          <path
            d="M32 12 L15 18.5 V31.5 C15 41.5 22.5 48.5 32 52.5 V12 Z"
            fill="#10B981"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Belahan Perisai Kanan Biru */}
          <path
            d="M32 12 L49 18.5 V31.5 C49 41.5 41.5 48.5 32 52.5 V12 Z"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Emblem Bintang Api Tengah */}
          <path
            d="M32 19 L35.5 27 L44 28 L37.5 33.8 L39.4 42.5 L32 38 L24.6 42.5 L26.5 33.8 L20 28 L28.5 27 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 8. Smart Hint — Lampu bohlam & kaca pembesar menyala warna kuning-amber */}
      {resolvedId === 'smart_hint' && (
        <g>
          {/* Sinar Bohlam */}
          <line x1="27" y1="6" x2="27" y2="10" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="11" y1="12" x2="14.5" y2="15" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="43" y1="12" x2="39.5" y2="15" stroke="#F59E0B" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="7" y1="26" x2="11" y2="26" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />

          {/* Bohlam Menyala Kuning-Amber */}
          <path
            d="M27 12 C18.5 12 12 18.4 12 26.5 C12 31.8 14.8 36 19 38.8 V44 H35 V38.8 C39.2 36 42 31.8 42 26.5 C42 18.4 35.5 12 27 12 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.7"
            strokeLinejoin="round"
          />
          {/* Kilau Bohlam */}
          <path
            d="M19 24 C19 20 22 17.5 25.5 17.5"
            stroke="#FEF9C3"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Ulir Bawah Bohlam */}
          <rect
            x="19.5"
            y="44"
            width="15"
            height="6.5"
            rx="2.5"
            fill="#94A3B8"
            stroke="#0F172A"
            strokeWidth="2.4"
          />
          <path
            d="M22.5 50.5 H31.5 L29.5 55 H24.5 Z"
            fill="#64748B"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Kaca Pembesar Pintar di Kanan Bawah */}
          <line
            x1="47.5"
            y1="47.5"
            x2="56"
            y2="56"
            stroke="#0F172A"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <line
            x1="47.5"
            y1="47.5"
            x2="56"
            y2="56"
            stroke="#F59E0B"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle
            cx="40"
            cy="40"
            r="10.5"
            fill="#FEF9C3"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <circle
            cx="40"
            cy="40"
            r="7"
            fill="#FFFFFF"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          <path
            d="M37 39.5 L39.2 42 L43.5 37.2"
            stroke="#0F172A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 9. Auto Solve — Tongkat sihir & bintang target otomatis warna ungu-violet */}
      {resolvedId === 'auto_solve' && (
        <g>
          {/* Lingkar Target Otomatis di Kanan Atas */}
          <circle
            cx="39"
            cy="24"
            r="15"
            fill="#EDE9FE"
            stroke="#8B5CF6"
            strokeWidth="2.6"
            strokeDasharray="5 3.5"
          />
          <line x1="39" y1="6" x2="39" y2="12" stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="39" y1="36" x2="39" y2="42" stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="21" y1="24" x2="27" y2="24" stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="51" y1="24" x2="57" y2="24" stroke="#7C3AED" strokeWidth="2.6" strokeLinecap="round" />

          {/* Tongkat Sihir Diagonal */}
          <path
            d="M10 50 L32 28 L37 33 L15 55 C13.5 56.5 11.5 56.5 10 55 C8.5 53.5 8.5 51.5 10 50 Z"
            fill="#7C3AED"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M24 36 L29 41 L34 36 L29 31 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Bintang Sihir Besar di Ujung Target */}
          <path
            d="M39 11 L42.8 19.6 L52 21 L45 27.2 L47 36.2 L39 31.6 L31 36.2 L33 27.2 L26 21 L35.2 19.6 Z"
            fill="#A78BFA"
            stroke="#0F172A"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <circle
            cx="39"
            cy="24.2"
            r="4"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
          />

          {/* Percikan Sihir */}
          <circle cx="15" cy="21" r="2.8" fill="#A78BFA" stroke="#0F172A" strokeWidth="1.6" />
          <circle cx="48" cy="48" r="2.6" fill="#FACC15" stroke="#0F172A" strokeWidth="1.6" />
        </g>
      )}

      {/* 10. Tactical Skip — Fast-forward & panah lompat roket warna indigo-biru */}
      {resolvedId === 'skip_question' && (
        <g>
          {/* Garis Jejak Kecepatan */}
          <line x1="6" y1="22" x2="15" y2="22" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" />
          <line x1="4" y1="32" x2="12" y2="32" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" />
          <line x1="8" y1="42" x2="15" y2="42" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" />

          {/* Panah Fast-Forward Pertama (Indigo) */}
          <path
            d="M14 15 L33 32 L14 49 V15 Z"
            fill="#6366F1"
            stroke="#0F172A"
            strokeWidth="2.7"
            strokeLinejoin="round"
          />

          {/* Panah Roket Kedua (Biru Cerah dengan Ekor Api) */}
          <path
            d="M31 13 L56 32 L31 51 L37 32 Z"
            fill="#3B82F6"
            stroke="#0F172A"
            strokeWidth="2.7"
            strokeLinejoin="round"
          />
          {/* Jendela Roket di Panah Depan */}
          <circle
            cx="42"
            cy="32"
            r="4.2"
            fill="#E0F2FE"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          {/* Garis Vertikal Lompat Cepat */}
          <rect
            x="54"
            y="14"
            width="5.5"
            height="36"
            rx="2.5"
            fill="#C7D2FE"
            stroke="#0F172A"
            strokeWidth="2.4"
          />
        </g>
      )}

      {/* 11. Bonus +250 Poin — Tumpukan koin emas & gem warna emas-kuning */}
      {resolvedId === 'bonus_points' && (
        <g>
          {/* Permata Berlian di Kanan Atas */}
          <polygon
            points="39,9 53,9 59,21 46,38 33,21"
            fill="#38BDF8"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <polygon
            points="39,9 53,9 49,21 43,21"
            fill="#BAE6FD"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <line x1="33" y1="21" x2="59" y2="21" stroke="#0F172A" strokeWidth="2" />
          <line x1="43" y1="21" x2="46" y2="38" stroke="#0F172A" strokeWidth="1.8" />
          <line x1="49" y1="21" x2="46" y2="38" stroke="#0F172A" strokeWidth="1.8" />

          {/* Tumpukan Koin Emas Kiri-Bawah (3 Lapis) */}
          <ellipse cx="26" cy="49" rx="17" ry="6.5" fill="#D97706" stroke="#0F172A" strokeWidth="2.6" />
          <ellipse cx="26" cy="41.5" rx="17" ry="6.5" fill="#F59E0B" stroke="#0F172A" strokeWidth="2.6" />
          <ellipse cx="26" cy="34" rx="17" ry="6.5" fill="#FACC15" stroke="#0F172A" strokeWidth="2.6" />
          <ellipse cx="26" cy="34" rx="10.5" ry="3.5" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />

          {/* Koin Depan Berdiri dengan Bintang */}
          <circle
            cx="45"
            cy="44"
            r="11.5"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <circle
            cx="45"
            cy="44"
            r="7.2"
            fill="#F59E0B"
            stroke="#0F172A"
            strokeWidth="1.8"
          />
          <path
            d="M45 39 L46.5 42.3 L50 42.8 L47.4 45.2 L48 48.7 L45 47 L42 48.7 L42.6 45.2 L40 42.8 L43.5 42.3 Z"
            fill="#FFFBEB"
          />

          {/* Bintang Kilau Kiri Atas */}
          <path
            d="M14 11 L15.8 15.2 L20 17 L15.8 18.8 L14 23 L12.2 18.8 L8 17 L12.2 15.2 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 12. Streak & Time + — Gabungan nyala api streak + ikon jam warna coral-amber */}
      {resolvedId === 'streak_boost' && (
        <g>
          {/* Nyala Api Streak Besar di Belakang */}
          <path
            d="M28 6 C35 14 45 21 45 34 C45 46 37 54 27 54 C16 54 9 46 9 35 C9 25 16 18 20 12 C21 17 24 18 25 13 C26 9 27 7 28 6 Z"
            fill="#F97316"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M26 20 C31 25 36 30 36 37 C36 43 32 48 26 48 C20 48 16 43 16 37 C16 31 21 25 26 20 Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Ikon Jam Amber di Kanan Bawah */}
          <circle
            cx="42"
            cy="42"
            r="14"
            fill="#F59E0B"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <circle
            cx="42"
            cy="42"
            r="10"
            fill="#FFFBEB"
            stroke="#0F172A"
            strokeWidth="2"
          />
          <line x1="42" y1="42" x2="42" y2="35.5" stroke="#EA580C" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="42" y1="42" x2="47.5" y2="44" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="42" cy="42" r="2" fill="#0F172A" />

          {/* Badge Plus (+) Kanan Atas */}
          <circle
            cx="50"
            cy="16"
            r="9"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.4"
          />
          <path
            d="M50 11.5 V20.5 M45.5 16 H54.5"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
