'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Send, Sparkles } from 'lucide-react';
import { EsaiMiniGameProps } from './types';

// ============================================================================
// 11. BRIDGE BUILDER ESAI (Bangun Jembatan Energi dengan Kata Kunci)
// ============================================================================

/** Panggung SVG Jurang & Jembatan Hologram 5 Segmen dengan Karakter Hero Bot */
function HologramBridgeStageSvg({
  builtSegments,
  crossing,
}: {
  builtSegments: number;
  crossing: boolean;
}) {
  const allReady = builtSegments >= 5;

  return (
    <div className="w-full rounded-2xl bg-slate-200/80 dark:bg-[#0B1020] border-[1.5px] border-slate-300 dark:border-slate-700/80 p-3 sm:p-4 overflow-hidden shadow-inner">
      <svg viewBox="0 0 640 132" className="w-full h-auto max-h-36 overflow-visible">
        {/* Garis Horizon Jurang */}
        <line
          x1="110"
          y1="116"
          x2="530"
          y2="116"
          stroke="currentColor"
          className="text-slate-400/40 dark:text-slate-700/70"
          strokeWidth="2"
          strokeDasharray="6 6"
        />

        {/* Tebing Kiri (START) */}
        <path
          d="M0 78H116L104 132H0Z"
          fill="#475569"
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="0" y="74" width="118" height="10" rx="3" fill="#64748B" stroke="#0F172A" strokeWidth="2.5" />
        {/* Menara Pemancar Hologram Kiri */}
        <rect x="92" y="42" width="16" height="34" rx="4" fill="#2563EB" stroke="#0F172A" strokeWidth="2.5" />
        <circle cx="100" cy="40" r="7" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.2" />
        <text x="44" y="106" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="900" fontFamily="monospace">
          START
        </text>

        {/* Tebing Kanan (GOAL + PORTAL) */}
        <path
          d="M524 78H640V132H536Z"
          fill="#475569"
          stroke="#0F172A"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="522" y="74" width="118" height="10" rx="3" fill="#64748B" stroke="#0F172A" strokeWidth="2.5" />

        {/* Gerbang Portal Tujuan Kanan */}
        <path
          d="M548 74V36C548 20 562 12 578 12C594 12 608 20 608 36V74Z"
          fill={allReady ? '#10B981' : '#334155'}
          stroke="#0F172A"
          strokeWidth="3"
        />
        <path
          d="M557 74V38C557 27 566 21 578 21C590 21 599 27 599 38V74Z"
          fill={allReady ? '#064E3B' : '#0F172A'}
        />
        {allReady && (
          <circle cx="578" cy="46" r="11" fill="#34D399" opacity="0.85" />
        )}
        <text x="582" y="106" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="900" fontFamily="monospace">
          PORTAL
        </text>

        {/* 5 Segmen Jembatan Hologram */}
        {[1, 2, 3, 4, 5].map((seg) => {
          const active = builtSegments >= seg;
          const segX = 124 + (seg - 1) * 79;
          return (
            <g key={seg}>
              {/* Berkas sinar proyektor dari bawah */}
              {active && (
                <polygon
                  points={`${segX + 10},126 ${segX + 62},126 ${segX + 70},82 ${segX + 2},82`}
                  fill="rgba(56,189,248,0.18)"
                />
              )}
              {/* Papan Segmen Jembatan */}
              <motion.rect
                x={segX}
                y={74}
                width={72}
                height={14}
                rx={5}
                initial={false}
                animate={{
                  scaleY: active ? 1 : 0.72,
                  opacity: active ? 1 : 0.4,
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                fill={active ? '#38BDF8' : '#334155'}
                stroke={active ? '#0F172A' : '#64748B'}
                strokeWidth="2.5"
                strokeDasharray={active ? undefined : '5 4'}
              />
              {active && (
                <rect
                  x={segX + 8}
                  y={77.5}
                  width={56}
                  height={3.5}
                  rx={2}
                  fill="#E0F2FE"
                />
              )}
            </g>
          );
        })}

        {/* Karakter Hero Bot Berlari Menyeberangi Jembatan */}
        <motion.g
          animate={{ x: crossing ? 498 : 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <line x1="56" y1="30" x2="56" y2="38" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="56" cy="29" r="3" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.8" />
          <rect x="40" y="38" width="32" height="26" rx="8" fill="#3B82F6" stroke="#0F172A" strokeWidth="2.8" />
          <rect x="46" y="44" width="20" height="11" rx="4" fill="#0F172A" />
          <circle cx="52" cy="49.5" r="2.2" fill="#38BDF8" />
          <circle cx="60" cy="49.5" r="2.2" fill="#38BDF8" />
          <rect x="45" y="64" width="7" height="9" rx="2.5" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
          <rect x="60" y="64" width="7" height="9" rx="2.5" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2" />
        </motion.g>
      </svg>
    </div>
  );
}

export default function BridgeBuilderEsai({
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
}: EsaiMiniGameProps) {
  const [crossing, setCrossing] = useState<boolean>(false);

  const builtSegments = Math.min(5, Math.ceil(essayValue.trim().length / 2));

  const handleCross = () => {
    if (disabled || !essayValue.trim() || crossing) return;
    setCrossing(true);
    setTimeout(() => {
      setCrossing(false);
      onSubmitEssay(essayValue);
    }, 300);
  };

  return (
    <div className="flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col">
      <div aria-hidden="true" className="h-1.5 w-full bg-accent" />
      <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between gap-4">
        {/* PANGGUNG JURANG & JEMBATAN HOLOGRAM SVG */}
        <HologramBridgeStageSvg
          builtSegments={builtSegments}
          crossing={crossing || disabled}
        />

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-accent-text flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" />
              Ketik jawaban yang memuat kata kunci acuan untuk menyalakan 5
              segmen jembatan hologram!
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-accent-soft border border-blue-300 dark:border-accent/40 text-[11px] font-mono font-black text-accent-text tabular-nums">
              SEGMEN AKTIF: {builtSegments}/5
            </span>
          </div>

          <input
            type="text"
            disabled={disabled}
            value={essayValue}
            onChange={(e) => onChangeEssay(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && essayValue.trim() && !disabled) {
                e.preventDefault();
                handleCross();
              }
            }}
            placeholder="Ketik jawaban esai di sini untuk menyalakan jembatan..."
            className="w-full px-4 py-3.5 rounded-xl bg-inset border-2 border-slate-300 dark:border-border-subtle focus:border-accent focus:ring-2 focus:ring-accent/20 text-base sm:text-lg font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-colors"
          />
        </div>

        {!disabled && (
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!essayValue.trim() || crossing}
              onClick={handleCross}
              className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-sm font-bold inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-all focus:outline-none focus-visible:outline-none"
            >
              <Send className="w-4 h-4" />
              <span>Bangun Jembatan & Seberangi</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
