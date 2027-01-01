'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Eye } from 'lucide-react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 5. MEMORY FLIP ARENA PG (Hafalkan 4 Kartu; Intip Ulang = -20 Poin)
// ============================================================================

/** Bold-outline SVG Ornamen Belakang Kartu Arcade */
function CardBackEmblemSvg({ letter }: { letter: string }) {
  return (
    <svg viewBox="0 0 110 120" className="w-24 h-26 sm:w-28 sm:h-28 drop-shadow-xs">
      {/* Bingkai Ornamen Luar */}
      <rect
        x="6"
        y="6"
        width="98"
        height="108"
        rx="12"
        fill="none"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      {/* Berlian Sudut */}
      <polygon points="18,14 22,18 18,22 14,18" fill="#FBBF24" />
      <polygon points="92,14 96,18 92,22 88,18" fill="#FBBF24" />
      <polygon points="18,98 22,102 18,106 14,102" fill="#FBBF24" />
      <polygon points="92,98 96,102 92,106 88,102" fill="#FBBF24" />
      {/* Medali Perisai Tengah */}
      <path
        d="M55 20L82 32V59C82 77 70 91 55 98C40 91 28 77 28 59V32L55 20Z"
        fill="#1E3A8A"
        stroke="#FBBF24"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M55 29L74 38V58C74 71 65.5 82 55 88C44.5 82 36 71 36 58V38L55 29Z"
        fill="#2563EB"
        stroke="rgba(255,255,255,0.4)"
        strokeWidth="1.5"
      />
      <text
        x="55"
        y="67"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="28"
        fontWeight="900"
        fontFamily="monospace"
      >
        {letter}
      </text>
    </svg>
  );
}

export default function MemoryFlipPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [isFlippedHidden, setIsFlippedHidden] = useState<boolean>(false);
  const [peekUsed, setPeekUsed] = useState<boolean>(false);
  const [memorizeCycle, setMemorizeCycle] = useState<{
    key: number;
    durationSec: number;
  }>({ key: 0, durationSec: 2.4 });
  const peekTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsFlippedHidden(true);
    }, 2400);
    return () => {
      clearTimeout(timer);
      if (peekTimerRef.current) {
        clearTimeout(peekTimerRef.current);
      }
    };
  }, []);

  const handlePeek = () => {
    if (peekUsed || disabled) return;
    setPeekUsed(true);
    setIsFlippedHidden(false);
    setMemorizeCycle((prev) => ({ key: prev.key + 1, durationSec: 1.4 }));
    onPenaltyPoints?.(20, '👁️ Menggunakan Intip Kartu (-20 Poin)');
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    peekTimerRef.current = setTimeout(() => {
      setIsFlippedHidden(true);
    }, 1400);
  };

  return (
    <div className="flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col">
      <div aria-hidden="true" className="h-1.5 w-full bg-accent" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col gap-4">
        {/* Header Status + Bar Hitung Mundur Hafalan */}
        <div className="rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle px-4 py-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-primary font-bold">
            <span>
              {isFlippedHidden && !disabled
                ? '🃏 Kartu tertutup! Balik kartu jawaban yang tepat (Intip Ulang = -20 Poin).'
                : '👀 Hafalkan posisi 4 kartu jawaban sebelum berbalik 3D...'}
            </span>

            {isFlippedHidden && !disabled && !peekUsed && (
              <button
                type="button"
                onClick={handlePeek}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-reward hover:bg-reward-hover border-b-[3px] border-reward-lip active:border-b-0 active:translate-y-[1px] text-[#0F131F] text-[11px] font-black cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Intip Ulang (-20 Poin)</span>
              </button>
            )}
          </div>

          {!isFlippedHidden && !disabled && (
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <motion.div
                key={memorizeCycle.key}
                initial={{ width: '100%' }}
                animate={{ width: '0%' }}
                transition={{
                  duration: safeDuration(memorizeCycle.durationSec, 2.4),
                  ease: 'linear',
                }}
                className="h-full bg-accent rounded-full"
              />
            </div>
          )}
        </div>

        {/* 4 Kartu Flip 3D */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const showFace = !isFlippedHidden || disabled || isWrongLocked;

            if (isEliminated) {
              return (
                <div
                  key={idx}
                  className="min-h-48 rounded-xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex items-center justify-center text-xs text-text-muted font-bold"
                >
                  Dihilangkan (50:50)
                </div>
              );
            }

            let frontClass =
              'bg-inset border-blue-400 dark:border-accent/60 border-b-blue-500/90 dark:border-b-slate-950';
            if (isWrongLocked) {
              frontClass =
                'bg-rose-50 dark:bg-rose-950/80 border-rose-500 border-b-rose-700';
            } else if (disabled) {
              if (idx === question.correctOptionIndex) {
                frontClass =
                  'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                frontClass =
                  'bg-rose-50 dark:bg-rose-950/80 border-rose-500 border-b-rose-700';
              } else {
                frontClass =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-45';
              }
            }

            return (
              <div
                key={idx}
                className="min-h-52"
                style={{ perspective: '1000px' }}
              >
                <motion.button
                  type="button"
                  transformTemplate={safeTransformTemplate}
                  disabled={disabled || isWrongLocked}
                  onClick={() => onSelectPgOption(idx)}
                  whileHover={!disabled && !isWrongLocked ? { y: -4 } : undefined}
                  animate={{ rotateY: showFace ? 0 : 180 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="relative w-full h-full min-h-52 text-center cursor-pointer disabled:cursor-default focus:outline-none focus-visible:outline-none"
                >
                  {/* SISI DEPAN (TEKS JAWABAN TERBUKA) */}
                  <div
                    style={{ backfaceVisibility: 'hidden' }}
                    className={`absolute inset-0 p-5 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center ${frontClass}`}
                  >
                    <span className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-blue-100 dark:bg-accent-soft border border-blue-300 dark:border-accent/50 text-accent-text font-mono text-xs font-black flex items-center justify-center">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="absolute bottom-2.5 right-3 font-mono text-[10px] font-bold text-text-muted uppercase">
                      Terbuka
                    </span>
                    <span className="font-heading text-base sm:text-lg font-bold text-text-primary leading-snug pt-3">
                      {opt}
                    </span>
                  </div>

                  {/* SISI BELAKANG (KARTU ARCADE TERTUTUP) */}
                  <div
                    style={{
                      backfaceVisibility: 'hidden',
                      transform: 'rotateY(180deg)',
                    }}
                    className="absolute inset-0 p-4 rounded-2xl bg-blue-600 dark:bg-indigo-900 hover:bg-blue-500 dark:hover:bg-indigo-800 border-2 border-blue-800 dark:border-indigo-400 border-b-4 border-b-blue-950 dark:border-b-indigo-950 flex flex-col items-center justify-center gap-1.5 text-white shadow-sm"
                  >
                    <CardBackEmblemSvg letter={OPTION_LETTERS[idx]} />
                    <span className="text-[11px] font-extrabold tracking-wider uppercase text-amber-200">
                      Klik Untuk Balik
                    </span>
                  </div>
                </motion.button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
