'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 7. ALCHEMIST POTION LAB PG (Racik 2 Elemen Sesuai Formula; Salah = -45 Poin)
// ============================================================================
const ELEMENTS = [
  {
    id: 'fire',
    icon: '🔥',
    label: 'Api',
    liquid: '#EF4444',
    liquidLight: '#FCA5A5',
    color:
      'border-rose-400 dark:border-rose-400/60 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-200 border-b-rose-500/80 dark:border-b-rose-900',
  },
  {
    id: 'water',
    icon: '💧',
    label: 'Air',
    liquid: '#2563EB',
    liquidLight: '#93C5FD',
    color:
      'border-blue-400 dark:border-blue-400/60 bg-blue-50 dark:bg-accent-soft text-blue-700 dark:text-blue-200 border-b-blue-500/80 dark:border-b-blue-900',
  },
  {
    id: 'volt',
    icon: '⚡',
    label: 'Petir',
    liquid: '#F59E0B',
    liquidLight: '#FDE68A',
    color:
      'border-amber-400 dark:border-amber-400/60 bg-amber-50 dark:bg-reward-soft text-amber-800 dark:text-amber-200 border-b-amber-500/80 dark:border-b-amber-900',
  },
  {
    id: 'leaf',
    icon: '🌿',
    label: 'Alam',
    liquid: '#10B981',
    liquidLight: '#A7F3D0',
    color:
      'border-emerald-400 dark:border-emerald-400/60 bg-emerald-50 dark:bg-success-soft text-emerald-800 dark:text-emerald-200 border-b-emerald-500/80 dark:border-b-emerald-900',
  },
] as const;

const OPTION_FORMULAS: Array<[number, number]> = [
  [0, 1], // A: 🔥 + 💧
  [0, 2], // B: 🔥 + ⚡
  [1, 3], // C: 💧 + 🌿
  [2, 3], // D: ⚡ + 🌿
];

