'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Flame } from 'lucide-react';
import { EsaiMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 13. ROCKET FUEL IGNITION ESAI (Isi Bahan Bakar + Kalibrasi Thrust; Overheat = -40 Poin)
// ============================================================================

/** Bold-outline SVG Roket di Menara Peluncuran dengan Tangki Bahan Bakar Terisi Dinamis */
function LaunchpadRocketSvg({
  fuelPct,
  launched,
  overheated,
}: {
  fuelPct: number;
  launched: boolean;
  overheated: boolean;
}) {
  const fuelHeight = Math.round((fuelPct / 100) * 32);
  const fuelY = 66 - fuelHeight;

  return (
    <svg viewBox="0 0 116 116" className="w-26 sm:w-28 h-auto shrink-0 overflow-visible drop-shadow-xs">
      {/* Landasan Peluncuran Baja */}
      <rect x="8" y="98" width="100" height="10" rx="4" fill="#475569" stroke="#0F172A" strokeWidth="2.6" />

      {/* Menara Gantry Kiri */}
      <path
        d="M18 98V28H32V98M18 44L32 56M32 44L18 56M18 68L32 80M32 68L18 80"
        fill="none"
        stroke="#64748B"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Pipa Bahan Bakar ke Roket */}
      {!launched && (
        <path
          d="M32 52H48"
          stroke={fuelPct > 0 ? '#F97316' : '#94A3B8'}
          strokeWidth="4"
          strokeLinecap="round"
        />
      )}

      {/* Roket Meluncur ke Atas saat launched */}
      <motion.g
        animate={
          launched
            ? { y: -24, scale: 1.04 }
            : overheated
              ? { x: [0, -3, 3, -2, 2, 0] }
              : { y: 0, x: 0 }
        }
        transition={
          launched
            ? { type: 'spring', stiffness: 200, damping: 16 }
            : { type: 'tween', duration: 0.3 }
        }
      >
        {/* Sirip Kiri & Kanan */}
        <path d="M52 68L38 86H52Z" fill="#EF4444" stroke="#0F172A" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M84 68L98 86H84Z" fill="#EF4444" stroke="#0F172A" strokeWidth="2.6" strokeLinejoin="round" />

        {/* Badan Roket Utama */}
        <path
          d="M68 12C54 24 50 40 50 78H86C86 40 82 24 68 12Z"
          fill="#F8FAFC"
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {/* Moncong Merah */}
        <path
          d="M68 12C61 18 57 24 54.5 31H81.5C79 24 75 18 68 12Z"
          fill={overheated ? '#DC2626' : '#F97316'}
          stroke="#0F172A"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />

        {/* Jendela Tangki Bahan Bakar Transparan */}
        <rect x="59" y="34" width="18" height="34" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="2.2" />
        {fuelHeight > 0 && (
          <rect
            x="61"
            y={fuelY}
            width="14"
            height={fuelHeight}
            rx="4"
            fill={overheated ? '#EF4444' : '#F97316'}
          />
        )}
        {/* Garis Takar Tangki */}
        <line x1="61" y1="45" x2="67" y2="45" stroke="#94A3B8" strokeWidth="1.4" />
        <line x1="61" y1="55" x2="67" y2="55" stroke="#94A3B8" strokeWidth="1.4" />

        {/* Nosel Mesin */}
        <path d="M58 78H78L82 86H54Z" fill="#334155" stroke="#0F172A" strokeWidth="2.4" strokeLinejoin="round" />

        {/* Semburan Api Roket */}
        {(fuelPct > 0 || launched) && (
          <motion.path
            d="M58 86C58 98 64 106 68 112C72 106 78 98 78 86Z"
            fill={overheated ? '#EF4444' : '#F59E0B'}
            stroke="#0F172A"
            strokeWidth="2"
            animate={{ scaleY: [0.88, 1.15, 0.92] }}
            transition={{ repeat: Infinity, duration: 0.35 }}
            style={{ transformOrigin: '68px 86px' }}
          />
        )}
      </motion.g>
    </svg>
  );
}

