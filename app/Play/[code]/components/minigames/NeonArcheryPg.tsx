'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 9. NEON ARCHERY RANGE PG (Pilih Target + Kunci Wind Gauge Zona Hijau; Meleset = -35 Poin)
// ============================================================================

/** Bold-outline SVG Busur Panah Recurve yang ditarik saat target dibidik */
function RecurveBowSvg({ drawn }: { drawn: boolean }) {
  return (
    <svg viewBox="0 0 64 56" className="w-14 h-12 shrink-0 overflow-visible">
      {/* Tali Busur */}
      <path
        d={drawn ? 'M22 6L10 28L22 50' : 'M22 6L22 28L22 50'}
        fill="none"
        stroke="#94A3B8"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Lengan Busur Kayu/Komposit */}
      <path
        d="M22 6C38 10 42 20 42 28C42 36 38 46 22 50"
        fill="none"
        stroke="#0F172A"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M22 6C38 10 42 20 42 28C42 36 38 46 22 50"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Anak Panah Siap Tembak */}
      <motion.g
        animate={{ x: drawn ? -6 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      >
        <line x1="16" y1="28" x2="56" y2="28" stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />
        <line x1="16" y1="28" x2="56" y2="28" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
        {/* Mata Panah */}
        <polygon points="62,28 53,23 53,33" fill="#EF4444" stroke="#0F172A" strokeWidth="1.6" strokeLinejoin="round" />
        {/* Bulu Panah */}
        <polygon points="15,28 10,23 19,23 22,28" fill="#3B82F6" stroke="#0F172A" strokeWidth="1.2" />
        <polygon points="15,28 10,33 19,33 22,28" fill="#3B82F6" stroke="#0F172A" strokeWidth="1.2" />
      </motion.g>
    </svg>
  );
}

/** Bold-outline SVG Papan Target Konsentris Berpenyangga + Reticle + Anak Panah Menancap */
function ArcheryTargetStandSvg({
  isAimed,
  hasArrowHit,
  isCorrectHit,
}: {
  isAimed: boolean;
  hasArrowHit: boolean;
  isCorrectHit: boolean;
}) {
  return (
    <svg viewBox="0 0 110 108" className="w-24 h-24 sm:w-28 sm:h-28 overflow-visible drop-shadow-xs">
      {/* Kaki Penyangga Tripod */}
      <line x1="36" y1="74" x2="22" y2="103" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
      <line x1="36" y1="74" x2="22" y2="103" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="74" y1="74" x2="88" y2="103" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
      <line x1="74" y1="74" x2="88" y2="103" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="55" y1="76" x2="55" y2="100" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
      <line x1="55" y1="76" x2="55" y2="100" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />

      {/* Cincin Papan Target Konsentris */}
      <circle cx="55" cy="48" r="38" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3.2" />
      <circle cx="55" cy="48" r="29" fill="#3B82F6" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="55" cy="48" r="20" fill="#EF4444" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="55" cy="48" r="10.5" fill="#FACC15" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="55" cy="48" r="3.5" fill="#0F172A" />

      {/* Reticle Bidikan Berputar saat target dikunci */}
      {isAimed && !hasArrowHit && (
        <motion.g
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 5, ease: 'linear' }}
          style={{ transformOrigin: '55px 48px' }}
        >
          <circle
            cx="55"
            cy="48"
            r="43"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2.6"
            strokeDasharray="8 6"
          />
          <line x1="55" y1="1" x2="55" y2="12" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          <line x1="55" y1="84" x2="55" y2="95" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          <line x1="8" y1="48" x2="19" y2="48" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
          <line x1="91" y1="48" x2="102" y2="48" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        </motion.g>
      )}

      {/* Anak Panah Benar-Benar Melesat & Menancap di Bullseye! */}
      {hasArrowHit && (
        <motion.g
          initial={{ x: 42, y: -38, opacity: 0, scale: 1.3 }}
          animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 460, damping: 20 }}
        >
          {/* Kilau benturan */}
          <circle
            cx="55"
            cy="48"
            r="13"
            fill="none"
            stroke={isCorrectHit ? '#10B981' : '#F43F5E'}
            strokeWidth="3"
            strokeDasharray="4 3"
          />
          {/* Batang panah miring menancap ke pusat */}
          <line x1="55" y1="48" x2="94" y2="14" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="55" y1="48" x2="94" y2="14" stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />
          {/* Bulu panah di ujung belakang */}
          <polygon points="88,19 98,10 102,16 93,24" fill="#EF4444" stroke="#0F172A" strokeWidth="1.5" />
          <polygon points="84,15 94,6 97,11 88,19" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.5" />
        </motion.g>
      )}
    </svg>
  );
}

