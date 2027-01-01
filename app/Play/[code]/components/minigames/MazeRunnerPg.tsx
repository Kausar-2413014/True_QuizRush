'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
} from 'lucide-react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';

// ============================================================================
// 1. MAZE RUNNER PG (Ambil Kunci Master + Hindari Laser Patroli + Gerbang A-D)
// ============================================================================
const MAZE_GRID: number[][] = [
  [0, 0, 0, 1, 0, 0, 0],
  [0, 1, 0, 0, 0, 1, 0],
  [0, 1, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 0, 1, 0, 1, 0],
  [0, 1, 0, 0, 0, 1, 0],
  [0, 0, 0, 1, 0, 0, 0],
];

const MAZE_GATES: Array<{ r: number; c: number; optIdx: number }> = [
  { r: 0, c: 0, optIdx: 0 },
  { r: 0, c: 6, optIdx: 1 },
  { r: 6, c: 0, optIdx: 2 },
  { r: 6, c: 6, optIdx: 3 },
];

const KEY_LOCATIONS: Array<{ r: number; c: number }> = [
  { r: 1, c: 3 },
  { r: 5, c: 3 },
  { r: 3, c: 1 },
  { r: 3, c: 5 },
];

/** Bold-outline SVG Explorer Hero Bot */
function ExplorerBotSvg({ hasKey }: { hasKey: boolean }) {
  return (
    <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8 drop-shadow-xs">
      {/* Antena */}
      <line x1="18" y1="3" x2="18" y2="8" stroke="#0F172A" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="18" cy="3.5" r="2.6" fill={hasKey ? '#F59E0B' : '#38BDF8'} stroke="#0F172A" strokeWidth="1.6" />
      {/* Badan helm */}
      <rect x="6" y="8" width="24" height="20" rx="7" fill="#3B82F6" stroke="#0F172A" strokeWidth="2.4" />
      {/* Visor */}
      <rect x="10" y="12" width="16" height="9" rx="4" fill="#0F172A" />
      {/* Mata menyala */}
      <circle cx="14.5" cy="16.5" r="2.1" fill="#38BDF8" />
      <circle cx="21.5" cy="16.5" r="2.1" fill="#38BDF8" />
      <circle cx="15.2" cy="15.8" r="0.7" fill="#FFFFFF" />
      <circle cx="22.2" cy="15.8" r="0.7" fill="#FFFFFF" />
      {/* Kaki */}
      <rect x="10" y="28" width="5.5" height="4.5" rx="2" fill="#1D4ED8" stroke="#0F172A" strokeWidth="1.8" />
      <rect x="20.5" y="28" width="5.5" height="4.5" rx="2" fill="#1D4ED8" stroke="#0F172A" strokeWidth="1.8" />
    </svg>
  );
}