export default function RocketLaunchEsai({
  question,
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
  onPenaltyPoints,
}: EsaiMiniGameProps) {
  const [thrustPos, setThrustPos] = useState<number>(45);
  const [overheatShake, setOverheatShake] = useState<boolean>(false);
  const dirRef = useRef<1 | -1>(1);

  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      setThrustPos((prev) => {
        if (prev >= 95) {
          dirRef.current = -1;
          return 92;
        }
        if (prev <= 5) {
          dirRef.current = 1;
          return 8;
        }
        return prev + dirRef.current * 4;
      });
    }, 55);
    return () => clearInterval(timer);
  }, [disabled]);

  const targetLen = Math.max(3, (question.referenceKeywords[0] || '').length);
  const fuelPct = Math.min(
    100,
    Math.round((essayValue.trim().length / targetLen) * 100)
  );
  const isInRedZone = thrustPos > 78;

  const handleLaunch = () => {
    if (disabled || !essayValue.trim()) return;
    if (thrustPos > 78) {
      setOverheatShake(true);
      setTimeout(() => setOverheatShake(false), 400);
      onPenaltyPoints?.(
        40,
        '🔥 Mesin Roket Overheat di Zona Merah! (-40 Poin)'
      );
      return;
    }
    onSubmitEssay(essayValue);
  };

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={overheatShake ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.34, 0.34) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        overheatShake
          ? 'border-danger border-b-danger-lip'
          : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div
        aria-hidden="true"
        className={`h-1.5 w-full ${overheatShake ? 'bg-danger' : 'bg-coral'}`}
      />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* LAUNCHPAD ROKET + TELEMETRI FUEL & THRUST */}
        <div className="p-4 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <LaunchpadRocketSvg
              fuelPct={fuelPct}
              launched={disabled}
              overheated={overheatShake || (!disabled && isInRedZone)}
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-md bg-orange-100 dark:bg-coral-soft border border-orange-300 dark:border-coral/40 font-mono text-[10px] font-black uppercase text-coral-text">
                  ROCKET FUEL IGNITION
                </span>
                {!disabled && isInRedZone && (
                  <span className="px-2 py-0.5 rounded-md bg-danger text-white font-mono text-[10px] font-black animate-pulse">
                    ⚠️ OVERHEAT ZONE
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug max-w-md">
                Isi bahan bakar dengan mengetik kata kunci, lalu luncurkan saat
                jarum berada di <strong>Zona Hijau Aman</strong> (Zona Merah{' '}
                <strong className="text-danger-text">-40 Poin</strong>)!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
            {/* Gauge Tangki Bahan Bakar */}
            <div className="w-36 p-2.5 rounded-xl bg-surface border border-slate-300 dark:border-border-subtle space-y-1.5">
              <div className="flex justify-between font-mono text-[10px] font-black text-coral-text tabular-nums">
                <span>FUEL TANK</span>
                <span>{fuelPct}%</span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 overflow-hidden">
                <div
                  className="h-full bg-coral transition-all duration-300"
                  style={{ width: `${fuelPct}%` }}
                />
              </div>
            </div>

            {/* Gauge Thrust Overheat */}
            <div className="w-44 p-2.5 rounded-xl bg-surface border border-slate-300 dark:border-border-subtle space-y-1.5">
              <div className="flex justify-between font-mono text-[10px] font-black tabular-nums">
                <span className="text-success-text">THRUST SAFE</span>
                <span className="text-danger-text">RED &gt;78%</span>
              </div>
              <div className="relative w-full h-3.5 rounded-full bg-emerald-200 dark:bg-emerald-500/35 border border-slate-400 dark:border-slate-600 overflow-hidden">
                <div
                  className="absolute top-0 bottom-0 right-0 bg-danger"
                  style={{ width: '22%' }}
                />
                <div
                  className="absolute top-0 bottom-0 w-2 -ml-1 rounded-full bg-slate-900 dark:bg-white shadow-xs"
                  style={{ left: `${thrustPos}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* INPUT BAHAN BAKAR KATA KUNCI */}
        <input
          type="text"
          disabled={disabled}
          value={essayValue}
          onChange={(e) => onChangeEssay(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && essayValue.trim() && !disabled) {
              e.preventDefault();
              handleLaunch();
            }
          }}
          placeholder="Masukkan bahan bakar kata kunci jawaban..."
          className="w-full px-4 py-3.5 rounded-xl bg-inset border-2 border-slate-300 dark:border-border-subtle focus:border-coral focus:ring-2 focus:ring-coral/20 text-base sm:text-lg font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-colors"
        />

        {!disabled && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!essayValue.trim()}
              onClick={handleLaunch}
              className="px-6 py-3 rounded-xl bg-coral hover:bg-coral-hover border-b-4 border-coral-lip active:border-b-0 active:translate-y-[2px] text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
            >
              <Flame className="w-4 h-4" />
              <span>Ignite & Luncurkan</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
