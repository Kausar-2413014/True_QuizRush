'use client';

import React from 'react';
import { BadgeArtwork, BadgeItem } from '@/app/types/api';

interface BadgeMedallionProps {
  artwork: BadgeArtwork;
  theme: BadgeItem['theme'];
  unlocked: boolean;
  size?: 'md' | 'lg';
}

interface HexThemePalette {
  fill: string;
  stroke: string;
  innerRim: string;
  accentSparkle: string;
  primaryLight: string;
  primaryDark: string;
  detailColor: string;
}

const HEX_THEMES: Record<BadgeItem['theme'], HexThemePalette> = {
  cyan: {
    fill: '#2B8FD4',
    stroke: '#164E78',
    innerRim: '#60B5EE',
    accentSparkle: '#BAE6FD',
    primaryLight: '#FFFFFF',
    primaryDark: '#BAE6FD',
    detailColor: '#0F3B5E',
  },
  gold: {
    fill: '#E5BE2D',
    stroke: '#8F7110',
    innerRim: '#F5DA69',
    accentSparkle: '#FEF9C3',
    primaryLight: '#FFFFFF',
    primaryDark: '#FDE68A',
    detailColor: '#92600A',
  },
  emerald: {
    fill: '#41B8A6',
    stroke: '#1D6B61',
    innerRim: '#7AD4C6',
    accentSparkle: '#CCFBF1',
    primaryLight: '#FFFFFF',
    primaryDark: '#A7F3D0',
    detailColor: '#134E4A',
  },
  rose: {
    fill: '#D9534F',
    stroke: '#842826',
    innerRim: '#ED827F',
    accentSparkle: '#FECDD3',
    primaryLight: '#FDE047',
    primaryDark: '#EAB308',
    detailColor: '#7F1D1D',
  },
  purple: {
    fill: '#7E57C2',
    stroke: '#442B78',
    innerRim: '#A78BFA',
    accentSparkle: '#E9D5FF',
    primaryLight: '#FFFFFF',
    primaryDark: '#DDD6FE',
    detailColor: '#3B1E6E',
  },
  amber: {
    fill: '#EF8C22',
    stroke: '#8E4909',
    innerRim: '#F6AF62',
    accentSparkle: '#FED7AA',
    primaryLight: '#FFFFFF',
    primaryDark: '#FDE68A',
    detailColor: '#7C2D12',
  },
  indigo: {
    fill: '#4F6CE1',
    stroke: '#27398C',
    innerRim: '#8399F2',
    accentSparkle: '#C7D2FE',
    primaryLight: '#FFFFFF',
    primaryDark: '#C7D2FE',
    detailColor: '#1E296B',
  },
};

const LOCKED_THEME: HexThemePalette = {
  fill: '#7B8A9C',
  stroke: '#475569',
  innerRim: '#94A3B8',
  accentSparkle: '#CBD5E1',
  primaryLight: '#E2E8F0',
  primaryDark: '#CBD5E1',
  detailColor: '#334155',
};

// Rounded hexagon SVG path inside viewBox="0 0 100 112"
const HEX_OUTER_PATH =
  'M 45.5 5.2 Q 50 2.6 54.5 5.2 L 89.5 25.4 Q 94 28 94 33.2 L 94 74.8 Q 94 80 89.5 82.6 L 54.5 102.8 Q 50 105.4 45.5 102.8 L 10.5 82.6 Q 6 80 6 74.8 L 6 33.2 Q 6 28 10.5 25.4 Z';

const HEX_INNER_PATH =
  'M 46.5 10.5 Q 50 8.5 53.5 10.5 L 85 28.7 Q 88.5 30.7 88.5 34.7 L 88.5 73.3 Q 88.5 77.3 85 79.3 L 53.5 97.5 Q 50 99.5 46.5 97.5 L 15 79.3 Q 11.5 77.3 11.5 73.3 L 11.5 34.7 Q 11.5 30.7 15 28.7 Z';