export default function NeonArcheryPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [selectedTarget, setSelectedTarget] = useState<number | null>(null);
  const [needlePos, setNeedlePos] = useState<number>(50);
  const [lastShotIdx, setLastShotIdx] = useState<number | null>(null);
  const [missShake, setMissShake] = useState<boolean>(false);
  const dirRef = useRef<1 | -1>(1);

  const effectiveTarget =
    selectedTarget !== null &&
    !hiddenOptions.includes(selectedTarget) &&
    !wrongAttemptOptions.includes(selectedTarget)
      ? selectedTarget
      : null;

  useEffect(() => {
    if (disabled || effectiveTarget === null) return;
    const timer = setInterval(() => {
      setNeedlePos((prev) => {
        if (prev >= 96) {
          dirRef.current = -1;
          return 94;
        }
        if (prev <= 4) {
          dirRef.current = 1;
          return 6;
        }
        return prev + dirRef.current * 5;
      });
    }, 45);
    return () => clearInterval(timer);
  }, [disabled, effectiveTarget]);

  const handleReleaseArrow = () => {
    if (disabled || effectiveTarget === null) return;
    const inGreenZone = needlePos >= 32 && needlePos <= 68;
    if (!inGreenZone) {
      setMissShake(true);
      setTimeout(() => setMissShake(false), 360);
      onPenaltyPoints?.(
        35,
        '🏹 Tembakan Meleset! Hentikan jarum di zona hijau (-35 Poin)'
      );
      return;
    }
    const chosen = effectiveTarget;
    setLastShotIdx(chosen);
    setSelectedTarget(null);
    onSelectPgOption(chosen);
  };

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={missShake ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.34, 0.34) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        missShake
          ? 'border-danger border-b-danger-lip'
          : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div aria-hidden="true" className="h-1.5 w-full bg-reward" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* PANEL BUSUR PANAH + WIND CALIBRATION GAUGE */}
        <div className="px-4 py-3 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RecurveBowSvg drawn={effectiveTarget !== null && !disabled} />
            <div className="space-y-0.5">
              <span className="inline-block px-2 py-0.5 rounded-md bg-amber-100 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 font-mono text-[10px] font-black uppercase text-reward-text">
                {effectiveTarget === null
                  ? 'LANGKAH 1 · BIDIK TARGET'
                  : `LANGKAH 2 · TARGET ${OPTION_LETTERS[effectiveTarget]} TERKUNCI`}
              </span>
              <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug">
                {effectiveTarget === null
                  ? 'Klik salah satu papan target jawaban di bawah untuk menarik busur panah!'
                  : `Hentikan jarum angin tepat di ZONA HIJAU untuk melesatkan panah ke Target ${OPTION_LETTERS[effectiveTarget]}!`}
              </p>
            </div>
          </div>

          {effectiveTarget !== null && !disabled && (
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[9px] font-extrabold text-text-secondary">
                  <span>MELESET</span>
                  <span className="text-success-text">ZONA TEPAT</span>
                  <span>MELESET</span>
                </div>
                <div className="relative w-52 h-5 rounded-full bg-rose-200 dark:bg-rose-950 border-2 border-slate-400 dark:border-slate-600 overflow-hidden shadow-inner">
                  <div
                    className="absolute top-0 bottom-0 bg-emerald-500/90 border-x-2 border-emerald-200"
                    style={{ left: '32%', width: '36%' }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-2 -ml-1 rounded-full bg-slate-900 dark:bg-white shadow-sm"
                    style={{ left: `${needlePos}%` }}
                  />
                </div>
              </div>

              <motion.button
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleReleaseArrow}
                className="px-5 py-2.5 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs sm:text-sm font-black cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
              >
                🏹 LEPASKAN PANAH
              </motion.button>
            </div>
          )}
        </div>

        {/* 4 PAPAN TARGET KONSENTRIS BERPENYANGGA A-D */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const isAimed = effectiveTarget === idx && !disabled;
            const hasArrowHit =
              lastShotIdx === idx ||
              selectedOptionIndex === idx ||
              isWrongLocked;
            const isCorrectHit =
              disabled && idx === question.correctOptionIndex;

            if (isEliminated) {
              return (
                <div
                  key={idx}
                  className="min-h-52 rounded-2xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex items-center justify-center text-xs text-text-muted font-bold"
                >
                  Target Hancur (50:50)
                </div>
              );
            }

            let boardClass =
              'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 hover:border-reward';
            if (isAimed) {
              boardClass =
                'bg-amber-50 dark:bg-reward-soft border-amber-500 dark:border-reward border-b-amber-600 dark:border-b-amber-700 ring-2 ring-amber-400/35';
            } else if (isWrongLocked) {
              boardClass =
                'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-80';
            } else if (disabled) {
              if (isCorrectHit) {
                boardClass =
                  'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                boardClass =
                  'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700';
              } else {
                boardClass =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-40';
              }
            }

            return (
              <motion.button
                key={idx}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={!disabled && !isWrongLocked ? { y: -3 } : undefined}
                disabled={disabled || isWrongLocked}
                onClick={() => setSelectedTarget(idx)}
                className={`relative p-4 sm:p-5 rounded-2xl border-2 border-b-4 active:translate-y-[2px] flex flex-col items-center justify-between text-center transition-all cursor-crosshair disabled:cursor-default focus:outline-none focus-visible:outline-none ${boardClass}`}
              >
                {isAimed && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 rounded-md bg-reward border border-amber-700 text-[#0F131F] text-[10px] font-black shadow-xs">
                    🎯 LOCKED
                  </span>
                )}

                <ArcheryTargetStandSvg
                  isAimed={isAimed}
                  hasArrowHit={hasArrowHit}
                  isCorrectHit={isCorrectHit}
                />

                <span className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug my-2">
                  {opt}
                </span>

                <span className="px-3 py-0.5 rounded-full bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 font-mono text-[11px] font-black text-reward-text">
                  TARGET {OPTION_LETTERS[idx]}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
