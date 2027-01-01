'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Crosshair } from 'lucide-react';
import { OPTION_LETTERS, PgMiniGameProps } from './types';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

// ============================================================================
// 4. SPACE LASER TURRET PG (Perisai Asteroid 2-Hit + Ranjau Merah -45 Poin)
// ============================================================================
const ASTEROID_ANCHORS = [
  { x: 22, y: 27 },
  { x: 78, y: 27 },
  { x: 23, y: 65 },
  { x: 77, y: 65 },
];

const STAR_COORDS = [
  { x: 8, y: 12, r: 0.45 },
  { x: 18, y: 42, r: 0.35 },
  { x: 34, y: 16, r: 0.5 },
  { x: 48, y: 26, r: 0.35 },
  { x: 64, y: 14, r: 0.45 },
  { x: 85, y: 18, r: 0.5 },
  { x: 92, y: 46, r: 0.4 },
  { x: 12, y: 78, r: 0.4 },
  { x: 40, y: 74, r: 0.35 },
  { x: 62, y: 79, r: 0.45 },
  { x: 88, y: 82, r: 0.5 },
  { x: 52, y: 55, r: 0.35 },
];

/** Bold-outline SVG Asteroid + Hexagonal Energy Shield */
function AsteroidBadgeSvg({ hasShield }: { hasShield: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 shrink-0 overflow-visible">
      {hasShield && (
        <polygon
          points="24,2 43,13 43,35 24,46 5,35 5,13"
          fill="rgba(56,189,248,0.18)"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeDasharray="4 2.5"
        />
      )}
      <path
        d="M15 11L27 8L37 15L40 27L33 38L19 40L9 32L10 19Z"
        fill={hasShield ? '#64748B' : '#B45309'}
        stroke="#0F172A"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Kawah asteroid */}
      <circle cx="20" cy="19" r="3.8" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
      <circle cx="30" cy="27" r="2.8" fill="#334155" stroke="#0F172A" strokeWidth="1.5" />
      <circle cx="21" cy="31" r="2" fill="#475569" />
      {!hasShield && (
        <circle cx="25" cy="23" r="3.2" fill="#FBBF24" />
      )}
    </svg>
  );
}

