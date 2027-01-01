'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 8. CYBER GATE CATCHER PG (Tangkap Kapsul Jatuh & Hindari Virus -45 Poin)
// ============================================================================

/** Bold-outline SVG Malware Virus Drone yang turun di jalur */
function MalwareDroneSvg() {
  return (
    <svg viewBox="0 0 44 40" className="w-10 h-9 drop-shadow-sm">
      {/* Kaki/Antena Virus */}
      <line x1="8" y1="8" x2="15" y2="15" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="36" y1="8" x2="29" y2="15" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="6" y1="26" x2="14" y2="23" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="38" y1="26" x2="30" y2="23" stroke="#0F172A" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="7" cy="7" r="2.8" fill="#EF4444" stroke="#0F172A" strokeWidth="1.6" />
      <circle cx="37" cy="7" r="2.8" fill="#EF4444" stroke="#0F172A" strokeWidth="1.6" />
      {/* Badan Malware */}
      <path
        d="M12 16C12 10.5 16.5 7 22 7C27.5 7 32 10.5 32 16V26C32 30 28 33 22 33C16 33 12 30 12 26V16Z"
        fill="#DC2626"
        stroke="#0F172A"
        strokeWidth="2.6"
      />
      {/* Mata Marah */}
      <polygon points="15,17 20,19.5 15,21" fill="#FEF08A" />
      <polygon points="29,17 24,19.5 29,21" fill="#FEF08A" />
      {/* Mulut Bergerigi */}
      <path d="M16 26L19 24L22 26L25 24L28 26" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Bold-outline SVG Portal Gate Header di puncak tiap jalur */
function EnergyPortalArchSvg({ letter, active }: { letter: string; active: boolean }) {
  return (
    <svg viewBox="0 0 110 28" className="w-24 h-6 shrink-0">
      <path
        d="M8 24V12C8 6.5 13 3 20 3H90C97 3 102 6.5 102 12V24"
        fill={active ? '#2563EB' : '#475569'}
        stroke="#0F172A"
        strokeWidth="2.5"
      />
      <rect x="20" y="9" width="70" height="14" rx="5" fill="#0F172A" />
      <text
        x="55"
        y="19.5"
        textAnchor="middle"
        fill={active ? '#38BDF8' : '#CBD5E1'}
        fontSize="10.5"
        fontWeight="900"
        fontFamily="monospace"
      >
        GATE {letter}
      </text>
    </svg>
  );
}

/** Bold-outline SVG Magnetic Catcher Paddle */
function CatcherPaddleSvg({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 130 28" className="w-full max-w-[140px] h-7">
      {/* Magnet penjepit kiri & kanan */}
      <rect x="6" y="4" width="14" height="20" rx="4" fill={active ? '#F59E0B' : '#64748B'} stroke="#0F172A" strokeWidth="2.2" />
      <rect x="110" y="4" width="14" height="20" rx="4" fill={active ? '#F59E0B' : '#64748B'} stroke="#0F172A" strokeWidth="2.2" />
      {/* Badan Catcher */}
      <rect x="18" y="8" width="94" height="15" rx="6" fill={active ? '#2563EB' : '#334155'} stroke="#0F172A" strokeWidth="2.4" />
      {/* Garis medan magnet atas */}
      {active && (
        <path d="M32 5H98" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" strokeDasharray="6 4" />
      )}
      <text
        x="65"
        y="18.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="8.5"
        fontWeight="900"
        fontFamily="monospace"
      >
        {active ? '▲ CATCHER AKTIF' : 'KLIK TANGKAP'}
      </text>
    </svg>
  );
}

export default function CyberGateCatcherPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [catcherLane, setCatcherLane] = useState<number>(0);
  const catcherLaneRef = useRef<number>(0);
  const [dropProgress, setDropProgress] = useState<number>(0);
  const dropProgressRef = useRef<number>(0);
  const [virusLane, setVirusLane] = useState<number>(2);
  const virusLaneRef = useRef<number>(2);
  const [virusHitFlash, setVirusHitFlash] = useState<boolean>(false);

  useEffect(() => {
    catcherLaneRef.current = catcherLane;
  }, [catcherLane]);

  // Gerakkan kapsul & virus secara murni
  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      if (dropProgressRef.current + 6 >= 100) {
        if (catcherLaneRef.current === virusLaneRef.current) {
          setVirusHitFlash(true);
          setTimeout(() => setVirusHitFlash(false), 380);
          onPenaltyPoints?.(45, '☠️ Terkena Virus Malware! -45 Poin');
        }
        const nextVirus = (virusLaneRef.current + 1) % 4;
        virusLaneRef.current = nextVirus;
        dropProgressRef.current = 0;
        setVirusLane(nextVirus);
        setDropProgress(0);
      } else {
        dropProgressRef.current += 6;
        setDropProgress(dropProgressRef.current);
      }
    }, 110);
    return () => clearInterval(timer);
  }, [disabled, onPenaltyPoints]);

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        setCatcherLane((l) => Math.max(0, l - 1));
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        setCatcherLane((l) => Math.min(3, l + 1));
      } else if (e.key === 'Enter' || e.key === ' ') {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'BUTTON' ||
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.tagName === 'A')
        ) {
          return;
        }
        const lane = catcherLaneRef.current;
        if (
          !hiddenOptions.includes(lane) &&
          !wrongAttemptOptions.includes(lane)
        ) {
          e.preventDefault();
          onSelectPgOption(lane);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, hiddenOptions, wrongAttemptOptions, onSelectPgOption]);

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={virusHitFlash ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.32, 0.32) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        virusHitFlash
          ? 'border-danger border-b-danger-lip'
          : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div aria-hidden="true" className="h-1.5 w-full bg-accent" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div className="px-4 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary flex flex-wrap items-center justify-between gap-2">
          <span>
            ⚡ Klik jalur atau gunakan <strong>Panah ← → + Enter/Spasi</strong>{' '}
            untuk menangkap kapsul energi benar — hindari{' '}
            <strong className="text-danger-text">Malware Merah (-45 Poin)</strong>!
          </span>
          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-accent-text">
            4-LANE CONDUIT
          </span>
        </div>

        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const isCatcherHere = catcherLane === idx && !disabled;
            const hasVirus = virusLane === idx && !disabled;

            if (isEliminated) {
              return (
                <div
                  key={idx}
                  className="min-h-56 rounded-2xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex items-center justify-center text-xs text-text-muted font-bold"
                >
                  Jalur Nonaktif (50:50)
                </div>
              );
            }

            let laneStyle =
              'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 hover:border-accent';
            if (isWrongLocked) {
              laneStyle =
                'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-75';
            } else if (disabled) {
              if (idx === question.correctOptionIndex) {
                laneStyle =
                  'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                laneStyle =
                  'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700';
              } else {
                laneStyle =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-40';
              }
            } else if (isCatcherHere) {
              laneStyle =
                'bg-blue-50/75 dark:bg-accent-soft/65 border-accent border-b-accent-lip';
            }

            return (
              <motion.button
                key={idx}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={!disabled && !isWrongLocked ? { y: -2 } : undefined}
                disabled={disabled || isWrongLocked}
                onClick={() => {
                  setCatcherLane(idx);
                  onSelectPgOption(idx);
                }}
                className={`relative min-h-56 p-3.5 rounded-2xl border-2 border-b-4 active:translate-y-[2px] flex flex-col items-center justify-between overflow-hidden transition-colors cursor-pointer disabled:cursor-default focus:outline-none focus-visible:outline-none ${laneStyle}`}
              >
                {/* Rel Energi Vertikal di Latar Jalur */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-8 left-1/2 -translate-x-1/2 w-1.5 rounded-full bg-slate-300/70 dark:bg-slate-700/60"
                />

                {/* Puncak Portal Gate SVG */}
                <div className="relative z-10 w-full flex flex-col items-center">
                  <EnergyPortalArchSvg
                    letter={OPTION_LETTERS[idx]}
                    active={isCatcherHere}
                  />
                </div>

                {/* Malware Drone Turun Dinamis */}
                {hasVirus && (
                  <div
                    style={{ top: `${14 + dropProgress * 0.56}%` }}
                    className="pointer-events-none absolute right-2.5 z-20 flex flex-col items-center"
                  >
                    <MalwareDroneSvg />
                    <span className="-mt-1 px-1.5 py-0.5 rounded bg-danger border border-rose-300 text-[9px] font-black text-white shadow-xs">
                      VIRUS
                    </span>
                  </div>
                )}

                {/* Kapsul Energi Jawaban */}
                <div className="relative z-10 w-full my-3 px-3.5 py-3 rounded-2xl bg-surface border-2 border-blue-400 dark:border-accent/65 border-b-4 border-b-blue-500/80 dark:border-b-slate-950 text-center shadow-xs">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-accent-text">
                      Kapsul {OPTION_LETTERS[idx]}
                    </span>
                  </div>
                  <span className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug block">
                    {opt}
                  </span>
                </div>

                {/* Magnetic Catcher Paddle di Dasar Jalur */}
                <div className="relative z-10 w-full flex justify-center">
                  {isCatcherHere ? (
                    <motion.div
                      layoutId="catcher-paddle-active"
                      transformTemplate={safeTransformTemplate}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      className="w-full flex justify-center"
                    >
                      <CatcherPaddleSvg active />
                    </motion.div>
                  ) : (
                    <CatcherPaddleSvg active={false} />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