function renderFlatArtwork(
  artwork: BadgeArtwork,
  p: HexThemePalette,
  muted: boolean
) {
  const opacity = muted ? 0.22 : 1;

  switch (artwork) {
    case 'trophy':
      return (
        <g opacity={opacity}>
          {/* Handles */}
          <path
            d="M32 39 H25 C22.5 39 21 41 21 43.5 C21 49.5 25.5 54 32 54"
            stroke={p.primaryDark}
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M68 39 H75 C77.5 39 79 41 79 43.5 C79 49.5 74.5 54 68 54"
            stroke={p.primaryDark}
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Left cup (bright) */}
          <path
            d="M31 32 H50 V62 C41 62 32 54 31 40 Z"
            fill={p.primaryLight}
          />
          {/* Right cup (shaded) */}
          <path
            d="M50 32 H69 V40 C68 54 59 62 50 62 Z"
            fill={p.primaryDark}
          />
          {/* Top rim */}
          <rect x="29" y="29" width="21" height="4.5" rx="2" fill={p.primaryLight} />
          <rect x="50" y="29" width="21" height="4.5" rx="2" fill={p.primaryDark} />
          {/* Stem & base */}
          <rect x="46.5" y="61" width="7" height="10" fill={p.primaryDark} />
          <rect x="36" y="70" width="14" height="6" rx="2" fill={p.primaryLight} />
          <rect x="50" y="70" width="14" height="6" rx="2" fill={p.primaryDark} />
        </g>
      );

    case 'star':
      return (
        <g opacity={opacity}>
          {/* Left half */}
          <path
            d="M50 26 L42.5 41.5 L25.5 44 L37.8 56 L34.8 73 L50 65 Z"
            fill={p.primaryLight}
            stroke={p.primaryLight}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Right half */}
          <path
            d="M50 26 L57.5 41.5 L74.5 44 L62.2 56 L65.2 73 L50 65 Z"
            fill={p.primaryDark}
            stroke={p.primaryDark}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      );

    case 'sprout':
      return (
        <g opacity={opacity}>
          {/* Stem */}
          <path
            d="M50 56 V76 M50 67 H57"
            stroke={p.primaryDark}
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          {/* Leaf Left */}
          <path
            d="M50 26 C36 31 32 45 36 55 C39 62 45 64 50 64 Z"
            fill={p.primaryLight}
          />
          {/* Leaf Right */}
          <path
            d="M50 26 C64 31 68 45 64 55 C61 62 55 64 50 64 Z"
            fill={p.primaryDark}
          />
          <path
            d="M50 48 L57 42"
            stroke={p.detailColor}
            strokeOpacity="0.45"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      );

    case 'medal':
      return (
        <g opacity={opacity}>
          {/* Ribbon */}
          <path d="M34 27 H49 L50 42 H37 Z" fill={p.detailColor} />
          <path d="M51 27 H66 L63 42 H50 Z" fill={p.detailColor} fillOpacity="0.82" />
          {/* Coin body two-tone */}
          <path d="M50 39 A18 18 0 0 0 50 75 Z" fill={p.primaryLight} />
          <path d="M50 39 A18 18 0 0 1 50 75 Z" fill={p.primaryDark} />
          {/* Star inside medal */}
          <polygon
            points="50,47 52.8,53 59.5,53.8 54.6,58.3 55.8,65 50,61.8 44.2,65 45.4,58.3 40.5,53.8 47.2,53"
            fill={p.detailColor}
          />
        </g>
      );

    case 'owl':
      return (
        <g opacity={opacity}>
          {/* Left body */}
          <path
            d="M50 29 C38 29 31 37 31 50 C31 63 39 73 50 73 Z"
            fill={p.primaryLight}
          />
          {/* Right body */}
          <path
            d="M50 29 C62 29 69 37 69 50 C69 63 61 73 50 73 Z"
            fill={p.primaryDark}
          />
          {/* Ears */}
          <polygon points="35,34 32,25 42,30" fill={p.primaryLight} />
          <polygon points="65,34 68,25 58,30" fill={p.primaryDark} />
          {/* Eyes */}
          <circle cx="42" cy="46" r="6" fill={p.detailColor} />
          <circle cx="58" cy="46" r="6" fill={p.detailColor} />
          <circle cx="43.5" cy="44.5" r="2" fill="#FFFFFF" />
          <circle cx="59.5" cy="44.5" r="2" fill="#FFFFFF" />
          {/* Beak */}
          <polygon points="46.5,52 53.5,52 50,59" fill="#FBBF24" />
          {/* Feet */}
          <rect x="41" y="72" width="5" height="4" rx="1.5" fill="#FBBF24" />
          <rect x="54" y="72" width="5" height="4" rx="1.5" fill="#F59E0B" />
        </g>
      );

    case 'hourglass':
      return (
        <g opacity={opacity}>
          {/* Top & Bottom bars */}
          <rect x="31" y="29" width="38" height="5" rx="2.5" fill={p.detailColor} />
          <rect x="31" y="73" width="38" height="5" rx="2.5" fill={p.detailColor} />
          {/* Glass Left */}
          <path
            d="M36 34 H50 V53.5 L36 39 Z M50 53.5 V73 H36 V68 Z"
            fill={p.primaryLight}
          />
          {/* Glass Right */}
          <path
            d="M50 34 H64 V39 L50 53.5 Z M50 53.5 L64 68 V73 H50 Z"
            fill={p.primaryDark}
          />
          {/* Sand */}
          <polygon points="41,70 59,70 50,61" fill="#FDE047" />
        </g>
      );

    case 'lantern':
      return (
        <g opacity={opacity}>
          {/* Rays */}
          <path
            d="M27 42 H22 M78 42 H73 M31 29 L27 25 M73 25 L69 29"
            stroke={p.accentSparkle}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          {/* Outer Flame / Bulb Left & Right */}
          <path
            d="M50 25 C40 35 34 45 34 55 C34 65 41 73 50 73 Z"
            fill={p.primaryLight}
          />
          <path
            d="M50 25 C60 35 66 45 66 55 C66 65 59 73 50 73 Z"
            fill={p.primaryDark}
          />
          {/* Inner Flame */}
          <path
            d="M50 44 C45 50 43 55 43 60 C43 65 46 69 50 69 C54 69 57 65 57 60 C57 55 55 50 50 44 Z"
            fill="#FDE047"
          />
        </g>
      );

    case 'telescope':
      return (
        <g opacity={opacity}>
          {/* Shuttle / Rocket-style explorer */}
          <path
            d="M50 24 C43 32 41 44 41 58 L30 67 V73 L43 69 H50 Z"
            fill={p.primaryLight}
          />
          <path
            d="M50 24 C57 32 59 44 59 58 L70 67 V73 L57 69 H50 Z"
            fill={p.primaryDark}
          />
          {/* Cockpit visor & thruster */}
          <path d="M46 37 Q50 35 54 37 L53 40 H47 Z" fill={p.detailColor} />
          <rect x="44" y="69" width="12" height="6" rx="2" fill={p.detailColor} />
        </g>
      );

    case 'key':
      return (
        <g transform="rotate(-35 50 53)" opacity={opacity}>
          <circle cx="38" cy="53" r="11" fill={p.primaryLight} />
          <circle cx="38" cy="53" r="4.5" fill={p.fill} />
          <rect x="47" y="49" width="27" height="8" rx="3" fill={p.primaryDark} />
          <rect x="61" y="56" width="5" height="7" rx="1.5" fill={p.primaryLight} />
          <rect x="68" y="56" width="5" height="5" rx="1.5" fill={p.primaryDark} />
        </g>
      );

    case 'chest':
      return (
        <g opacity={opacity}>
          {/* Open Lid */}
          <path
            d="M32 39 C32 32 40 29 50 29 C60 29 68 32 68 39 Z"
            fill={p.primaryDark}
          />
          {/* Box Left & Right */}
          <rect x="30" y="43" width="20" height="29" rx="3" fill={p.primaryLight} />
          <rect x="50" y="43" width="20" height="29" rx="3" fill={p.primaryDark} />
          {/* Band & Lock */}
          <rect x="30" y="43" width="40" height="5" fill={p.detailColor} />
          <rect x="46" y="45" width="8" height="10" rx="2" fill="#FDE047" />
        </g>
      );

    case 'moon_owl':
      return (
        <g opacity={opacity}>
          {/* Crescent Moon */}
          <path
            d="M54 31 C40 31 30 41 30 54 C30 67 40 76 54 76 C60 76 66 74 70 69 C62 70 54 64 52 54 C50 44 55 36 63 32 C60 31.3 57 31 54 31 Z"
            fill={p.primaryLight}
          />
          {/* Stars */}
          <polygon
            points="66,35 68,40 73,41 69,44 70,49 66,46 62,49 63,44 59,41 64,40"
            fill="#FDE047"
          />
          <circle cx="71" cy="57" r="2.5" fill={p.primaryDark} />
        </g>
      );

    case 'books':
      return (
        <g opacity={opacity}>
          {/* Cover Left & Spine */}
          <rect x="33" y="30" width="9" height="44" rx="2.5" fill={p.detailColor} />
          <rect x="41" y="30" width="26" height="44" rx="4" fill={p.primaryLight} />
          {/* Bookmark ribbon */}
          <polygon points="55,30 62,30 62,48 58.5,44 55,48" fill="#FDE047" />
          {/* Page edge bottom */}
          <rect x="42" y="64" width="23" height="7" rx="2" fill={p.primaryDark} />
        </g>
      );

    case 'compass':
      return (
        <g opacity={opacity}>
          <path d="M50 29 A23 23 0 0 0 50 75 Z" fill={p.primaryLight} />
          <path d="M50 29 A23 23 0 0 1 50 75 Z" fill={p.primaryDark} />
          <circle cx="50" cy="52" r="16" fill={p.detailColor} fillOpacity="0.16" />
          {/* Needle */}
          <polygon points="59,43 53,55 47,49" fill="#EF4444" />
          <polygon points="41,61 47,49 53,55" fill={p.detailColor} />
          <circle cx="50" cy="52" r="3" fill="#FFFFFF" />
        </g>
      );

    case 'lightning':
      return (
        <g opacity={opacity}>
          <polygon
            points="54,27 34,55 48,55 44,77 66,48 52,48"
            fill={p.primaryLight}
            stroke={p.primaryLight}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <polygon
            points="54,27 52,48 66,48 44,77 48,55"
            fill="#FDE047"
          />
        </g>
      );

    case 'shield':
      return (
        <g opacity={opacity}>
          <path
            d="M50 28 L31 36 V52 C31 64 39 72 50 76 Z"
            fill={p.primaryLight}
          />
          <path
            d="M50 28 L69 36 V52 C69 64 61 72 50 76 Z"
            fill={p.primaryDark}
          />
          <path
            d="M41 53 L47.5 59.5 L60 46.5"
            stroke={p.detailColor}
            strokeWidth="4.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </g>
      );

    case 'crown':
      return (
        <g opacity={opacity}>
          <path
            d="M27 62 L24 38 L39 48 L50 32 V66 H29 Z"
            fill={p.primaryLight}
            stroke={p.primaryLight}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M73 62 L76 38 L61 48 L50 32 V66 H71 Z"
            fill={p.primaryDark}
            stroke={p.primaryDark}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="29" y="65" width="42" height="7" rx="2.5" fill="#FDE047" />
          <circle cx="50" cy="31" r="3" fill="#FDE047" />
          <circle cx="24" cy="37" r="2.6" fill="#FDE047" />
          <circle cx="76" cy="37" r="2.6" fill="#FDE047" />
        </g>
      );
  }
}