/** Bold-outline SVG Spiky Space Mine */
function SpaceMineSvg() {
  return (
    <svg viewBox="0 0 48 48" className="w-11 h-11 drop-shadow-sm">
      {/* Duri ranjau 8 arah */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <rect
          key={deg}
          x="21.5"
          y="2"
          width="5"
          height="10"
          rx="2"
          fill="#DC2626"
          stroke="#0F172A"
          strokeWidth="1.8"
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
      <circle cx="24" cy="24" r="13.5" fill="#991B1B" stroke="#0F172A" strokeWidth="2.6" />
      <circle cx="24" cy="24" r="7" fill="#EF4444" stroke="#0F172A" strokeWidth="1.8" />
      <circle cx="24" cy="24" r="3" fill="#FEF08A" />
    </svg>
  );
}

export default function SpaceShootPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [aimPos, setAimPos] = useState<{ x: number; y: number }>({
    x: 50,
    y: 45,
  });
  const [shieldHp, setShieldHp] = useState<[number, number, number, number]>([
    1, 1, 1, 1,
  ]);
  const [laserTarget, setLaserTarget] = useState<{
    x: number;
    y: number;
    color: string;
  } | null>(null);
  const [lockedIdx, setLockedIdx] = useState<number | null>(null);
  const [tick, setTick] = useState<number>(0);
  const [mineShake, setMineShake] = useState<boolean>(false);

  const effectiveLockedIdx =
    lockedIdx !== null && wrongAttemptOptions.includes(lockedIdx)
      ? null
      : lockedIdx;

  useEffect(() => {
    if (disabled) return;
    const interval = setInterval(() => {
      setTick((t) => t + 1);
    }, 80);
    return () => clearInterval(interval);
  }, [disabled]);

  const fireBeam = (x: number, y: number, color: string) => {
    setLaserTarget({ x, y, color });
    setTimeout(() => {
      setLaserTarget((prev) => (prev?.x === x && prev?.y === y ? null : prev));
    }, 180);
  };

  const handleFireAtAsteroid = (idx: number, x: number, y: number) => {
    if (
      disabled ||
      effectiveLockedIdx !== null ||
      hiddenOptions.includes(idx) ||
      wrongAttemptOptions.includes(idx)
    ) {
      return;
    }

    if (shieldHp[idx] > 0) {
      fireBeam(x, y, '#38bdf8');
      setShieldHp((prev) => {
        const next = [...prev] as [number, number, number, number];
        next[idx] = 0;
        return next;
      });
      return;
    }

    fireBeam(x, y, '#fbbf24');
    setLockedIdx(idx);
    setTimeout(() => {
      onSelectPgOption(idx);
      setLockedIdx(null);
    }, 220);
  };

  const mineX = 50 + Math.sin(tick * 0.16) * 20;
  const mineY = 46 + Math.cos(tick * 0.13) * 14;

  const handleHitMine = () => {
    if (disabled) return;
    fireBeam(mineX, mineY, '#f43f5e');
    setMineShake(true);
    setTimeout(() => setMineShake(false), 360);
    onPenaltyPoints?.(45, '💣 Menembak Ranjau Luar Angkasa! -45 Poin');
  };

  // Hitung sudut rotasi laras meriam mengikuti posisi kursor
  const turretAngleDeg =
    (Math.atan2(aimPos.x - 50, Math.max(8, 92 - aimPos.y)) * 180) / Math.PI;
  const clampedTurretAngle = Math.max(-68, Math.min(68, turretAngleDeg));

  return (
    <motion.div
      transformTemplate={safeTransformTemplate}
      animate={mineShake ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: safeDuration(0.34, 0.34) }}
      className="flex-1 w-full rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-slate-700/80 border-b-4 border-b-slate-300/90 dark:border-b-slate-950 shadow-sm dark:shadow-none overflow-hidden transition-colors duration-200 flex flex-col"
    >
      <div aria-hidden="true" className="h-1.5 w-full bg-accent" />
      <div className="px-4 py-2.5 bg-inset border-b border-slate-200 dark:border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-text-primary">
        <span className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-accent-text shrink-0" />
          <span>
            Tembak <strong>1x</strong> untuk pecahkan Perisai Biru, tembak{' '}
            <strong>2x</strong> untuk memilih — hindari{' '}
            <strong className="text-danger-text">Ranjau Merah (-45 Poin)</strong>!
          </span>
        </span>
        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-accent-text">
          TWIN LASER ONLINE
        </span>
      </div>

      {/* Viewport Luar Angkasa Kontras Tinggi (berfungsi tajam di Light & Dark Mode) */}
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * 100;
          const y = ((e.clientY - rect.top) / rect.height) * 100;
          setAimPos({ x, y });
        }}
        className="relative flex-1 min-h-[340px] sm:min-h-[390px] w-full bg-slate-900 dark:bg-[#0B1020] overflow-hidden select-none cursor-crosshair"
      >
        {/* Dekorasi Starfield, Radar Ring & Horizon Planet */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {/* Horizon planet halus di bawah */}
          <ellipse
            cx="50"
            cy="112"
            rx="62"
            ry="26"
            fill="#1E293B"
            stroke="#334155"
            strokeWidth="0.4"
            opacity="0.7"
          />
          {/* Radar ring */}
          <circle
            cx="50"
            cy="92"
            r="34"
            fill="none"
            stroke="rgba(59,130,246,0.16)"
            strokeWidth="0.3"
            strokeDasharray="1.5 1.5"
          />
          <circle
            cx="50"
            cy="92"
            r="60"
            fill="none"
            stroke="rgba(59,130,246,0.12)"
            strokeWidth="0.3"
            strokeDasharray="2 2"
          />
          {/* Bintang */}
          {STAR_COORDS.map((s, i) => (
            <circle
              key={i}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill={i % 3 === 0 ? '#93C5FD' : '#E2E8F0'}
              opacity={0.55 + ((tick + i) % 5) * 0.08}
            />
          ))}

          {/* Garis bidikan putus-putus */}
          {!disabled && (
            <line
              x1="50"
              y1="91"
              x2={aimPos.x}
              y2={aimPos.y}
              stroke="rgba(96,165,250,0.42)"
              strokeWidth="0.4"
              strokeDasharray="1.4 1.4"
            />
          )}

          {/* Sinar Laser Dual-Core + Impact Starburst */}
          {laserTarget && (
            <g>
              <line
                x1="50"
                y1="90"
                x2={laserTarget.x}
                y2={laserTarget.y}
                stroke={laserTarget.color}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <line
                x1="50"
                y1="90"
                x2={laserTarget.x}
                y2={laserTarget.y}
                stroke="#FFFFFF"
                strokeWidth="0.85"
                strokeLinecap="round"
              />
              <circle
                cx={laserTarget.x}
                cy={laserTarget.y}
                r="3.2"
                fill={laserTarget.color}
                opacity="0.85"
              />
              <circle
                cx={laserTarget.x}
                cy={laserTarget.y}
                r="1.4"
                fill="#FFFFFF"
              />
            </g>
          )}
        </svg>

        {/* Ranjau Luar Angkasa Berduri Berputar */}
        {!disabled && (
          <button
            type="button"
            onClick={handleHitMine}
            style={{ left: `${mineX}%`, top: `${mineY}%` }}
            aria-label="Ranjau berbahaya -45 poin"
            className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center cursor-crosshair focus:outline-none focus-visible:outline-none group"
          >
            <div style={{ transform: `rotate(${tick * 6}deg)` }}>
              <SpaceMineSvg />
            </div>
            <span className="-mt-1 px-1.5 py-0.5 rounded bg-rose-600 border border-rose-300 text-[9px] font-black text-white tracking-wider">
              MINE -45
            </span>
          </button>
        )}

        {/* 4 Asteroid Opsi Jawaban A-D */}
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const hasShield = shieldHp[idx] > 0;
          const anchor = ASTEROID_ANCHORS[idx];
          const offsetX = Math.sin(tick * 0.14 + idx * 1.6) * 2.6;
          const offsetY = Math.cos(tick * 0.12 + idx * 2.1) * 2.6;
          const curX = anchor.x + offsetX;
          const curY = anchor.y + offsetY;

          let asteroidStyle = hasShield
            ? 'bg-slate-800/95 border-sky-400 border-b-sky-600 hover:bg-slate-800'
            : 'bg-slate-800/95 border-amber-400 border-b-amber-600 hover:border-amber-300';

          if (isWrongLocked) {
            asteroidStyle =
              'bg-rose-950/95 border-rose-400 border-b-rose-700 text-rose-100 opacity-75';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              asteroidStyle =
                'bg-emerald-950/95 border-emerald-400 border-b-emerald-600 text-emerald-100';
            } else if (idx === selectedOptionIndex) {
              asteroidStyle =
                'bg-rose-950/95 border-rose-400 border-b-rose-600 text-rose-100';
            } else {
              asteroidStyle = 'bg-slate-800/50 border-slate-700 opacity-40';
            }
          }

          if (isEliminated) {
            return (
              <div
                key={idx}
                style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-2 rounded-xl border border-dashed border-slate-600 bg-slate-800/50 text-[11px] text-slate-400 font-bold"
              >
                {OPTION_LETTERS[idx]} · Hancur (50:50)
              </div>
            );
          }

          return (
            <motion.button
              key={idx}
              type="button"
              transformTemplate={safeTransformTemplate}
              whileHover={!disabled && !isWrongLocked ? { scale: 1.04 } : undefined}
              whileTap={!disabled && !isWrongLocked ? { scale: 0.95 } : undefined}
              disabled={
                disabled || effectiveLockedIdx !== null || isWrongLocked
              }
              onClick={() => handleFireAtAsteroid(idx, curX, curY)}
              style={{ left: `${curX}%`, top: `${curY}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 max-w-52 sm:max-w-72 px-3.5 py-2.5 rounded-2xl border-2 border-b-4 flex items-center gap-2.5 text-left transition-colors cursor-crosshair focus:outline-none focus-visible:outline-none ${asteroidStyle}`}
            >
              <div className="relative shrink-0">
                <AsteroidBadgeSvg hasShield={hasShield} />
                <span className="absolute -top-1 -left-1 w-6 h-6 rounded-md bg-amber-400 border-2 border-slate-900 text-[#0F131F] font-mono text-[11px] font-black flex items-center justify-center">
                  {OPTION_LETTERS[idx]}
                </span>
              </div>

              <div className="min-w-0">
                <span className="font-heading text-xs sm:text-sm font-bold text-white leading-snug line-clamp-2 block">
                  {opt}
                </span>
                {!disabled && !isWrongLocked && (
                  <span
                    className={`text-[10px] font-extrabold ${
                      hasShield ? 'text-sky-300' : 'text-amber-300'
                    }`}
                  >
                    {hasShield
                      ? '🛡️ Shield Aktif (1x Tembak)'
                      : '🎯 Perisai Pecah! Tembak!'}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}

        {/* Meriam Laser Kembar Berputar Mengikuti Kursor */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center">
          <svg viewBox="0 0 110 74" className="w-28 sm:w-32 h-auto">
            {/* Laras berputar */}
            <g transform={`rotate(${clampedTurretAngle} 55 56)`}>
              {/* Laras Kiri & Kanan */}
              <rect x="40" y="10" width="9" height="36" rx="4" fill="#3B82F6" stroke="#0F172A" strokeWidth="2.4" />
              <rect x="61" y="10" width="9" height="36" rx="4" fill="#3B82F6" stroke="#0F172A" strokeWidth="2.4" />
              {/* Ujung Muzzle */}
              <rect x="41.5" y="7" width="6" height="6" rx="2" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.6" />
              <rect x="62.5" y="7" width="6" height="6" rx="2" fill="#38BDF8" stroke="#0F172A" strokeWidth="1.6" />
              {/* Kokpit Meriam */}
              <circle cx="55" cy="52" r="18" fill="#1D4ED8" stroke="#0F172A" strokeWidth="2.8" />
              <circle cx="55" cy="50" r="8" fill="#38BDF8" stroke="#0F172A" strokeWidth="2" />
            </g>
            {/* Basis Dudukan Baja */}
            <path
              d="M20 72C24 58 36 52 55 52C74 52 86 58 90 72Z"
              fill="#334155"
              stroke="#0F172A"
              strokeWidth="2.8"
            />
            <rect x="45" y="61" width="20" height="5" rx="2.5" fill="#F59E0B" />
          </svg>
        </div>
      </div>
    </motion.div>
  );
}
