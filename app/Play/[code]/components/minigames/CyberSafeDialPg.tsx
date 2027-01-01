'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDelay, safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 6. CYBER SAFE DIAL PG (Pintu Brankas Baja + Roda Kombinasi Bergerigi + Palang Kunci)
// ============================================================================

/** SVG Roda Pemutar Kombinasi Bergerigi (Berputar mulus mengikuti sektor aktif) */
function VaultDialWheelSvg({
  angleDeg,
  isUnlocked,
}: {
  angleDeg: number;
  isUnlocked: boolean;
}) {
  return (
    <motion.svg
      viewBox="0 0 180 180"
      animate={{ rotate: angleDeg }}
      transition={{ type: 'spring', stiffness: 220, damping: 20 }}
      className="w-40 h-40 sm:w-44 sm:h-44 pointer-events-none select-none"
    >
      {/* Gerigi luar 16 gigi */}
      {Array.from({ length: 16 }).map((_, i) => (
        <rect
          key={i}
          x="85"
          y="4"
          width="10"
          height="14"
          rx="2.5"
          fill={isUnlocked ? '#10B981' : '#F59E0B'}
          stroke="#0F172A"
          strokeWidth="2"
          transform={`rotate(${i * 22.5} 90 90)`}
        />
      ))}

      {/* Cincin Baja Utama */}
      <circle
        cx="90"
        cy="90"
        r="74"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="3.5"
      />
      <circle
        cx="90"
        cy="90"
        r="64"
        fill="none"
        stroke={isUnlocked ? '#34D399' : '#FBBF24'}
        strokeWidth="2.5"
        strokeDasharray="6 4"
      />

      {/* 4 Ruji Batang Pemutar */}
      {[0, 90, 180, 270].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 90 90)`}>
          <rect
            x="84"
            y="24"
            width="12"
            height="36"
            rx="4"
            fill="#64748B"
            stroke="#0F172A"
            strokeWidth="2.2"
          />
          <circle
            cx="90"
            cy="30"
            r="3.2"
            fill={deg === 0 ? '#FACC15' : '#CBD5E1'}
          />
        </g>
      ))}

      {/* Hub Tengah */}
      <circle
        cx="90"
        cy="90"
        r="34"
        fill="#0F172A"
        stroke={isUnlocked ? '#10B981' : '#F59E0B'}
        strokeWidth="3.2"
      />
    </motion.svg>
  );
}

export default function CyberSafeDialPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
}: PgMiniGameProps) {
  const [dialIdx, setDialIdx] = useState<number>(0);

  const isBlockedOption = (idx: number) =>
    hiddenOptions.includes(idx) || wrongAttemptOptions.includes(idx);

  const activeDialIdx = isBlockedOption(dialIdx)
    ? ([0, 1, 2, 3].find((i) => !isBlockedOption(i)) ?? dialIdx)
    : dialIdx;

  const rotateDial = (step: number) => {
    if (disabled) return;
    setDialIdx((prev) => {
      const start = isBlockedOption(prev)
        ? ([0, 1, 2, 3].find((i) => !isBlockedOption(i)) ?? prev)
        : prev;
      for (let offset = 1; offset <= 4; offset++) {
        const candidate = (start + step * offset + 16) % 4;
        if (!isBlockedOption(candidate)) {
          return candidate;
        }
      }
      return start;
    });
  };

  const isCurrentBlocked =
    hiddenOptions.includes(activeDialIdx) ||
    wrongAttemptOptions.includes(activeDialIdx);

  const isUnlockedSuccess =
    disabled && selectedOptionIndex === question.correctOptionIndex;
  const isUnlockedFailed =
    disabled &&
    selectedOptionIndex !== undefined &&
    selectedOptionIndex !== question.correctOptionIndex;

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={isUnlockedFailed ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.34, 0.34) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        isUnlockedSuccess
          ? 'border-emerald-500 border-b-emerald-700'
          : isUnlockedFailed
            ? 'border-danger border-b-danger-lip'
            : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div
        aria-hidden="true"
        className={`h-1.5 w-full ${
          isUnlockedSuccess ? 'bg-success' : 'bg-reward'
        }`}
      />
      <div className="flex-1 p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* KIRI: PINTU BRANKAS BAJA MEKANIK DENGAN ENGSEL, BAUT, PALANG KUNCI & DIAL */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3.5">
          <div className="relative w-full max-w-[330px] rounded-2xl bg-slate-200 dark:bg-[#101726] border-2 border-slate-400 dark:border-slate-600 border-b-4 border-b-slate-500/80 dark:border-b-slate-950 p-4 flex flex-col items-center shadow-inner">
            {/* 2 Engsel Baja Berat di Sisi Kiri */}
            <div
              aria-hidden="true"
              className="absolute -left-2 top-8 w-3.5 h-10 rounded-r-md bg-slate-500 dark:bg-slate-600 border-2 border-slate-900"
            />
            <div
              aria-hidden="true"
              className="absolute -left-2 bottom-8 w-3.5 h-10 rounded-r-md bg-slate-500 dark:bg-slate-600 border-2 border-slate-900"
            />

            {/* 3 Palang Kunci Baja di Sisi Kanan (Bergeser Terbuka saat UNLOCK Berhasil!) */}
            <div
              aria-hidden="true"
              className="absolute -right-2.5 top-1/2 -translate-y-1/2 flex flex-col gap-5"
            >
              {[0, 1, 2].map((bolt) => (
                <motion.div
                  key={bolt}
                  transformTemplate={safeTransformTemplate}
                  animate={{ x: isUnlockedSuccess ? -14 : 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 280,
                    damping: 20,
                    delay: safeDelay(bolt * 0.06, 0),
                  }}
                  className={`w-6 h-4 rounded-r-md border-2 border-slate-900 shadow-xs ${
                    isUnlockedSuccess
                      ? 'bg-emerald-400'
                      : isUnlockedFailed
                        ? 'bg-rose-500'
                        : 'bg-amber-400'
                  }`}
                />
              ))}
            </div>

            {/* 4 Baut Rivet Sudut Pintu */}
            <span className="absolute top-2.5 left-3 w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600 border border-slate-700" />
            <span className="absolute top-2.5 right-3 w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600 border border-slate-700" />
            <span className="absolute bottom-2.5 left-3 w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600 border border-slate-700" />
            <span className="absolute bottom-2.5 right-3 w-2.5 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600 border border-slate-700" />

            {/* Indikator Status Brankas Atas */}
            <div className="mb-1.5 flex items-center gap-2 px-3 py-0.5 rounded-full bg-surface border border-slate-300 dark:border-slate-700">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isUnlockedSuccess
                    ? 'bg-emerald-500'
                    : isUnlockedFailed
                      ? 'bg-rose-500'
                      : 'bg-amber-400 animate-pulse'
                }`}
              />
              <span className="font-mono text-[10px] font-black uppercase tracking-wider text-text-primary">
                {isUnlockedSuccess
                  ? 'BRANKAS TERBUKA!'
                  : isUnlockedFailed
                    ? 'KOMBINASI SALAH'
                    : 'VAULT LOCK ACTIVE'}
              </span>
            </div>

            {/* Panah Penunjuk Mekanis Atas */}
            <svg viewBox="0 0 24 14" className="w-5 h-3 -mb-1 z-10">
              <polygon
                points="12,13 2,1 22,1"
                fill={isUnlockedSuccess ? '#10B981' : '#EF4444'}
                stroke="#0F172A"
                strokeWidth="2"
              />
            </svg>

            {/* Roda Kombinasi Bergerigi + 4 Tombol Sektor A/B/C/D */}
            <div className="relative w-52 h-52 sm:w-56 sm:h-56 flex items-center justify-center">
              <VaultDialWheelSvg
                angleDeg={activeDialIdx * 90}
                isUnlocked={isUnlockedSuccess}
              />

              {[
                { idx: 0, pos: 'top-0 left-1/2 -translate-x-1/2' },
                { idx: 1, pos: 'right-0 top-1/2 -translate-y-1/2' },
                { idx: 2, pos: 'bottom-0 left-1/2 -translate-x-1/2' },
                { idx: 3, pos: 'left-0 top-1/2 -translate-y-1/2' },
              ].map(({ idx, pos }) => {
                const active = activeDialIdx === idx;
                const eliminated = hiddenOptions.includes(idx);
                const wrong = wrongAttemptOptions.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={disabled || eliminated || wrong}
                    onClick={() => setDialIdx(idx)}
                    className={`absolute ${pos} z-10 w-10 h-10 rounded-full border-2 font-mono text-xs font-black flex items-center justify-center transition-all cursor-pointer disabled:cursor-default focus:outline-none focus-visible:outline-none ${
                      eliminated
                        ? 'bg-inset border-slate-300 dark:border-border-subtle text-text-muted opacity-50'
                        : wrong
                          ? 'bg-rose-100 dark:bg-rose-950 border-rose-500 text-rose-700 dark:text-rose-200'
                          : active
                            ? 'bg-reward border-slate-900 dark:border-white text-[#0F131F] scale-110 shadow-md'
                            : 'bg-surface border-slate-400 dark:border-slate-600 text-text-primary hover:border-reward'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </button>
                );
              })}

              {/* Layar Readout Digital Tengah */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[9px] font-mono font-bold text-slate-300 uppercase tracking-widest">
                  SEKTOR
                </span>
                <span
                  className={`font-heading text-2xl font-black leading-none mt-0.5 ${
                    isUnlockedSuccess ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {isUnlockedSuccess ? 'OPEN' : OPTION_LETTERS[activeDialIdx]}
                </span>
              </div>
            </div>
          </div>

          {/* Tombol Putar Kiri / UNLOCK / Putar Kanan */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              disabled={disabled}
              onClick={() => rotateDial(-1)}
              className="px-3.5 py-2 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-900 active:border-b-[1.5px] active:translate-y-[1px] text-xs font-bold text-text-primary cursor-pointer disabled:opacity-40 transition-all focus:outline-none focus-visible:outline-none"
            >
              ↺ Putar Kiri
            </button>
            <button
              type="button"
              disabled={disabled || isCurrentBlocked}
              onClick={() => onSelectPgOption(activeDialIdx)}
              className="px-5 py-2 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs font-black disabled:opacity-40 cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
            >
              UNLOCK [{OPTION_LETTERS[activeDialIdx]}]
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => rotateDial(1)}
              className="px-3.5 py-2 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-900 active:border-b-[1.5px] active:translate-y-[1px] text-xs font-bold text-text-primary cursor-pointer disabled:opacity-40 transition-all focus:outline-none focus-visible:outline-none"
            >
              Putar Kanan ↻
            </button>
          </div>
        </div>

        {/* KANAN: 4 KARTU KOMBINASI SEKTOR A-D */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const isDialed = activeDialIdx === idx && !disabled;

            let boxStyle =
              'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 hover:border-reward';
            if (isEliminated) {
              boxStyle =
                'bg-inset/60 border-dashed border-slate-300 dark:border-border-subtle border-b-slate-300/70 opacity-45';
            } else if (isWrongLocked) {
              boxStyle =
                'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-75';
            } else if (disabled) {
              if (idx === question.correctOptionIndex) {
                boxStyle =
                  'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                boxStyle =
                  'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700';
              } else {
                boxStyle =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-45';
              }
            } else if (isDialed) {
              boxStyle =
                'bg-amber-50 dark:bg-reward-soft border-amber-500 dark:border-reward border-b-amber-600 dark:border-b-amber-700 ring-2 ring-amber-400/35';
            }

            return (
              <motion.button
                key={idx}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={!disabled && !isEliminated && !isWrongLocked ? { y: -2 } : undefined}
                disabled={disabled || isEliminated || isWrongLocked}
                onClick={() => setDialIdx(idx)}
                className={`p-4 sm:p-5 rounded-xl border-2 border-b-4 active:translate-y-[2px] flex items-center justify-between gap-3 text-left transition-all cursor-pointer disabled:cursor-default focus:outline-none focus-visible:outline-none ${boxStyle}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl border-2 font-mono text-sm font-black flex items-center justify-center shrink-0 ${
                      isDialed
                        ? 'bg-reward border-slate-900 dark:border-amber-300 text-[#0F131F]'
                        : 'bg-amber-100 dark:bg-reward-soft border-amber-300 dark:border-reward/45 text-reward-text'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-text-secondary block">
                      {isDialed ? '● Sektor Terpilih' : `Sektor ${OPTION_LETTERS[idx]}`}
                    </span>
                    <span className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug block mt-0.5">
                      {isEliminated ? 'Dihilangkan (50:50)' : opt}
                    </span>
                  </div>
                </div>

                {disabled && idx === question.correctOptionIndex && (
                  <CheckCircle2 className="w-5 h-5 text-success-text shrink-0" />
                )}
                {disabled &&
                  idx === selectedOptionIndex &&
                  idx !== question.correctOptionIndex && (
                    <XCircle className="w-5 h-5 text-danger-text shrink-0" />
                  )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
