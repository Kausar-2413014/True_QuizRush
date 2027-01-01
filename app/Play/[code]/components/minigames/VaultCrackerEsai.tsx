'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Delete, RotateCcw, Unlock } from 'lucide-react';
import { EsaiMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 10. VAULT CRACKER ESAI (Kepingan Huruf + Kepingan Jebakan Alarm -30 Poin)
// ============================================================================

/** Bold-outline SVG Gembok Sandi Brankas + Lampu Sirine Alarm */
function CipherPadlockSvg({
  unlocked,
  alarmOn,
}: {
  unlocked: boolean;
  alarmOn: boolean;
}) {
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14 shrink-0 overflow-visible drop-shadow-xs">
      {/* Lengkung Shackle Gembok (Terangkat saat dibuka) */}
      <motion.path
        d="M20 28V18C20 11.4 25.4 6 32 6C38.6 6 44 11.4 44 18V28"
        fill="none"
        stroke="#0F172A"
        strokeWidth="9.5"
        strokeLinecap="round"
        animate={{ y: unlocked ? -7 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      />
      <motion.path
        d="M20 28V18C20 11.4 25.4 6 32 6C38.6 6 44 11.4 44 18V28"
        fill="none"
        stroke={unlocked ? '#34D399' : '#CBD5E1'}
        strokeWidth="5"
        strokeLinecap="round"
        animate={{ y: unlocked ? -7 : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
      />
      {/* Badan Gembok Baja */}
      <rect
        x="12"
        y="26"
        width="40"
        height="32"
        rx="8"
        fill={alarmOn ? '#EF4444' : unlocked ? '#10B981' : '#F59E0B'}
        stroke="#0F172A"
        strokeWidth="3"
      />
      {/* Panel Layar Gembok */}
      <rect x="18" y="33" width="28" height="18" rx="4" fill="#0F172A" />
      <circle
        cx="32"
        cy="40"
        r="3.2"
        fill={alarmOn ? '#FCA5A5' : unlocked ? '#34D399' : '#FBBF24'}
      />
      <rect
        x="30.5"
        y="42"
        width="3"
        height="5.5"
        rx="1"
        fill={alarmOn ? '#FCA5A5' : unlocked ? '#34D399' : '#FBBF24'}
      />
    </svg>
  );
}

export default function VaultCrackerEsai({
  question,
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
  onPenaltyPoints,
}: EsaiMiniGameProps) {
  const [alarmFlash, setAlarmFlash] = useState<boolean>(false);

  const primaryKeyword = useMemo(
    () => (question.referenceKeywords[0] || '').trim(),
    [question.referenceKeywords]
  );

  const mixedTiles = useMemo(() => {
    const chars = primaryKeyword.split('').map((ch, idx) => ({
      id: `real-${idx}-${ch}`,
      ch,
      isTrap: false,
    }));
    const traps = [
      { id: 'trap-1', ch: '#', isTrap: true },
      { id: 'trap-2', ch: '@', isTrap: true },
      { id: 'trap-3', ch: '*', isTrap: true },
    ];
    const combined = [...chars, ...traps];
    for (let i = combined.length - 1; i > 0; i--) {
      const j = (i * 7 + primaryKeyword.length * 3) % (i + 1);
      [combined[i], combined[j]] = [combined[j], combined[i]];
    }
    return combined;
  }, [primaryKeyword]);

  const pinSlots = Math.min(12, Math.max(4, primaryKeyword.length));
  const filledPins = Math.min(pinSlots, essayValue.trim().length);

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={alarmFlash ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.34, 0.34) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        alarmFlash
          ? 'border-danger border-b-danger-lip'
          : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div
        aria-hidden="true"
        className={`h-1.5 w-full ${alarmFlash ? 'bg-danger' : 'bg-reward'}`}
      />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* HEADER TERMINAL DEKRIPSI BRANKAS + GEMBOK SVG + PIN TUMBLER */}
        <div className="p-4 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <CipherPadlockSvg unlocked={disabled} alarmOn={alarmFlash} />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 font-mono text-[10px] font-black uppercase text-reward-text">
                  VAULT CRACKER TERMINAL
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-surface border border-slate-300 dark:border-border-subtle font-mono text-[11px] font-bold text-text-secondary tabular-nums">
                  Kode Acuan: {primaryKeyword.length} Huruf
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug">
                Susun tombol huruf asli kata kunci — hindari tombol jebakan{' '}
                <strong className="text-danger-text">(#, @, *)</strong> pemicu
                alarm <strong>(-30 Poin)</strong>!
              </p>
            </div>
          </div>

          {/* Indikator Silinder Pin Tumbler Brankas */}
          <div className="flex flex-col items-center lg:items-end gap-1.5 shrink-0">
            <span className="font-mono text-[10px] font-bold text-text-secondary uppercase">
              PIN TUMBLER ({filledPins}/{pinSlots})
            </span>
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border border-slate-300 dark:border-slate-700">
              {Array.from({ length: pinSlots }).map((_, i) => {
                const isLit = i < filledPins;
                return (
                  <motion.span
                    key={i}
                    animate={{ height: isLit ? 20 : 12 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                    className={`w-2.5 rounded-full border border-slate-900/50 transition-colors ${
                      isLit
                        ? 'bg-amber-400'
                        : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* LAYAR INPUT KODE SANDI */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            disabled={disabled}
            value={essayValue}
            onChange={(e) => onChangeEssay(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && essayValue.trim() && !disabled) {
                e.preventDefault();
                onSubmitEssay(essayValue);
              }
            }}
            placeholder="Susun keycap huruf di bawah atau ketik kode brankas..."
            className="flex-1 px-4 py-3.5 rounded-xl bg-inset border-2 border-slate-300 dark:border-border-subtle focus:border-reward focus:ring-2 focus:ring-reward/20 text-lg sm:text-xl font-mono font-bold tracking-wider text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-colors"
          />

          {!disabled && (
            <>
              <button
                type="button"
                onClick={() => onChangeEssay(essayValue.slice(0, -1))}
                aria-label="Hapus satu karakter"
                className="p-3.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-900 active:translate-y-[1px] text-text-primary cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
              >
                <Delete className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeEssay('')}
                aria-label="Reset jawaban"
                className="p-3.5 rounded-xl bg-elevated hover:bg-danger-soft hover:text-danger-text border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-900 active:translate-y-[1px] text-text-primary cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* PAPAN KEYCAP MEKANIK BRANKAS */}
        {mixedTiles.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-wrap gap-2.5">
            {mixedTiles.map((tile) => (
              <motion.button
                key={tile.id}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={!disabled ? { y: -2 } : undefined}
                whileTap={!disabled ? { scale: 0.92 } : undefined}
                disabled={disabled}
                onClick={() => {
                  if (tile.isTrap) {
                    setAlarmFlash(true);
                    setTimeout(() => setAlarmFlash(false), 420);
                    onPenaltyPoints?.(
                      30,
                      '🚨 Alarm Brankas Berbunyi! Simbol jebakan disentuh (-30 Poin)'
                    );
                    return;
                  }
                  onChangeEssay(essayValue + tile.ch);
                }}
                className="min-w-11 h-11 px-3.5 rounded-xl bg-amber-50 dark:bg-reward-soft hover:bg-reward hover:text-[#0F131F] border-2 border-amber-400 dark:border-reward/60 border-b-4 border-b-amber-500 dark:border-b-amber-800 active:border-b-2 active:translate-y-[1px] text-amber-950 dark:text-amber-200 font-mono font-black text-base transition-colors cursor-pointer disabled:opacity-40 focus:outline-none focus-visible:outline-none shadow-2xs"
              >
                {tile.ch === ' ' ? '␣' : tile.ch.toUpperCase()}
              </motion.button>
            ))}
          </div>
        )}

        {!disabled && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!essayValue.trim()}
              onClick={() => onSubmitEssay(essayValue)}
              className="px-6 py-3 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-sm font-black inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
            >
              <Unlock className="w-4 h-4" />
              <span>Buka Brankas & Periksa</span>
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
