'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Lock, ShieldX, XCircle } from 'lucide-react';
import { PgMiniGameProps, WIRE_COLORS } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 2. DEFUSE CUT-WIRE BOM PG (2-Stage Sakelar + Timer Sumbu 14s + Ledakan -75 Poin)
// ============================================================================

/** Bold-outline SVG Tang Potong / Wire Cutter */
function WireCutterSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className}>
      {/* Bilah baja */}
      <path d="M16 14L10 4L14 3L17 12Z" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M16 14L22 4L18 3L15 12Z" fill="#94A3B8" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Engsel baut */}
      <circle cx="16" cy="14" r="2.6" fill="#F59E0B" stroke="#0F172A" strokeWidth="1.6" />
      {/* Gagang karet */}
      <path d="M14 15.5L8 27.5C7.4 28.6 8.3 29.8 9.6 29.4L12.2 28.4L16 17.5" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M18 15.5L24 27.5C24.6 28.6 23.7 29.8 22.4 29.4L19.8 28.4L16 17.5" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

/** Bold-outline SVG Percikan Listrik saat kabel dipotong */
function ElectricSparkSvg() {
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8">
      <polygon
        points="18,2 21,12 31,9 24,17 34,23 22,23 24,34 16,25 7,31 11,20 2,16 13,13"
        fill="#FACC15"
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="18" r="4.5" fill="#FFFFFF" />
    </svg>
  );
}