/** Bold-outline SVG Master Golden Key */
function GoldenKeySvg({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className}>
      <circle cx="12" cy="18" r="7.5" fill="#FBBF24" stroke="#0F172A" strokeWidth="2.4" />
      <circle cx="12" cy="18" r="2.8" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.6" />
      <path
        d="M19 16H31.5C32.3 16 33 16.7 33 17.5V19C33 19.8 32.3 20.5 31.5 20.5H29V24H25.5V20.5H23V23H19.5V20.5H19"
        fill="#F59E0B"
        stroke="#0F172A"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M9 14.5C10 13 11.8 12.5 13.3 13" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Bold-outline SVG Laser Hazard Emitter */
function LaserTrapSvg() {
  return (
    <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8">
      <line x1="5" y1="18" x2="31" y2="18" stroke="#EF4444" strokeWidth="5.5" strokeLinecap="round" />
      <line x1="5" y1="18" x2="31" y2="18" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
      <line x1="18" y1="5" x2="18" y2="31" stroke="#EF4444" strokeWidth="5.5" strokeLinecap="round" />
      <line x1="18" y1="5" x2="18" y2="31" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="18" r="6" fill="#DC2626" stroke="#0F172A" strokeWidth="2.2" />
      <circle cx="18" cy="18" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

/** Bold-outline SVG Vault Gate Icon */
function MazeGateBadgeSvg({
  letter,
  unlocked,
  blocked,
}: {
  letter: string;
  unlocked: boolean;
  blocked?: boolean;
}) {
  return (
    <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0">
      <path
        d="M6 34V16C6 9.5 12.3 5 20 5C27.7 5 34 9.5 34 16V34H6Z"
        fill={blocked ? '#94A3B8' : unlocked ? '#10B981' : '#F59E0B'}
        stroke="#0F172A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M11 34V17C11 12.5 15 9.5 20 9.5C25 9.5 29 12.5 29 17V34"
        fill={blocked ? '#475569' : unlocked ? '#064E3B' : '#78350F'}
        stroke="#0F172A"
        strokeWidth="2"
      />
      {!unlocked && !blocked && (
        <>
          <line x1="16" y1="11" x2="16" y2="33" stroke="#FCD34D" strokeWidth="2" />
          <line x1="24" y1="11" x2="24" y2="33" stroke="#FCD34D" strokeWidth="2" />
        </>
      )}
      <text
        x="20"
        y="26"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13"
        fontWeight="900"
        fontFamily="monospace"
      >
        {blocked ? '×' : letter}
      </text>
    </svg>
  );
}

export default function MazeRunnerPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [pos, setPos] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const posRef = useRef<{ r: number; c: number }>({ r: 3, c: 3 });
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [laserTick, setLaserTick] = useState<number>(0);
  const laserTickRef = useRef<number>(0);
  const [shockFlash, setShockFlash] = useState<boolean>(false);

  const keySpot = useMemo(() => {
    const hash = question.id
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return KEY_LOCATIONS[hash % KEY_LOCATIONS.length];
  }, [question.id]);

  const computeHazards = (t: number) => {
    const cols = [2, 3, 4];
    const c1 = cols[t % cols.length];
    const c2 = cols[(t + 1) % cols.length];
    return [
      { r: 1, c: c1 },
      { r: 5, c: c2 },
    ];
  };

  const hazards = useMemo(() => computeHazards(laserTick), [laserTick]);

  const triggerShock = useCallback(() => {
    setShockFlash(true);
    setTimeout(() => setShockFlash(false), 380);
  }, []);

  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      const nextTick = laserTickRef.current + 1;
      laserTickRef.current = nextTick;
      setLaserTick(nextTick);

      const nextHazards = computeHazards(nextTick);
      if (
        nextHazards.some(
          (h) => h.r === posRef.current.r && h.c === posRef.current.c
        )
      ) {
        const resetPos = { r: 3, c: 3 };
        posRef.current = resetPos;
        setPos(resetPos);
        triggerShock();
        onPenaltyPoints?.(40, '⚡ Tersengat Laser Labirin! -40 Poin');
      }
    }, 1100);
    return () => clearInterval(timer);
  }, [disabled, onPenaltyPoints, triggerShock]);

  const movePlayer = useCallback(
    (dr: number, dc: number) => {
      if (disabled) return;
      const nr = pos.r + dr;
      const nc = pos.c + dc;
      if (nr < 0 || nr >= 7 || nc < 0 || nc >= 7) return;
      if (MAZE_GRID[nr][nc] === 1) return;

      if (hazards.some((h) => h.r === nr && h.c === nc)) {
        const resetPos = { r: 3, c: 3 };
        posRef.current = resetPos;
        setPos(resetPos);
        triggerShock();
        onPenaltyPoints?.(40, '⚡ Tersengat Laser Labirin! -40 Poin');
        return;
      }

      let nextHasKey = hasKey;
      if (nr === keySpot.r && nc === keySpot.c && !hasKey) {
        nextHasKey = true;
        setHasKey(true);
      }

      const gate = MAZE_GATES.find((g) => g.r === nr && g.c === nc);
      if (gate) {
        if (!nextHasKey) {
          triggerShock();
          onPenaltyPoints?.(
            15,
            '🔒 Gerbang terkunci! Ambil Kunci Emas dulu (-15 Poin)'
          );
          return;
        }
        if (
          hiddenOptions.includes(gate.optIdx) ||
          wrongAttemptOptions.includes(gate.optIdx)
        ) {
          return;
        }
        const gatePos = { r: nr, c: nc };
        posRef.current = gatePos;
        setPos(gatePos);
        setTimeout(() => onSelectPgOption(gate.optIdx), 60);
        return;
      }

      const nextPos = { r: nr, c: nc };
      posRef.current = nextPos;
      setPos(nextPos);
    },
    [
      disabled,
      pos,
      hazards,
      hasKey,
      keySpot,
      hiddenOptions,
      wrongAttemptOptions,
      onSelectPgOption,
      onPenaltyPoints,
      triggerShock,
    ]
  );

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w') {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (key === 'arrowdown' || key === 's') {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (key === 'arrowleft' || key === 'a') {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (key === 'arrowright' || key === 'd') {
        e.preventDefault();
        movePlayer(0, 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, movePlayer]);

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={shockFlash ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.32, 0.32) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        shockFlash
          ? 'border-danger border-b-danger-lip'
          : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div aria-hidden="true" className="h-1.5 w-full bg-accent" />
      <div className="flex-1 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* KIRI: PANGGUNG LABIRIN 7x7 + KONTROLER ARCADE */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3.5">
          {/* Status Misi Labirin */}
          <div className="w-full max-w-[330px] flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle">
            <div className="flex items-center gap-2">
              <motion.div
                transformTemplate={safeTransformTemplate}
                animate={
                  hasKey
                    ? { rotate: [0, -15, 15, 0], scale: [1, 1.15, 1.15, 1] }
                    : { rotate: 0, scale: 1 }
                }
                transition={{ duration: safeDuration(0.45, 0.45) }}
              >
                <GoldenKeySvg className={`w-6 h-6 ${hasKey ? '' : 'opacity-45 grayscale'}`} />
              </motion.div>
              <span
                className={`text-xs font-extrabold ${
                  hasKey ? 'text-success-text' : 'text-reward-text'
                }`}
              >
                {hasKey ? 'GERBANG A–D TERBUKA!' : 'MISI 1: AMBIL KUNCI EMAS'}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle font-mono text-[10px] font-bold text-text-secondary">
              WASD / ↑↓←→
            </span>
          </div>

          {/* Papan Labirin Beveled Stone/Steel */}
          <div className="relative p-3 rounded-2xl bg-slate-200/90 dark:bg-[#0B1020] border-2 border-slate-400 dark:border-slate-700 border-b-4 border-b-slate-500/80 dark:border-b-slate-950 shadow-inner">
            <div className="grid grid-cols-7 gap-1.5">
              {MAZE_GRID.map((row, rIdx) =>
                row.map((cell, cIdx) => {
                  const isPlayer = pos.r === rIdx && pos.c === cIdx;
                  const isKeyTile =
                    !hasKey && keySpot.r === rIdx && keySpot.c === cIdx;
                  const isLaser = hazards.some(
                    (h) => h.r === rIdx && h.c === cIdx
                  );
                  const gate = MAZE_GATES.find(
                    (g) => g.r === rIdx && g.c === cIdx
                  );
                  const isEliminated =
                    gate && hiddenOptions.includes(gate.optIdx);
                  const isWrongLocked =
                    gate && wrongAttemptOptions.includes(gate.optIdx);
                  const isAdjacent =
                    Math.abs(pos.r - rIdx) + Math.abs(pos.c - cIdx) === 1 &&
                    cell === 0 &&
                    !isEliminated &&
                    !isWrongLocked;

                  if (cell === 1) {
                    return (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-slate-400 dark:bg-slate-800 border-2 border-slate-500/80 dark:border-slate-700 border-b-4 border-b-slate-600 dark:border-b-slate-950 relative overflow-hidden"
                      >
                        <div className="absolute inset-x-1 top-1 h-1 rounded-full bg-white/25 dark:bg-white/10" />
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`${rIdx}-${cIdx}`}
                      type="button"
                      disabled={disabled || !isAdjacent}
                      onClick={() => movePlayer(rIdx - pos.r, cIdx - pos.c)}
                      className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-xs font-extrabold transition-all focus:outline-none focus-visible:outline-none ${
                        isPlayer
                          ? 'bg-blue-100 dark:bg-blue-900/60 border-2 border-accent shadow-xs'
                          : isLaser
                            ? 'bg-rose-100 dark:bg-rose-950/90 border-2 border-rose-500'
                            : isKeyTile
                              ? 'bg-amber-100 dark:bg-amber-500/20 border-2 border-amber-400'
                              : gate
                                ? isEliminated
                                  ? 'bg-inset border border-dashed border-slate-400 dark:border-slate-700 text-text-muted'
                                  : isWrongLocked
                                    ? 'bg-rose-100 dark:bg-rose-950/80 border-2 border-rose-500 text-danger-text'
                                    : hasKey
                                      ? 'bg-emerald-500 text-[#0F131F] border-2 border-emerald-700 border-b-[3px] font-black shadow-xs'
                                      : 'bg-amber-100 dark:bg-reward-soft border-2 border-amber-400 text-reward-text'
                                : isAdjacent
                                  ? 'bg-blue-50 dark:bg-accent-soft border-2 border-blue-400/80 dark:border-accent/60 hover:bg-blue-200 dark:hover:bg-accent/35 cursor-pointer'
                                  : 'bg-surface border border-slate-300/80 dark:border-slate-800'
                      }`}
                    >
                      {isPlayer ? (
                        <motion.div
                          layoutId="maze-hero-bot"
                          transformTemplate={safeTransformTemplate}
                          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
                        >
                          <ExplorerBotSvg hasKey={hasKey} />
                        </motion.div>
                      ) : isLaser ? (
                        <motion.div
                          transformTemplate={safeTransformTemplate}
                          animate={{ scale: [0.92, 1.08, 1.02, 0.92], rotate: [0, 8, -8, 0] }}
                          transition={{ repeat: Infinity, duration: safeDuration(0.7, 0.7) }}
                        >
                          <LaserTrapSvg />
                        </motion.div>
                      ) : isKeyTile ? (
                        <motion.div
                          transformTemplate={safeTransformTemplate}
                          animate={{ y: [0, -3, 0], rotate: [-6, 6, -6] }}
                          transition={{ repeat: Infinity, duration: safeDuration(1.4, 1.4) }}
                        >
                          <GoldenKeySvg className="w-7 h-7" />
                        </motion.div>
                      ) : gate ? (
                        <span className="font-mono font-black text-sm">
                          {isEliminated || isWrongLocked
                            ? '×'
                            : OPTION_LETTERS[gate.optIdx]}
                        </span>
                      ) : isAdjacent ? (
                        <span className="w-2 h-2 rounded-full bg-accent/60" />
                      ) : null}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Kontroler D-Pad Arcade */}
          <div className="flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle">
            <div className="grid grid-cols-3 gap-1.5">
              <div />
              <button
                type="button"
                disabled={disabled}
                onClick={() => movePlayer(-1, 0)}
                aria-label="Gerak ke atas"
                className="p-2 rounded-xl bg-surface hover:bg-accent hover:text-white border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-950 active:border-b-[1.5px] active:translate-y-[1px] text-text-primary transition-all cursor-pointer focus:outline-none focus-visible:outline-none"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div />
              <button
                type="button"
                disabled={disabled}
                onClick={() => movePlayer(0, -1)}
                aria-label="Gerak ke kiri"
                className="p-2 rounded-xl bg-surface hover:bg-accent hover:text-white border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-950 active:border-b-[1.5px] active:translate-y-[1px] text-text-primary transition-all cursor-pointer focus:outline-none focus-visible:outline-none"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => movePlayer(1, 0)}
                aria-label="Gerak ke bawah"
                className="p-2 rounded-xl bg-surface hover:bg-accent hover:text-white border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-950 active:border-b-[1.5px] active:translate-y-[1px] text-text-primary transition-all cursor-pointer focus:outline-none focus-visible:outline-none"
              >
                <ArrowDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => movePlayer(0, 1)}
                aria-label="Gerak ke kanan"
                className="p-2 rounded-xl bg-surface hover:bg-accent hover:text-white border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-950 active:border-b-[1.5px] active:translate-y-[1px] text-text-primary transition-all cursor-pointer focus:outline-none focus-visible:outline-none"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-text-secondary max-w-44 leading-snug font-medium">
              Arahkan robot ke <strong className="text-reward-text">Kunci Emas</strong>,
              hindari <strong className="text-danger-text">Laser (-40 Poin)</strong>,
              lalu masuki gerbang jawaban!
            </p>
          </div>
        </div>

        {/* KANAN: KARTU GERBANG JAWABAN A-D */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const isCorrectHighlight =
              disabled && idx === question.correctOptionIndex;
            const isWrongHighlight =
              disabled &&
              idx === selectedOptionIndex &&
              idx !== question.correctOptionIndex;

            return (
              <div
                key={idx}
                className={`p-4 sm:p-5 rounded-xl border-2 border-b-4 flex items-center gap-3.5 transition-all ${
                  isEliminated
                    ? 'bg-inset/60 border-dashed border-slate-300 dark:border-border-subtle opacity-45'
                    : isWrongLocked || isWrongHighlight
                      ? 'bg-rose-50 dark:bg-rose-950/70 border-rose-500 border-b-rose-700'
                      : isCorrectHighlight
                        ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 border-b-emerald-700'
                        : hasKey
                          ? 'bg-emerald-50/40 dark:bg-emerald-500/8 border-emerald-300 dark:border-emerald-500/40 border-b-emerald-400/80 dark:border-b-slate-950'
                          : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950'
                }`}
              >
                <MazeGateBadgeSvg
                  letter={OPTION_LETTERS[idx]}
                  unlocked={hasKey || isCorrectHighlight}
                  blocked={isEliminated || isWrongLocked}
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-secondary block">
                    Gerbang {OPTION_LETTERS[idx]} ·{' '}
                    {idx === 0
                      ? 'Kiri Atas'
                      : idx === 1
                        ? 'Kanan Atas'
                        : idx === 2
                          ? 'Kiri Bawah'
                          : 'Kanan Bawah'}
                  </span>
                  <span className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug block mt-0.5">
                    {isEliminated ? 'Dihilangkan (50:50)' : opt}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