/** Bold-outline SVG Botol Ramuan Elemen */
function PotionFlaskSvg({
  liquid,
  liquidLight,
  size = 'md',
}: {
  liquid: string;
  liquidLight: string;
  size?: 'sm' | 'md';
}) {
  return (
    <svg
      viewBox="0 0 36 42"
      className={size === 'sm' ? 'w-6 h-7 shrink-0' : 'w-8 h-9 shrink-0'}
    >
      {/* Tutup Gabus */}
      <rect x="13" y="2" width="10" height="5" rx="2" fill="#B45309" stroke="#0F172A" strokeWidth="2" />
      {/* Leher Botol */}
      <rect x="14" y="7" width="8" height="7" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2" />
      {/* Badan Labu Kaca */}
      <path
        d="M14 14L6 29C4.6 32 6.8 38 11.5 38H24.5C29.2 38 31.4 32 30 29L22 14Z"
        fill="#F8FAFC"
        stroke="#0F172A"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Cairan Elemen di Dalam Botol */}
      <path
        d="M9.8 25.5L7.4 29.8C6.6 31.8 8.2 35.8 11.6 35.8H24.4C27.8 35.8 29.4 31.8 28.6 29.8L26.2 25.5Z"
        fill={liquid}
      />
      {/* Kilau Kaca & Gelembung */}
      <circle cx="15" cy="31" r="2" fill={liquidLight} />
      <circle cx="21.5" cy="29" r="1.4" fill={liquidLight} />
      <line x1="12" y1="20" x2="9.5" y2="25" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

/** Bold-outline SVG Kuali Alkimia Mendidih */
function CauldronSvg({
  liquidColor,
  bubbling,
  unstable,
}: {
  liquidColor: string;
  bubbling: boolean;
  unstable: boolean;
}) {
  return (
    <svg viewBox="0 0 116 92" className="w-28 sm:w-32 h-auto shrink-0 overflow-visible drop-shadow-xs">
      {/* Gelembung uap ramuan */}
      <motion.circle
        cx="42"
        cy="18"
        r="5.5"
        fill={unstable ? '#F43F5E' : liquidColor}
        stroke="#0F172A"
        strokeWidth="1.8"
        animate={{ y: bubbling ? [4, -10, 4] : [0, -4, 0], opacity: [0.9, 0.3, 0.9] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      />
      <motion.circle
        cx="60"
        cy="11"
        r="7"
        fill={unstable ? '#FB7185' : liquidColor}
        stroke="#0F172A"
        strokeWidth="1.8"
        animate={{ y: bubbling ? [6, -12, 6] : [0, -5, 0], opacity: [0.95, 0.35, 0.95] }}
        transition={{ repeat: Infinity, duration: 1.8, delay: 0.25 }}
      />
      <motion.circle
        cx="75"
        cy="19"
        r="4.5"
        fill={unstable ? '#FBBF24' : liquidColor}
        stroke="#0F172A"
        strokeWidth="1.8"
        animate={{ y: bubbling ? [4, -9, 4] : [0, -3, 0], opacity: [0.85, 0.25, 0.85] }}
        transition={{ repeat: Infinity, duration: 1.35, delay: 0.5 }}
      />

      {/* Cairan di Mulut Kuali */}
      <ellipse
        cx="58"
        cy="34"
        rx="34"
        ry="9"
        fill={unstable ? '#EF4444' : liquidColor}
        stroke="#0F172A"
        strokeWidth="2.6"
      />

      {/* Gagang Kuali Kiri & Kanan */}
      <path d="M24 44C14 44 14 58 24 58" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M92 44C102 44 102 58 92 58" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />

      {/* Badan Besi Kuali */}
      <path
        d="M22 36C20 63 34 80 58 80C82 80 96 63 94 36Z"
        fill="#334155"
        stroke="#0F172A"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Bibir Kuali */}
      <rect x="18" y="30" width="80" height="9" rx="4.5" fill="#475569" stroke="#0F172A" strokeWidth="2.8" />
      {/* Kilau Besi */}
      <path d="M32 48C32 58 37 66 44 70" fill="none" stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round" opacity="0.65" />

      {/* Kaki Kuali & Bara Api */}
      <path d="M36 78L31 87H40Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <path d="M80 78L85 87H76Z" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
      <path
        d="M46 88C48 79 53 79 55 84C57 76 62 77 64 84C66 80 69 81 70 88Z"
        fill="#F97316"
        stroke="#0F172A"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export default function AlchemistPotionPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [selectedVials, setSelectedVials] = useState<number[]>([]);
  const [unstableFlash, setUnstableFlash] = useState<boolean>(false);

  const handlePickVial = (elIdx: number) => {
    if (disabled || selectedVials.includes(elIdx)) return;

    const next = [...selectedVials, elIdx];
    if (next.length < 2) {
      setSelectedVials(next);
      return;
    }

    const sorted = [...next].sort((a, b) => a - b);
    const matchedOptionIdx = OPTION_FORMULAS.findIndex(
      ([f1, f2]) => f1 === sorted[0] && f2 === sorted[1]
    );

    setSelectedVials([]);

    if (
      matchedOptionIdx === -1 ||
      hiddenOptions.includes(matchedOptionIdx) ||
      wrongAttemptOptions.includes(matchedOptionIdx)
    ) {
      setUnstableFlash(true);
      setTimeout(() => setUnstableFlash(false), 450);
      onPenaltyPoints?.(
        45,
        '⚗️ Reaksi Kuali Tidak Stabil! Campuran meledak (-45 Poin)'
      );
      return;
    }

    onSelectPgOption(matchedOptionIdx);
  };

  const activeCauldronColor =
    selectedVials.length > 0
      ? ELEMENTS[selectedVials[0]].liquid
      : '#10B981';

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={unstableFlash ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.35, 0.35) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        unstableFlash
          ? 'border-danger border-b-danger-lip'
          : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div aria-hidden="true" className="h-1.5 w-full bg-success" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* MEJA ALKIMIA: KUALI MENDIDIH + 4 BOTOL RAMUAN ELEMEN */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 px-4 py-3.5 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle">
          <div className="flex items-center gap-4">
            <CauldronSvg
              liquidColor={activeCauldronColor}
              bubbling={selectedVials.length > 0}
              unstable={unstableFlash}
            />
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-success-soft border border-emerald-300 dark:border-success/40 text-[10px] font-black uppercase tracking-wider text-success-text">
                {selectedVials.length === 1
                  ? `1/2 ELEMEN DI KUALI: ${ELEMENTS[selectedVials[0]].label.toUpperCase()}`
                  : 'MEJA RACIK ALKIMIA (0/2)'}
              </span>
              <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug max-w-md">
                Tuangkan <strong>2 botol elemen</strong> ke kuali sesuai resep
                jawaban benar! Campuran tidak valid meledak{' '}
                <strong className="text-danger-text">(-45 Poin)</strong>.
              </p>
            </div>
          </div>

          {/* 4 Botol Kaca Elemen Interaktif */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {ELEMENTS.map((el, eIdx) => {
              const active = selectedVials.includes(eIdx);
              return (
                <motion.button
                  key={el.id}
                  type="button"
                  transformTemplate={safeTransformTemplate}
                  whileHover={!disabled ? { y: -3, rotate: -4 } : undefined}
                  whileTap={!disabled ? { scale: 0.94, rotate: 12 } : undefined}
                  disabled={disabled}
                  onClick={() => handlePickVial(eIdx)}
                  className={`px-3.5 py-2 rounded-xl border-2 border-b-4 text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer disabled:opacity-40 focus:outline-none focus-visible:outline-none ${
                    active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white border-b-slate-700 dark:border-b-slate-300 -translate-y-1 shadow-md'
                      : el.color
                  }`}
                >
                  <PotionFlaskSvg
                    liquid={el.liquid}
                    liquidLight={el.liquidLight}
                    size="sm"
                  />
                  <div className="text-left leading-tight">
                    <span className="block text-[10px] opacity-80">
                      {active ? 'Dituang!' : 'Tuang'}
                    </span>
                    <span className="block text-xs font-black">
                      {el.icon} {el.label}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* 4 KARTU RESEP FORMULA JAWABAN A-D */}
        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const [f1, f2] = OPTION_FORMULAS[idx];
            const el1 = ELEMENTS[f1];
            const el2 = ELEMENTS[f2];
            const hasFirstMatch =
              selectedVials.length === 1 &&
              (selectedVials[0] === f1 || selectedVials[0] === f2);

            if (isEliminated) {
              return (
                <div
                  key={idx}
                  className="min-h-44 rounded-xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex items-center justify-center text-xs text-text-muted font-bold"
                >
                  Formula Dihapus (50:50)
                </div>
              );
            }

            let cardClass =
              'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950';
            if (isWrongLocked) {
              cardClass =
                'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-75';
            } else if (disabled) {
              if (idx === question.correctOptionIndex) {
                cardClass =
                  'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                cardClass =
                  'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700';
              } else {
                cardClass =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-40';
              }
            } else if (hasFirstMatch) {
              cardClass =
                'bg-emerald-50/60 dark:bg-success-soft/60 border-emerald-400 border-b-emerald-600';
            }

            return (
              <div
                key={idx}
                className={`p-4 sm:p-5 rounded-xl border-2 border-b-4 flex flex-col items-center justify-between text-center transition-all ${cardClass}`}
              >
                {/* Header Formula + Diagram 2 Botol Mini */}
                <div className="w-full flex flex-col items-center gap-2">
                  <span className="px-3 py-0.5 rounded-full bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 font-mono text-[11px] font-black text-reward-text">
                    FORMULA {OPTION_LETTERS[idx]}
                  </span>

                  <div className="flex items-center justify-center gap-2 px-3 py-1.5 rounded-xl bg-surface border border-slate-300 dark:border-border-subtle">
                    <PotionFlaskSvg
                      liquid={el1.liquid}
                      liquidLight={el1.liquidLight}
                      size="sm"
                    />
                    <span className="font-mono text-sm font-black text-text-muted">
                      +
                    </span>
                    <PotionFlaskSvg
                      liquid={el2.liquid}
                      liquidLight={el2.liquidLight}
                      size="sm"
                    />
                  </div>
                </div>

                <span className="font-heading text-base sm:text-lg font-bold text-text-primary leading-snug my-3">
                  {opt}
                </span>

                <span className="text-[11px] font-bold text-text-secondary">
                  {el1.icon} {el1.label} + {el2.icon} {el2.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
