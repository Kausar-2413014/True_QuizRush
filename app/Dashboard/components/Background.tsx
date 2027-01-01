'use client';

import React from 'react';
import { useTheme } from '@/app/components/ThemeContext';
import AppIcon, { AppIconName } from '@/app/components/AppIcon';

interface FloatingIconConfig {
  posClass: string;
  icon: AppIconName;
  sizeClass: string;
  darkColor: string;
  lightColor: string;
}

// Lapisan 3: Tabler (outline tipis 1.35px) khusus untuk FloatingBackgroundIcons
const FLOATING_ICONS: FloatingIconConfig[] = [
  { posClass: 'top-6 left-8 animate-float-1', icon: 'tabler:world', sizeClass: 'w-6 h-6', darkColor: 'text-sky-300', lightColor: 'text-sky-600' },
  { posClass: 'top-20 left-1/4 animate-float-3', icon: 'tabler:sparkles', sizeClass: 'w-5 h-5', darkColor: 'text-blue-300', lightColor: 'text-blue-600' },
  { posClass: 'top-32 left-10 animate-float-2', icon: 'tabler:calculator', sizeClass: 'w-7 h-7', darkColor: 'text-sky-400', lightColor: 'text-blue-600' },
  { posClass: 'top-1/4 left-6 animate-float-4', icon: 'tabler:puzzle', sizeClass: 'w-6 h-6', darkColor: 'text-blue-400', lightColor: 'text-sky-600' },
  { posClass: 'top-16 left-1/3 animate-float-1', icon: 'tabler:math', sizeClass: 'w-5 h-5', darkColor: 'text-sky-300', lightColor: 'text-blue-700' },
  { posClass: 'top-8 right-12 animate-float-2', icon: 'tabler:rocket', sizeClass: 'w-7 h-7', darkColor: 'text-sky-400', lightColor: 'text-sky-600' },
  { posClass: 'top-20 right-1/4 animate-float-1', icon: 'tabler:school', sizeClass: 'w-8 h-8', darkColor: 'text-blue-300', lightColor: 'text-blue-600' },
  { posClass: 'top-36 right-16 animate-float-3', icon: 'tabler:pencil', sizeClass: 'w-6 h-6 -rotate-45', darkColor: 'text-sky-300', lightColor: 'text-blue-500' },
  { posClass: 'top-1/4 right-8 animate-float-4', icon: 'tabler:star', sizeClass: 'w-5 h-5', darkColor: 'text-sky-300', lightColor: 'text-sky-600' },
  { posClass: 'top-14 right-1/3 animate-float-2', icon: 'tabler:binary', sizeClass: 'w-6 h-6', darkColor: 'text-blue-400', lightColor: 'text-blue-600' },
  { posClass: 'top-1/2 left-6 -translate-y-1/2 animate-float-2', icon: 'tabler:book', sizeClass: 'w-7 h-7', darkColor: 'text-sky-400', lightColor: 'text-sky-600' },
  { posClass: 'top-1/2 left-1/5 animate-float-1', icon: 'tabler:compass', sizeClass: 'w-6 h-6', darkColor: 'text-blue-300', lightColor: 'text-blue-600' },
  { posClass: 'top-1/3 left-12 animate-float-3', icon: 'tabler:palette', sizeClass: 'w-6 h-6', darkColor: 'text-sky-300', lightColor: 'text-blue-500' },
  { posClass: 'top-1/2 right-6 -translate-y-1/2 animate-float-3', icon: 'tabler:flask', sizeClass: 'w-7 h-7', darkColor: 'text-sky-400', lightColor: 'text-sky-600' },
  { posClass: 'top-1/2 right-1/5 animate-float-4', icon: 'tabler:brain', sizeClass: 'w-7 h-7', darkColor: 'text-blue-300', lightColor: 'text-blue-600' },
  { posClass: 'top-1/3 right-10 animate-float-2', icon: 'tabler:flame', sizeClass: 'w-6 h-6', darkColor: 'text-sky-400', lightColor: 'text-sky-600' },
  { posClass: 'bottom-1/3 left-12 animate-float-3', icon: 'tabler:help', sizeClass: 'w-6 h-6', darkColor: 'text-blue-300', lightColor: 'text-blue-600' },
  { posClass: 'bottom-24 left-6 animate-spin-slow', icon: 'tabler:atom', sizeClass: 'w-9 h-9', darkColor: 'text-sky-400', lightColor: 'text-sky-600' },
  { posClass: 'bottom-12 left-1/4 animate-float-1', icon: 'tabler:microscope', sizeClass: 'w-7 h-7', darkColor: 'text-blue-400', lightColor: 'text-blue-600' },
  { posClass: 'bottom-6 left-10 animate-float-2', icon: 'tabler:bookmark', sizeClass: 'w-5 h-5', darkColor: 'text-sky-300', lightColor: 'text-blue-500' },
  { posClass: 'bottom-1/4 left-1/3 animate-float-4', icon: 'tabler:target', sizeClass: 'w-6 h-6', darkColor: 'text-sky-400', lightColor: 'text-sky-600' },
  { posClass: 'bottom-1/3 right-14 animate-float-1', icon: 'tabler:trophy', sizeClass: 'w-7 h-7', darkColor: 'text-sky-300', lightColor: 'text-blue-600' },
  { posClass: 'bottom-24 right-6 animate-float-3', icon: 'tabler:ruler', sizeClass: 'w-7 h-7 -rotate-45', darkColor: 'text-blue-400', lightColor: 'text-blue-600' },
  { posClass: 'bottom-14 right-1/4 animate-float-2', icon: 'tabler:bulb', sizeClass: 'w-7 h-7', darkColor: 'text-sky-300', lightColor: 'text-sky-600' },
  { posClass: 'bottom-6 right-10 animate-float-4', icon: 'tabler:bolt', sizeClass: 'w-6 h-6', darkColor: 'text-sky-400', lightColor: 'text-blue-600' },
  { posClass: 'bottom-1/4 right-1/3 animate-float-1', icon: 'tabler:award', sizeClass: 'w-6 h-6', darkColor: 'text-blue-300', lightColor: 'text-blue-600' },
  { posClass: 'top-10 left-1/2 -translate-x-1/2 animate-float-2', icon: 'tabler:star', sizeClass: 'w-4 h-4', darkColor: 'text-sky-300', lightColor: 'text-sky-600' },
  { posClass: 'bottom-8 left-1/2 -translate-x-1/2 animate-float-3', icon: 'tabler:sparkles', sizeClass: 'w-5 h-5', darkColor: 'text-sky-300', lightColor: 'text-blue-600' },
];