/** Hero C4 / Dynamite Pack SVG dengan Modul Timer LED Digital Berkedip */
function TacticalBombHeroSvg({
  timerText,
  ledStatus,
  isUrgent,
  switches,
  targetPattern,
  disabled,
  isLatchUnlocked,
  onToggleSwitch,
}: {
  timerText: string;
  ledStatus: 'ARMED' | 'DEFUSED' | 'BOOM';
  isUrgent: boolean;
  switches: [boolean, boolean, boolean];
  targetPattern: [boolean, boolean, boolean];
  disabled: boolean;
  isLatchUnlocked: boolean;
  onToggleSwitch: (idx: 0 | 1 | 2) => void;
}) {
  const ledBg =
    ledStatus === 'DEFUSED'
      ? '#064E3B'
      : ledStatus === 'BOOM'
        ? '#7F1D1D'
        : '#0B1120';
  const ledTextColor =
    ledStatus === 'DEFUSED'
      ? '#34D399'
      : ledStatus === 'BOOM' || isUrgent
        ? '#F87171'
        : '#FBBF24';

  return (
    <div className="relative w-full rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-slate-700/80 px-4 py-3.5 flex flex-col lg:flex-row items-center justify-between gap-4">
      {/* Kiri-Tengah: Ilustrasi Bom C4 / Dinamit + LED Digital */}
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <motion.div
          transformTemplate={safeTransformTemplate}
          animate={
            ledStatus === 'BOOM'
              ? { x: [0, -6, 6, -5, 5, 0], rotate: [0, -2, 2, -1, 1, 0] }
              : isUrgent && ledStatus === 'ARMED'
                ? { scale: [1, 1.02, 1] }
                : { x: 0, rotate: 0, scale: 1 }
          }
          transition={{
            duration: safeDuration(0.45, 0.45),
            repeat: isUrgent && ledStatus === 'ARMED' ? Infinity : 0,
          }}
          className="shrink-0"
        >
          <svg viewBox="0 0 240 96" className="w-56 sm:w-64 h-auto drop-shadow-sm">
            {/* 3 Tabung Dinamit Merah */}
            <rect x="12" y="10" width="216" height="22" rx="9" fill="#DC2626" stroke="#0F172A" strokeWidth="3" />
            <rect x="18" y="14" width="204" height="5" rx="2.5" fill="#F87171" opacity="0.55" />

            <rect x="8" y="36" width="224" height="24" rx="9" fill="#EF4444" stroke="#0F172A" strokeWidth="3" />
            <rect x="16" y="40" width="208" height="5" rx="2.5" fill="#FCA5A5" opacity="0.55" />

            <rect x="12" y="64" width="216" height="22" rx="9" fill="#B91C1C" stroke="#0F172A" strokeWidth="3" />
            <rect x="18" y="68" width="204" height="5" rx="2.5" fill="#EF4444" opacity="0.45" />

            {/* Sabuk Baja Pengikat */}
            <rect x="40" y="6" width="16" height="84" rx="3" fill="#475569" stroke="#0F172A" strokeWidth="2.8" />
            <rect x="184" y="6" width="16" height="84" rx="3" fill="#475569" stroke="#0F172A" strokeWidth="2.8" />
            <circle cx="48" cy="18" r="2.6" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.4" />
            <circle cx="48" cy="78" r="2.6" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.4" />
            <circle cx="192" cy="18" r="2.6" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.4" />
            <circle cx="192" cy="78" r="2.6" fill="#CBD5E1" stroke="#0F172A" strokeWidth="1.4" />

            {/* Modul Detonator & Layar LED Digital Tengah */}
            <rect x="64" y="14" width="112" height="68" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="3" />
            {/* Layar LED */}
            <rect x="74" y="24" width="92" height="34" rx="6" fill={ledBg} stroke="#334155" strokeWidth="2" />
            <text
              x="120"
              y="47"
              textAnchor="middle"
              fill={ledTextColor}
              fontSize={ledStatus === 'DEFUSED' ? '15' : '20'}
              fontWeight="900"
              fontFamily="monospace"
              letterSpacing="1.5"
            >
              {ledStatus === 'DEFUSED'
                ? 'DEFUSED'
                : ledStatus === 'BOOM'
                  ? 'BOOM!!'
                  : timerText}
            </text>

            {/* Lampu Status LED Berkedip di Bawah Layar */}
            <circle
              cx="84"
              cy="70"
              r="4.5"
              fill={ledStatus === 'DEFUSED' ? '#10B981' : '#EF4444'}
              stroke="#0F172A"
              strokeWidth="1.8"
            />
            <text
              x="126"
              y="73.5"
              textAnchor="middle"
              fill="#CBD5E1"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="monospace"
            >
              {ledStatus === 'DEFUSED'
                ? 'SAFE MODE'
                : isLatchUnlocked
                  ? 'CABLES OPEN'
                  : 'LATCH LOCKED'}
            </text>

            {/* 4 Terminal Pin Kabel Bawah (Merah, Biru, Kuning, Hijau) */}
            <circle cx="84" cy="87" r="4.5" fill="#EF4444" stroke="#0F172A" strokeWidth="2" />
            <circle cx="108" cy="87" r="4.5" fill="#2563EB" stroke="#0F172A" strokeWidth="2" />
            <circle cx="132" cy="87" r="4.5" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" />
            <circle cx="156" cy="87" r="4.5" fill="#10B981" stroke="#0F172A" strokeWidth="2" />
          </svg>
        </motion.div>

        <div className="space-y-1 text-center sm:text-left">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider border ${
              ledStatus === 'DEFUSED'
                ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-400 text-success-text'
                : isLatchUnlocked
                  ? 'bg-amber-100 dark:bg-reward-soft border-amber-400 text-reward-text'
                  : 'bg-rose-100 dark:bg-danger-soft border-rose-400 text-danger-text'
            }`}
          >
            {ledStatus === 'DEFUSED'
              ? '✓ BOM BERHASIL DIJINAKKAN'
              : !isLatchUnlocked
                ? 'TAHAP 1 · BUKA KUNCI SAKELAR'
                : 'TAHAP 2 · POTONG KABEL JAWABAN'}
          </span>
          <p className="text-xs sm:text-sm font-bold text-text-primary leading-snug max-w-md">
            {!isLatchUnlocked
              ? 'Samakan 3 tuas sakelar sirkuit sesuai KODE untuk membuka pelindung kabel!'
              : 'Pelindung kabel terbuka! Arahkan tang potong & putuskan kabel jawaban yang benar!'}
          </p>
          {ledStatus === 'BOOM' && (
            <p className="text-[11px] font-bold text-danger-text">
              💥 Sumbu sempat meledak (-75 Poin)! Sumbu darurat aktif — segera jinakkan!
            </p>
          )}
        </div>
      </div>

      {/* Kanan: Panel 3 Sakelar Fisik + Target Kode */}
      <div className="flex flex-col items-center sm:items-end gap-1.5 shrink-0">
        <span className="px-2.5 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle font-mono text-[11px] font-extrabold text-text-secondary">
          KODE: [{targetPattern.map((b) => (b ? 'ON' : 'OFF')).join(' - ')}]
        </span>

        <div className="flex items-center gap-2 p-2 rounded-xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-600 shadow-2xs">
          {([0, 1, 2] as const).map((sIdx) => {
            const isOn = switches[sIdx];
            return (
              <button
                key={sIdx}
                type="button"
                disabled={disabled || isLatchUnlocked}
                onClick={() => onToggleSwitch(sIdx)}
                className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl border-2 border-b-[3px] active:translate-y-[1px] transition-all cursor-pointer disabled:cursor-default focus:outline-none focus-visible:outline-none ${
                  isOn
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 border-b-emerald-700 text-success-text'
                    : 'bg-rose-50 dark:bg-rose-500/15 border-rose-400 border-b-rose-700 text-danger-text'
                }`}
              >
                <span
                  className={`w-6 h-3.5 rounded-full p-0.5 flex items-center transition-colors ${
                    isOn ? 'bg-emerald-500 justify-end' : 'bg-rose-500 justify-start'
                  }`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-white shadow-xs" />
                </span>
                <span className="font-mono text-[10px] font-black">
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function CutWireBomPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const targetPattern = useMemo<[boolean, boolean, boolean]>(() => {
    const h = question.id
      .split('')
      .reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const pattern: [boolean, boolean, boolean] = [
      (h & 1) === 1,
      ((h >> 1) & 1) === 1,
      ((h >> 2) & 1) === 1,
    ];
    if (!pattern[0] && !pattern[1] && !pattern[2]) {
      return [true, false, false];
    }
    return pattern;
  }, [question.id]);

  const [switches, setSwitches] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [fuseTenths, setFuseTenths] = useState<number>(140);
  const fuseRef = useRef<number>(140);
  const [exploded, setExploded] = useState<boolean>(false);
  const [cutIndex, setCutIndex] = useState<number | null>(null);
  const [sparkIndex, setSparkIndex] = useState<number | null>(null);

  const effectiveCutIndex =
    cutIndex !== null && wrongAttemptOptions.includes(cutIndex) ? null : cutIndex;

  const isLatchUnlocked =
    switches[0] === targetPattern[0] &&
    switches[1] === targetPattern[1] &&
    switches[2] === targetPattern[2];

  // Hitung mundur sumbu bom secara murni
  useEffect(() => {
    if (disabled || effectiveCutIndex !== null) return;
    const timer = setInterval(() => {
      if (fuseRef.current <= 1) {
        fuseRef.current = 120;
        setFuseTenths(120);
        setExploded(true);
        onPenaltyPoints?.(75, '💥 BOM MELEDAK! Sumbu habis (-75 Poin)');
      } else {
        fuseRef.current -= 1;
        setFuseTenths(fuseRef.current);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [disabled, effectiveCutIndex, onPenaltyPoints]);

  const toggleSwitch = (idx: 0 | 1 | 2) => {
    if (disabled || isLatchUnlocked) return;
    setSwitches((prev) => {
      const next = [...prev] as [boolean, boolean, boolean];
      next[idx] = !next[idx];
      return next;
    });
  };

  const handleCutWire = (idx: number) => {
    if (
      disabled ||
      !isLatchUnlocked ||
      effectiveCutIndex !== null ||
      hiddenOptions.includes(idx) ||
      wrongAttemptOptions.includes(idx)
    ) {
      return;
    }

    setCutIndex(idx);
    setSparkIndex(idx);
    if (idx !== question.correctOptionIndex) {
      onPenaltyPoints?.(50, '⚡ Salah potong kabel! Ledakan kecil (-50 Poin)');
    }
    setTimeout(() => {
      onSelectPgOption(idx);
      setCutIndex(null);
    }, 240);
    setTimeout(() => {
      setSparkIndex(null);
    }, 520);
  };

  const isCorrectDefused =
    disabled && selectedOptionIndex === question.correctOptionIndex;
  const isWrongDefused =
    disabled &&
    selectedOptionIndex !== undefined &&
    selectedOptionIndex !== question.correctOptionIndex;

  const ledStatus: 'ARMED' | 'DEFUSED' | 'BOOM' = isCorrectDefused
    ? 'DEFUSED'
    : isWrongDefused || exploded
      ? 'BOOM'
      : 'ARMED';

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={
        isWrongDefused || exploded
          ? { x: [0, -6, 6, -4, 4, 0] }
          : { x: 0 }
      }
      transition={{ duration: safeDuration(0.36, 0.36) }}
      className={`flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-b-4 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col ${
        isCorrectDefused
          ? 'border-emerald-500 border-b-emerald-700'
          : isWrongDefused || exploded
            ? 'border-danger border-b-danger-lip'
            : 'border-slate-300 dark:border-slate-700/80 border-b-slate-300/90 dark:border-b-slate-950'
      }`}
    >
      <div
        aria-hidden="true"
        className={`h-1.5 w-full ${
          isCorrectDefused ? 'bg-success' : 'bg-danger'
        }`}
      />
      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
        {/* HERO BOM C4 + LED DIGITAL + SAKELAR */}
        <TacticalBombHeroSvg
          timerText={`${(fuseTenths / 10).toFixed(1)}s`}
          ledStatus={ledStatus}
          isUrgent={fuseTenths <= 40}
          switches={switches}
          targetPattern={targetPattern}
          disabled={disabled}
          isLatchUnlocked={isLatchUnlocked}
          onToggleSwitch={toggleSwitch}
        />

        {/* JEMBATAN 4 KABEL MELENGKUNG (DESKTOP) DARI BOM KE TERMINAL A-D */}
        <div className="hidden md:block w-full h-11 -my-2 pointer-events-none">
          <svg
            viewBox="0 0 800 54"
            preserveAspectRatio="none"
            className="w-full h-full"
          >
            {[
              { idx: 0, startX: 165, endX: 110, ctrlY: 32 },
              { idx: 1, startX: 195, endX: 300, ctrlY: 24 },
              { idx: 2, startX: 225, endX: 500, ctrlY: 24 },
              { idx: 3, startX: 255, endX: 690, ctrlY: 32 },
            ].map(({ idx, startX, endX, ctrlY }) => {
              const wire = WIRE_COLORS[idx];
              const isCut =
                effectiveCutIndex === idx ||
                selectedOptionIndex === idx ||
                wrongAttemptOptions.includes(idx);
              const isHidden = hiddenOptions.includes(idx);
              if (isHidden) return null;

              const midX = (startX + endX) / 2;
              return (
                <g key={idx}>
                  {isCut ? (
                    <>
                      <path
                        d={`M ${startX} 2 Q ${startX + (midX - startX) * 0.5} ${ctrlY * 0.6}, ${midX - 18} ${ctrlY - 4}`}
                        fill="none"
                        stroke={wire.stroke}
                        strokeWidth="6"
                        strokeLinecap="round"
                      />
                      <path
                        d={`M ${midX + 18} ${ctrlY + 6} Q ${midX + (endX - midX) * 0.6} ${ctrlY + 14}, ${endX} 52`}
                        fill="none"
                        stroke={wire.stroke}
                        strokeWidth="6"
                        strokeLinecap="round"
                        opacity="0.55"
                      />
                    </>
                  ) : (
                    <>
                      <path
                        d={`M ${startX} 2 C ${startX} ${ctrlY}, ${endX} ${ctrlY}, ${endX} 52`}
                        fill="none"
                        stroke="#0F172A"
                        strokeWidth="9"
                        strokeLinecap="round"
                        opacity="0.35"
                      />
                      <path
                        d={`M ${startX} 2 C ${startX} ${ctrlY}, ${endX} ${ctrlY}, ${endX} 52`}
                        fill="none"
                        stroke={wire.stroke}
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* 4 TERMINAL KABEL JAWABAN A-D */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5 flex-1">
          {question.options.map((opt, idx) => {
            const isEliminated = hiddenOptions.includes(idx);
            const isWrongLocked = wrongAttemptOptions.includes(idx);
            const isCut =
              effectiveCutIndex === idx ||
              selectedOptionIndex === idx ||
              isWrongLocked;
            const showSpark = sparkIndex === idx;
            const theme = WIRE_COLORS[idx % 4];

            let containerStyle = `${theme.bg} ${theme.border}`;
            if (!isLatchUnlocked && !disabled) {
              containerStyle =
                'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-75';
            } else if (isWrongLocked) {
              containerStyle =
                'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-80';
            } else if (disabled) {
              if (idx === question.correctOptionIndex) {
                containerStyle =
                  'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 border-b-emerald-700';
              } else if (idx === selectedOptionIndex) {
                containerStyle =
                  'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700';
              } else {
                containerStyle =
                  'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-45';
              }
            }

            if (isEliminated) {
              return (
                <div
                  key={idx}
                  className="p-4 rounded-xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex flex-col items-center justify-center gap-2 opacity-50"
                >
                  <ShieldX className="w-5 h-5 text-text-muted" />
                  <span className="text-xs font-bold text-text-muted text-center">
                    Kabel {theme.letter} — 50:50
                  </span>
                </div>
              );
            }

            return (
              <motion.button
                key={idx}
                type="button"
                transformTemplate={safeTransformTemplate}
                whileHover={
                  !disabled && isLatchUnlocked && !isCut ? { y: -3 } : undefined
                }
                whileTap={
                  !disabled && isLatchUnlocked && !isCut ? { scale: 0.98 } : undefined
                }
                disabled={
                  disabled ||
                  !isLatchUnlocked ||
                  effectiveCutIndex !== null ||
                  isWrongLocked
                }
                onClick={() => handleCutWire(idx)}
                className={`group relative p-4 rounded-xl border-2 border-b-4 flex flex-col justify-between gap-3 text-left transition-all cursor-pointer disabled:cursor-not-allowed focus:outline-none focus-visible:outline-none ${containerStyle}`}
              >
                {/* Header Terminal + Warna Kabel */}
                <div className="w-full flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-xs font-black ${theme.badge}`}
                  >
                    <span>{theme.letter}</span>
                    <span className="text-[10px] font-bold opacity-85">
                      {theme.name}
                    </span>
                  </span>

                  {!isLatchUnlocked && !disabled ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-[10px] font-bold text-text-muted">
                      <Lock className="w-3 h-3" /> Terkunci
                    </span>
                  ) : isCut ? (
                    <span className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-reward-soft border border-amber-400 text-[10px] font-black text-reward-text">
                      ⚡ PUTUS
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-[10px] font-bold text-text-secondary group-hover:text-danger-text group-hover:border-danger/50 transition-colors">
                      <WireCutterSvg className="w-4 h-4 transition-transform group-hover:-rotate-12" />
                      <span>Potong</span>
                    </span>
                  )}
                </div>

                {/* SVG Kabel Melengkung Terhubung / Terputus + Percikan Listrik */}
                <div className="relative w-full h-12 flex items-center justify-center">
                  <svg viewBox="0 0 180 48" className="w-full h-full overflow-visible">
                    {/* Baut Terminal Kiri & Kanan */}
                    <circle cx="10" cy="24" r="6" fill="#475569" stroke="#0F172A" strokeWidth="2.2" />
                    <circle cx="170" cy="24" r="6" fill="#475569" stroke="#0F172A" strokeWidth="2.2" />

                    {isCut ? (
                      <>
                        {/* Ujung kabel kiri terputus & menjuntai */}
                        <path
                          d="M 14 24 Q 42 10, 68 30"
                          fill="none"
                          stroke="#0F172A"
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 14 24 Q 42 10, 68 30"
                          fill="none"
                          stroke={theme.stroke}
                          strokeWidth="6"
                          strokeLinecap="round"
                        />
                        {/* Serat tembaga kiri */}
                        <line x1="69" y1="30" x2="77" y2="27" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
                        <line x1="69" y1="31" x2="76" y2="35" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />

                        {/* Ujung kabel kanan terputus & menjuntai */}
                        <path
                          d="M 112 18 Q 138 36, 166 24"
                          fill="none"
                          stroke="#0F172A"
                          strokeWidth="10"
                          strokeLinecap="round"
                          opacity="0.7"
                        />
                        <path
                          d="M 112 18 Q 138 36, 166 24"
                          fill="none"
                          stroke={theme.stroke}
                          strokeWidth="6"
                          strokeLinecap="round"
                          opacity="0.7"
                        />
                        {/* Serat tembaga kanan */}
                        <line x1="111" y1="18" x2="103" y2="14" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
                        <line x1="111" y1="19" x2="104" y2="23" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
                      </>
                    ) : (
                      <>
                        {/* Kabel utuh melengkung mengkilap */}
                        <path
                          d="M 14 24 C 52 4, 128 44, 166 24"
                          fill="none"
                          stroke="#0F172A"
                          strokeWidth="11"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 14 24 C 52 4, 128 44, 166 24"
                          fill="none"
                          stroke={theme.stroke}
                          strokeWidth="6.5"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 18 22 C 54 6, 126 40, 162 22"
                          fill="none"
                          stroke={theme.highlight}
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          opacity="0.8"
                        />
                      </>
                    )}
                  </svg>

                  {/* Indikator Tang Potong saat hover */}
                  {!isCut && isLatchUnlocked && !disabled && (
                    <div className="pointer-events-none absolute opacity-0 group-hover:opacity-100 scale-75 group-hover:scale-105 transition-all duration-150 bg-surface/95 border-2 border-slate-900 dark:border-amber-400 rounded-full p-1.5 shadow-md">
                      <WireCutterSvg className="w-6 h-6" />
                    </div>
                  )}

                  {/* Efek Percikan Listrik saat Kabel Diputus */}
                  {showSpark && (
                    <motion.div
                      transformTemplate={safeTransformTemplate}
                      initial={{ scale: 0.4, opacity: 1, rotate: -20 }}
                      animate={{ scale: 1.45, opacity: 0, rotate: 35 }}
                      transition={{ duration: safeDuration(0.45, 0.45) }}
                      className="pointer-events-none absolute"
                    >
                      <ElectricSparkSvg />
                    </motion.div>
                  )}
                </div>

                {/* Teks Jawaban */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-300/60 dark:border-border-subtle">
                  <span className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug">
                    {opt}
                  </span>

                  {disabled && idx === question.correctOptionIndex && (
                    <CheckCircle2 className="w-5 h-5 text-success-text shrink-0" />
                  )}
                  {disabled &&
                    idx === selectedOptionIndex &&
                    idx !== question.correctOptionIndex && (
                      <XCircle className="w-5 h-5 text-danger-text shrink-0" />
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
