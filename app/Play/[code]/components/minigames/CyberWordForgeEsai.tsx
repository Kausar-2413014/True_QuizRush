'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Hammer } from 'lucide-react';
import { EsaiMiniGameProps } from './types';
import { safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 12. CYBER WORD FORGE ESAI (Tempa Suku Kata Kunci di Atas Paron)
// ============================================================================

/** Bold-outline SVG Paron Besi + Palu Tempa Beranimasi + Percikan Bara */
function BlacksmithAnvilSvg({ strikeKey }: { strikeKey: number }) {
  return (
    <div className="relative shrink-0">
      <svg viewBox="0 0 132 88" className="w-32 sm:w-36 h-auto overflow-visible drop-shadow-xs">
        {/* Bara Api Tungku di Dasar */}
        <ellipse cx="66" cy="79" rx="46" ry="7" fill="#EA580C" opacity="0.35" />

        {/* Paron Besi (Anvil) */}
        <path
          d="M12 48H106C116 48 124 44 126 38H96V42H34L12 48Z"
          fill="#475569"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M32 48H96L90 62H98V76H30V62H38L32 48Z"
          fill="#334155"
          stroke="#0F172A"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        {/* Batang Besi Membara di Atas Paron */}
        <rect
          x="44"
          y="37"
          width="42"
          height="10"
          rx="3.5"
          fill="#F59E0B"
          stroke="#0F172A"
          strokeWidth="2.4"
        />
        <rect x="49" y="39.5" width="32" height="3" rx="1.5" fill="#FEF08A" />

        {/* Palu Cyber Mengayun Memukul saat strikeKey bertambah */}
        <motion.g
          key={strikeKey}
          initial={strikeKey > 0 ? { rotate: -34 } : { rotate: -14 }}
          animate={strikeKey > 0 ? { rotate: [-34, 8, -14] } : { rotate: -14 }}
          transition={{ duration: 0.34, times: [0, 0.45, 1] }}
          style={{ transformOrigin: '108px 30px' }}
        >
          {/* Gagang Palu */}
          <rect
            x="68"
            y="18"
            width="44"
            height="8"
            rx="3.5"
            fill="#92400E"
            stroke="#0F172A"
            strokeWidth="2.4"
          />
          {/* Kepala Palu Baja + Aksen Violet */}
          <rect
            x="52"
            y="8"
            width="24"
            height="28"
            rx="5"
            fill="#8B5CF6"
            stroke="#0F172A"
            strokeWidth="2.6"
          />
          <rect x="56" y="13" width="16" height="6" rx="2" fill="#DDD6FE" opacity="0.7" />
        </motion.g>

        {/* Percikan Emas saat Palu Menghantam */}
        {strikeKey > 0 && (
          <motion.g
            key={`spark-${strikeKey}`}
            initial={{ opacity: 1, scale: 0.5 }}
            animate={{ opacity: 0, scale: 1.45, y: -8 }}
            transition={{ duration: 0.42 }}
            style={{ transformOrigin: '64px 36px' }}
          >
            <polygon points="48,29 52,33 46,35" fill="#FACC15" />
            <polygon points="82,28 77,33 84,35" fill="#FACC15" />
            <circle cx="64" cy="27" r="3" fill="#FEF08A" />
          </motion.g>
        )}
      </svg>
    </div>
  );
}

export default function CyberWordForgeEsai({
  question,
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
}: EsaiMiniGameProps) {
  const [strikeKey, setStrikeKey] = useState<number>(0);

  const syllableChunks = useMemo(() => {
    const raw = (question.referenceKeywords[0] || '').trim();
    if (!raw) return [];
    const chunks: string[] = [];
    for (let i = 0; i < raw.length; i += 2) {
      chunks.push(raw.slice(i, i + 2));
    }
    for (let i = chunks.length - 1; i > 0; i--) {
      const j = (i * 5 + raw.length) % (i + 1);
      [chunks[i], chunks[j]] = [chunks[j], chunks[i]];
    }
    return chunks;
  }, [question.referenceKeywords]);

  const handleForgeChunk = (chunk: string) => {
    if (disabled) return;
    setStrikeKey((k) => k + 1);
    onChangeEssay(essayValue + chunk);
  };

  return (
    <div className="flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col">
      <div aria-hidden="true" className="h-1.5 w-full bg-violet" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* PANGGUNG PARON & PALU TEMPA CYBER */}
        <div className="p-4 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BlacksmithAnvilSvg strikeKey={strikeKey} />
            <div className="space-y-1">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-violet-100 dark:bg-violet-soft border border-violet-300 dark:border-violet/40 font-mono text-[10px] font-black uppercase text-violet-text">
                CYBER WORD FORGE
              </span>
              <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug max-w-md">
                Ketuk batangan logam suku kata di bawah untuk menempa jawaban di
                atas paron, atau ketik langsung secara manual!
              </p>
            </div>
          </div>

          {/* Pratinjau Batang Logam Terbentuk */}
          <div className="px-4 py-2.5 rounded-xl bg-surface border-[1.5px] border-violet-300 dark:border-violet/45 text-center min-w-44">
            <span className="block font-mono text-[10px] font-bold uppercase text-text-secondary">
              HASIL TEMPAAN
            </span>
            <span className="block font-mono text-base sm:text-lg font-black text-violet-text tracking-wider mt-0.5 break-all">
              {essayValue.trim() ? essayValue.toUpperCase() : '— KOSONG —'}
            </span>
          </div>
        </div>

        {/* INPUT TEMPAAN MANUAL */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            disabled={disabled}
            value={essayValue}
            onChange={(e) => onChangeEssay(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && essayValue.trim() && !disabled) {
                e.preventDefault();
                setStrikeKey((k) => k + 1);
                onSubmitEssay(essayValue);
              }
            }}
            placeholder="Hasil tempaan kata kunci..."
            className="flex-1 px-4 py-3.5 rounded-xl bg-inset border-2 border-slate-300 dark:border-border-subtle focus:border-violet focus:ring-2 focus:ring-violet/20 text-lg font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-colors"
          />

          {!disabled && (
            <button
              type="button"
              onClick={() => onChangeEssay('')}
              className="px-4 py-3.5 rounded-xl bg-elevated hover:bg-danger-soft hover:text-danger-text border-[1.5px] border-slate-300 dark:border-slate-600 border-b-[3px] border-b-slate-400 dark:border-b-slate-900 active:translate-y-[1px] text-xs font-bold text-text-primary cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
            >
              Reset
            </button>
          )}
        </div>

        {/* BATANGAN LOGAM SUKU KATA (INGOT CHIPS) */}
        {syllableChunks.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle flex flex-wrap gap-2.5">
            {syllableChunks.map((chunk, i) => (
              <motion.button
                key={`${chunk}-${i}`}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={!disabled ? { y: -2 } : undefined}
                whileTap={!disabled ? { scale: 0.92 } : undefined}
                disabled={disabled}
                onClick={() => handleForgeChunk(chunk)}
                className="px-4 py-2.5 rounded-xl bg-violet-50 dark:bg-violet-soft hover:bg-violet hover:text-white border-2 border-violet-300 dark:border-violet/55 border-b-4 border-b-violet-400 dark:border-b-violet-900 active:border-b-2 active:translate-y-[1px] text-violet-text font-mono font-black text-sm transition-colors cursor-pointer disabled:opacity-40 focus:outline-none focus-visible:outline-none shadow-2xs"
              >
                +{chunk}
              </motion.button>
            ))}
          </div>
        )}

        {!disabled && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!essayValue.trim()}
              onClick={() => {
                setStrikeKey((k) => k + 1);
                onSubmitEssay(essayValue);
              }}
              className="px-6 py-3 rounded-xl bg-violet hover:bg-violet-hover border-b-4 border-violet-lip active:border-b-0 active:translate-y-[2px] text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
            >
              <Hammer className="w-4 h-4" />
              <span>Tempa & Uji Jawaban</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
