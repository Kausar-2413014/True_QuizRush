'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Lock, Unlock } from 'lucide-react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 3. CRYSTAL SEAL BREAKER PG (Pecahkan 3 Segel + Hindari Kutukan Berpindah)
// ============================================================================

/** Bold-outline SVG Kristal Bersegel yang Retak & Pecah sesuai progres (0..3) */
function CrystalPropSvg({
  broken,
  isCursed,
  isSolved,
}: {
  broken: number;
  isCursed: boolean;
  isSolved: boolean;
}) {
  const fillMain = isCursed
    ? '#C026D3'
    : isSolved
      ? '#10B981'
      : broken === 2
        ? '#38BDF8'
        : '#8B5CF6';
  const fillLight = isCursed
    ? '#F0ABFC'
    : isSolved
      ? '#A7F3D0'
      : broken === 2
        ? '#BAE6FD'
        : '#DDD6FE';
  const fillDark = isCursed
    ? '#701A75'
    : isSolved
      ? '#047857'
      : broken === 2
        ? '#0369A1'
        : '#5B21B6';

  return (
    <svg viewBox="0 0 88 80" className="w-20 h-18 sm:w-24 sm:h-20 overflow-visible drop-shadow-xs">
      {/* Aura Cincin Kutukan Ungu */}
      {isCursed && (
        <ellipse
          cx="44"
          cy="44"
          rx="39"
          ry="30"
          fill="none"
          stroke="#E879F9"
          strokeWidth="2.8"
          strokeDasharray="6 5"
        />
      )}

      {/* Pecahan kristal melayang saat retak 3/3 */}
      {broken >= 3 ? (
        <>
          <polygon points="24,18 35,10 38,24 27,28" fill={fillLight} stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="52,12 65,20 58,31 48,24" fill={fillMain} stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="18,46 31,38 35,54 22,58" fill={fillMain} stroke="#0F172A" strokeWidth="2.2" />
          <polygon points="55,40 70,47 64,60 51,54" fill={fillDark} stroke="#0F172A" strokeWidth="2.2" />
          {/* Inti Bintang Terbuka */}
          <polygon
            points="44,18 48.5,31.5 62,36 48.5,40.5 44,54 39.5,40.5 26,36 39.5,31.5"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          {/* Siluet Kristal Utama */}
          <polygon
            points="44,6 68,26 60,68 44,75 28,68 20,26"
            fill={fillMain}
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          {/* Faset Kiri Terang */}
          <polygon
            points="44,6 20,26 35,34 44,20"
            fill={fillLight}
            opacity="0.85"
          />
          {/* Faset Kanan Gelap */}
          <polygon
            points="44,6 68,26 60,68 44,75 50,36"
            fill={fillDark}
            opacity="0.55"
          />
          {/* Garis Faset */}
          <path
            d="M44 6L35 34L44 75M44 6L53 34L44 75M20 26L35 34H53L68 26"
            fill="none"
            stroke="#0F172A"
            strokeWidth="1.6"
            opacity="0.5"
          />

          {/* Rantai Segel saat masih terkunci */}
          {broken === 0 && !isCursed && (
            <path
              d="M20 34H68M24 52H64"
              stroke="#F59E0B"
              strokeWidth="4"
              strokeDasharray="6 3"
              strokeLinecap="round"
            />
          )}

          {/* Retakan Tahap 1 */}
          {broken >= 1 && (
            <path
              d="M44 14L38 28L46 36L40 48"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Retakan Tahap 2 (Semakin Lebar) */}
          {broken >= 2 && (
            <path
              d="M28 38L41 44L56 36M46 36L58 56M38 28L25 26"
              fill="none"
              stroke="#FEF08A"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Simbol Tengkorak Kutukan saat Cursed */}
          {isCursed && (
            <g transform="translate(31, 27)">
              <circle cx="13" cy="11" r="9.5" fill="#FDF4FF" stroke="#0F172A" strokeWidth="2.2" />
              <circle cx="9.5" cy="10.5" r="2.2" fill="#701A75" />
              <circle cx="16.5" cy="10.5" r="2.2" fill="#701A75" />
              <rect x="9" y="18" width="8" height="4.5" rx="1.5" fill="#FDF4FF" stroke="#0F172A" strokeWidth="1.8" />
            </g>
          )}
        </>
      )}
    </svg>
  );
}

export default function PuzzleTilePg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [sealsBroken, setSealsBroken] = useState<[number, number, number, number]>([
    0, 0, 0, 0,
  ]);
  const [cursedIdx, setCursedIdx] = useState<number>(0);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);

  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      setCursedIdx((prev) => (prev + 1) % 4);
    }, 1600);
    return () => clearInterval(timer);
  }, [disabled]);

  const handleTapTile = (idx: number) => {
    if (
      disabled ||
      hiddenOptions.includes(idx) ||
      wrongAttemptOptions.includes(idx) ||
      sealsBroken[idx] >= 3
    ) {
      return;
    }

    if (cursedIdx === idx) {
      setShakeIdx(idx);
      setTimeout(() => setShakeIdx(null), 360);
      onPenaltyPoints?.(30, '🔮 Menyentuh Segel Terkutuk! -30 Poin');
      return;
    }

    const nextCount = Math.min(3, sealsBroken[idx] + 1);
    setSealsBroken((prev) => {
      const next = [...prev] as [number, number, number, number];
      next[idx] = nextCount;
      return next;
    });

    if (nextCount === 3) {
      setTimeout(() => onSelectPgOption(idx), 120);
    }
  };

  return (
    <div className="flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col">
      <div aria-hidden="true" className="h-1.5 w-full bg-violet" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col gap-4">
        <div className="px-4 py-2.5 rounded-xl bg-inset border-[1.5px] border-violet-300 dark:border-violet/40 flex flex-wrap items-center justify-between gap-2 text-xs text-text-primary font-bold">
          <span>
            💎 Ketuk kristal jawaban <strong>3 kali</strong> untuk menghancurkan
            3 segel rantai — hindari kristal dengan{' '}
            <strong className="text-fuchsia-600 dark:text-fuchsia-300">
              Kutukan Ungu (-30 Poin)
            </strong>
            !
          </span>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const isCursed = !disabled && cursedIdx === idx;
            const broken = sealsBroken[idx];
            const remaining = Math.max(0, 3 - broken);
            const isSolvedCorrect =
              disabled && idx === question.correctOptionIndex;

            if (isEliminated) {
              return (
                <div
                  key={idx}
                  className="min-h-48 rounded-xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex items-center justify-center text-xs text-text-muted font-bold"
                >
                  Kristal Hancur (50:50)
                </div>
              );
            }

            let cardTheme =
              'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 hover:border-violet-500';
            if (isCursed) {
              cardTheme =
                'bg-fuchsia-100/90 dark:bg-fuchsia-950/80 border-fuchsia-500 border-b-fuchsia-700';
            } else if (isWrongLocked) {
              cardTheme =
                'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-75';
            } else if (disabled) {
              if (isSolvedCorrect) {
                cardTheme =
                  'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                cardTheme =
                  'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700';
              } else {
                cardTheme =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-40';
              }
            }

            return (
              <motion.button
                key={idx}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={!disabled && !isWrongLocked ? { y: -3 } : undefined}
                whileTap={!disabled && !isWrongLocked ? { scale: 0.96 } : undefined}
                animate={
                  shakeIdx === idx
                    ? { x: [0, -7, 7, -4, 4, 0] }
                    : { x: 0 }
                }
                transition={{ duration: safeDuration(0.3, 0.3) }}
                disabled={disabled || isWrongLocked}
                onClick={() => handleTapTile(idx)}
                className={`relative min-h-52 p-4 sm:p-5 rounded-xl border-2 border-b-4 flex flex-col items-center justify-between text-center transition-colors cursor-pointer disabled:cursor-default focus:outline-none focus-visible:outline-none ${cardTheme}`}
              >
                {/* Header: Huruf + 3 Gembok Segel */}
                <div className="w-full flex items-center justify-between">
                  <span className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-500/20 border border-violet-300 dark:border-violet-400/50 text-violet-text font-mono text-xs font-black flex items-center justify-center">
                    {OPTION_LETTERS[idx]}
                  </span>

                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((step) => {
                      const isUnlocked = broken >= step;
                      return (
                        <motion.span
                          key={step}
                          transformTemplate={safeTransformTemplate}
                          animate={isUnlocked ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                          transition={{ duration: safeDuration(0.25, 0.25) }}
                          className={`w-6 h-6 rounded-md border flex items-center justify-center transition-colors ${
                            isUnlocked
                              ? 'bg-emerald-100 dark:bg-emerald-500/25 border-emerald-400 text-success-text'
                              : 'bg-amber-100 dark:bg-reward-soft border-amber-400 text-reward-text'
                          }`}
                        >
                          {isUnlocked ? (
                            <Unlock className="w-3 h-3" />
                          ) : (
                            <Lock className="w-3 h-3" />
                          )}
                        </motion.span>
                      );
                    })}
                  </div>
                </div>

                {/* Properti Kristal SVG Interaktif */}
                <motion.div
                  key={`${idx}-${broken}-${isCursed ? 'c' : 'n'}`}
                  transformTemplate={safeTransformTemplate}
                  initial={{ scale: 0.92 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="my-1"
                >
                  <CrystalPropSvg
                    broken={broken}
                    isCursed={isCursed}
                    isSolved={isSolvedCorrect}
                  />
                </motion.div>

                <span className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug">
                  {opt}
                </span>

                <span
                  className={`mt-2 px-3 py-1 rounded-lg border text-[11px] font-bold ${
                    isCursed
                      ? 'bg-fuchsia-600 border-fuchsia-700 text-white animate-pulse'
                      : broken >= 3
                        ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-400 text-success-text'
                        : 'bg-surface border-slate-300 dark:border-border-subtle text-accent-text'
                  }`}
                >
                  {isCursed
                    ? '⚠️ TERKUTUK! JANGAN SENTUH'
                    : isWrongLocked
                      ? 'SALAH (Pilih Ubin Lain)'
                      : remaining > 0
                        ? `Pecahkan: ${remaining}x Ketuk`
                        : '✨ SEGEL HANCUR!'}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