export default function BadgeMedallion({
  artwork,
  theme,
  unlocked,
  size = 'md',
}: BadgeMedallionProps) {
  const palette = unlocked ? HEX_THEMES[theme] : LOCKED_THEME;
  const dimension =
    size === 'lg'
      ? 'w-26 h-28'
      : 'w-[70px] h-[78px] sm:w-[78px] sm:h-[86px]';

  return (
    <div
      className={`relative inline-flex items-center justify-center transition-transform duration-200 ${dimension} ${
        unlocked ? 'group-hover:scale-105 group-hover:-translate-y-0.5' : 'opacity-80'
      }`}
    >
      <svg
        viewBox="0 0 100 110"
        className="w-full h-full drop-shadow-[0_6px_10px_rgba(10,27,46,0.22)] overflow-visible"
        aria-hidden="true"
      >
        {/* Outer Darker Hexagon Rim & Solid Flat Hexagon Fill */}
        <path
          d={HEX_OUTER_PATH}
          fill={palette.fill}
          stroke={palette.stroke}
          strokeWidth="5.5"
          strokeLinejoin="round"
        />

        {/* Inner Crisp Soft Highlight Rim */}
        <path
          d={HEX_INNER_PATH}
          fill="none"
          stroke={palette.innerRim}
          strokeWidth="1.8"
          strokeOpacity="0.6"
        />

        {/* Floating Tiny Plus & Diamond Sparkles Inside Hexagon */}
        {unlocked && (
          <g fill={palette.accentSparkle} opacity="0.68">
            <path d="M25 27 H29 M27 25 V29" stroke={palette.accentSparkle} strokeWidth="1.6" strokeLinecap="round" />
            <path d="M74 30 H78 M76 28 V32" stroke={palette.accentSparkle} strokeWidth="1.6" strokeLinecap="round" />
            <polygon points="22,60 24.5,62.5 22,65 19.5,62.5" />
            <polygon points="78,66 80.5,68.5 78,71 75.5,68.5" />
            <circle cx="31" cy="79" r="1.6" />
            <circle cx="71" cy="80" r="1.6" />
          </g>
        )}

        {/* Central Flat Two-Tone Illustration */}
        {renderFlatArtwork(artwork, palette, !unlocked)}

        {/* Crisp Centered Lock Badge when Locked */}
        {!unlocked && (
          <g>
            <circle
              cx="50"
              cy="55"
              r="14"
              fill="#334155"
              stroke="#E2E8F0"
              strokeWidth="2.2"
            />
            <path
              d="M45 53 V49.5 C45 46.8 47.2 44.5 50 44.5 C52.8 44.5 55 46.8 55 49.5 V53"
              fill="none"
              stroke="#F8FAFC"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <rect x="43" y="53" width="14" height="10" rx="2.5" fill="#F8FAFC" />
            <circle cx="50" cy="58" r="1.6" fill="#334155" />
          </g>
        )}
      </svg>
    </div>
  );
}