export default function Background(): React.JSX.Element {
  const { isLight } = useTheme();

  return (
    <div
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <style>{`
        @keyframes float-slow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(8deg); }
        }
        @keyframes float-reverse {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(12px) rotate(-8deg); }
        }
        @keyframes float-fast {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-16px) scale(1.15); }
        }
        .animate-float-1 { animation: float-slow 4s ease-in-out infinite; }
        .animate-float-2 { animation: float-reverse 5.5s ease-in-out infinite; }
        .animate-float-3 { animation: float-slow 6.5s ease-in-out 1s infinite; }
        .animate-float-4 { animation: float-fast 3.8s ease-in-out 0.5s infinite; }
        .animate-spin-slow { animation: spin 18s linear infinite; }
      `}</style>

      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(191, 219, 254, 0.55), rgba(246, 250, 255, 0.96) 72%), linear-gradient(180deg, #F8FBFF 0%, #F0F6FF 55%, #E3EFFC 100%)'
            : 'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(85, 115, 146, 0.28), rgba(17, 42, 70, 0.92) 70%), linear-gradient(180deg, #0A1B2E 0%, #112A46 55%, #1B3B5A 100%)',
        }}
      />

      {/* Floating Background Icons — Tabler outline tipis */}
      <div
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          isLight ? 'opacity-50' : 'opacity-55'
        }`}
      >
        {FLOATING_ICONS.map(({ posClass, icon, sizeClass, darkColor, lightColor }, idx) => (
          <div key={idx} className={`absolute ${posClass}`}>
            <AppIcon name={icon} className={`${sizeClass} ${isLight ? lightColor : darkColor}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
