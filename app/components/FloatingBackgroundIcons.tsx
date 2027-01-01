'use client';

import React from 'react';
import {
  IconAtom,
  IconBinary,
  IconBolt,
  IconBook,
  IconBrain,
  IconBulb,
  IconCalculator,
  IconCompass,
  IconDeviceGamepad2,
  IconFlask,
  IconPalette,
  IconPuzzle,
  IconRuler2,
  IconSchool,
  IconSparkles,
  IconTrophy,
  type IconProps,
} from '@tabler/icons-react';

interface FloatingIconConfig {
  id: string;
  Icon: React.ComponentType<IconProps>;
  top: string;
  left?: string;
  right?: string;
  size: number;
  stroke: number;
  rotate: number;
  opacityClass: string;
  floatClass: 'qr-bg-float-up' | 'qr-bg-float-down' | 'qr-bg-float-drift';
  durationSec: number;
  delaySec: number;
  hideOnMobile?: boolean;
}

const FLOATING_ICONS: readonly FloatingIconConfig[] = [
  // Tepi Kiri (Atas → Bawah)
  {
    id: 'book-tl',
    Icon: IconBook,
    top: '8%',
    left: '2.5%',
    size: 36,
    stroke: 1.35,
    rotate: -14,
    opacityClass: 'opacity-[0.06]',
    floatClass: 'qr-bg-float-up',
    durationSec: 17,
    delaySec: 0,
  },
  {
    id: 'calc-ml1',
    Icon: IconCalculator,
    top: '27%',
    left: '1.8%',
    size: 32,
    stroke: 1.35,
    rotate: 11,
    opacityClass: 'opacity-[0.05]',
    floatClass: 'qr-bg-float-down',
    durationSec: 19,
    delaySec: -4,
  },
  {
    id: 'atom-ml2',
    Icon: IconAtom,
    top: '48%',
    left: '3.2%',
    size: 42,
    stroke: 1.25,
    rotate: -8,
    opacityClass: 'opacity-[0.07]',
    floatClass: 'qr-bg-float-drift',
    durationSec: 21,
    delaySec: -9,
  },
  {
    id: 'flask-bl1',
    Icon: IconFlask,
    top: '68%',
    left: '2.2%',
    size: 34,
    stroke: 1.35,
    rotate: 15,
    opacityClass: 'opacity-[0.05]',
    floatClass: 'qr-bg-float-up',
    durationSec: 16,
    delaySec: -6,
  },
  {
    id: 'puzzle-bl2',
    Icon: IconPuzzle,
    top: '86%',
    left: '12%',
    size: 30,
    stroke: 1.35,
    rotate: -18,
    opacityClass: 'opacity-[0.06]',
    floatClass: 'qr-bg-float-down',
    durationSec: 18,
    delaySec: -2,
    hideOnMobile: true,
  },

  // Tepi Kanan (Atas → Bawah)
  {
    id: 'bulb-tr',
    Icon: IconBulb,
    top: '9%',
    right: '3%',
    size: 38,
    stroke: 1.35,
    rotate: 12,
    opacityClass: 'opacity-[0.07]',
    floatClass: 'qr-bg-float-down',
    durationSec: 18,
    delaySec: -3,
  },
  {
    id: 'gamepad-mr1',
    Icon: IconDeviceGamepad2,
    top: '29%',
    right: '2.2%',
    size: 40,
    stroke: 1.25,
    rotate: -12,
    opacityClass: 'opacity-[0.06]',
    floatClass: 'qr-bg-float-up',
    durationSec: 20,
    delaySec: -7,
  },
  {
    id: 'trophy-mr2',
    Icon: IconTrophy,
    top: '51%',
    right: '2.8%',
    size: 34,
    stroke: 1.35,
    rotate: 9,
    opacityClass: 'opacity-[0.06]',
    floatClass: 'qr-bg-float-drift',
    durationSec: 15,
    delaySec: -5,
  },
  {
    id: 'brain-br1',
    Icon: IconBrain,
    top: '72%',
    right: '2.4%',
    size: 38,
    stroke: 1.25,
    rotate: -10,
    opacityClass: 'opacity-[0.07]',
    floatClass: 'qr-bg-float-up',
    durationSec: 22,
    delaySec: -11,
  },
  {
    id: 'bolt-br2',
    Icon: IconBolt,
    top: '88%',
    right: '11%',
    size: 30,
    stroke: 1.5,
    rotate: 16,
    opacityClass: 'opacity-[0.05]',
    floatClass: 'qr-bg-float-down',
    durationSec: 14,
    delaySec: -1,
    hideOnMobile: true,
  },

  // Area Atas & Bawah Tengah (Ruang Kosong Halus)
  {
    id: 'school-tc1',
    Icon: IconSchool,
    top: '6%',
    left: '26%',
    size: 32,
    stroke: 1.35,
    rotate: -9,
    opacityClass: 'opacity-[0.04]',
    floatClass: 'qr-bg-float-drift',
    durationSec: 19,
    delaySec: -8,
    hideOnMobile: true,
  },
  {
    id: 'binary-tc2',
    Icon: IconBinary,
    top: '7%',
    right: '28%',
    size: 30,
    stroke: 1.35,
    rotate: 7,
    opacityClass: 'opacity-[0.05]',
    floatClass: 'qr-bg-float-up',
    durationSec: 16,
    delaySec: -3,
    hideOnMobile: true,
  },
  {
    id: 'compass-mc1',
    Icon: IconCompass,
    top: '38%',
    left: '64%',
    size: 44,
    stroke: 1.25,
    rotate: 14,
    opacityClass: 'opacity-[0.04]',
    floatClass: 'qr-bg-float-down',
    durationSec: 22,
    delaySec: -10,
    hideOnMobile: true,
  },
  {
    id: 'ruler-bc1',
    Icon: IconRuler2,
    top: '89%',
    left: '34%',
    size: 32,
    stroke: 1.35,
    rotate: -22,
    opacityClass: 'opacity-[0.06]',
    floatClass: 'qr-bg-float-up',
    durationSec: 17,
    delaySec: -5,
  },
  {
    id: 'palette-bc2',
    Icon: IconPalette,
    top: '88%',
    right: '34%',
    size: 34,
    stroke: 1.35,
    rotate: 13,
    opacityClass: 'opacity-[0.05]',
    floatClass: 'qr-bg-float-drift',
    durationSec: 20,
    delaySec: -12,
  },
  {
    id: 'sparkles-mid',
    Icon: IconSparkles,
    top: '18%',
    left: '50%',
    size: 28,
    stroke: 1.35,
    rotate: -6,
    opacityClass: 'opacity-[0.05]',
    floatClass: 'qr-bg-float-up',
    durationSec: 15,
    delaySec: -6,
    hideOnMobile: true,
  },
];

export default function FloatingBackgroundIcons(): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0"
    >
      {FLOATING_ICONS.map(
        ({
          id,
          Icon,
          top,
          left,
          right,
          size,
          stroke,
          rotate,
          floatClass,
          durationSec,
          delaySec,
          hideOnMobile,
        }) => (
          <div
            key={id}
            className={`absolute text-slate-600/[0.11] dark:text-white/[0.08] ${floatClass} ${
              hideOnMobile ? 'hidden md:block' : ''
            }`}
            style={{
              top,
              left,
              right,
              animationDuration: `${durationSec}s`,
              animationDelay: `${delaySec}s`,
              willChange: 'transform',
            }}
          >
            <div style={{ transform: `rotate(${rotate}deg)` }}>
              <Icon size={size} stroke={stroke} />
            </div>
          </div>
        ),
      )}
    </div>
  );
}
