'use client';

import React from 'react';
import { useTheme } from './ThemeContext';

export default function ThemeToggleSwitch() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      onClick={toggleTheme}
      title={
        isLight
          ? 'Mode Terang aktif — Klik untuk beralih ke Dark Mode'
          : 'Mode Gelap aktif — Klik untuk beralih ke Light Mode'
      }
      aria-label={
        isLight ? 'Beralih ke Dark Mode' : 'Beralih ke Light Mode'
      }
      className={`relative inline-flex items-center w-[62px] h-[30px] rounded-full p-[3px] transition-all duration-500 cursor-pointer shrink-0 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 shadow-inner ${
        isLight
          ? 'bg-linear-to-r from-sky-400 via-sky-500 to-blue-400 border border-sky-300 shadow-sky-700/20'
          : 'bg-linear-to-r from-[#1e1b4b] via-[#2e2469] to-[#1a1647] border border-[#557392]/60 shadow-black/50'
      }`}
    >
      {/* Bintang-bintang kecil (Dark Mode) */}
      <span
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          isLight ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="absolute top-[7px] right-[16px] w-[2px] h-[2px] rounded-full bg-white" />
        <span className="absolute top-[14px] right-[9px] w-[2.5px] h-[2.5px] rounded-full bg-white/95" />
        <span className="absolute bottom-[7px] right-[19px] w-[2px] h-[2px] rounded-full bg-sky-200" />
        <span className="absolute top-[18px] right-[26px] w-[1.5px] h-[1.5px] rounded-full bg-white/80" />
      </span>

      {/* Awan lembut (Light Mode) */}
      <span
        className={`absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          isLight ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="absolute top-[7px] left-[9px] w-3.5 h-1.5 rounded-full bg-white/90" />
        <span className="absolute top-[5px] left-[11px] w-2 h-2 rounded-full bg-white/90" />
        <span className="absolute bottom-[6px] left-[14px] w-4 h-1.5 rounded-full bg-white/80" />
      </span>

      {/* Bulatan Bulan (Dark) <-> Matahari (Light) */}
      <span
        className={`relative z-10 w-[22px] h-[22px] rounded-full transition-all duration-500 ease-out flex items-center justify-center ${
          isLight
            ? 'translate-x-[32px] bg-linear-to-br from-amber-200 via-yellow-300 to-amber-400 shadow-[0_0_10px_rgba(253,224,71,0.9)]'
            : 'translate-x-0 bg-linear-to-br from-white via-[#F2F6FB] to-rose-100 shadow-[0_0_10px_rgba(255,255,255,0.45)]'
        }`}
      >
        {/* Kawah Bulan saat Dark Mode */}
        {!isLight && (
          <>
            <span className="absolute top-[4px] left-[6px] w-[4px] h-[4px] rounded-full bg-[#CBD5E1]/75" />
            <span className="absolute bottom-[5px] right-[5px] w-[5px] h-[5px] rounded-full bg-[#CBD5E1]/65" />
            <span className="absolute top-[11px] left-[4px] w-[2.5px] h-[2.5px] rounded-full bg-[#CBD5E1]/70" />
          </>
        )}
      </span>
    </button>
  );
}
