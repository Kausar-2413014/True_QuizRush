'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bomb,
  CheckCircle2,
  Compass,
  Crosshair,
  Delete,
  Eye,
  Flag,
  Flame,
  FlaskConical,
  Hammer,
  KeyRound,
  Lock,
  Rocket,
  RotateCcw,
  Scissors,
  Send,
  ShieldX,
  Skull,
  Sparkles,
  Target,
  Unlock,
  User,
  XCircle,
  Zap,
} from 'lucide-react';
import { QuizQuestion } from '@/app/Createquiz/types';

export interface LatihanMiniGameArenaProps {
  miniGameId: string;
  question: QuizQuestion;
  hiddenOptions: number[];
  wrongAttemptOptions: number[];
  disabled: boolean;
  selectedOptionIndex?: number;
  essayValue: string;
  onChangeEssay: (val: string) => void;
  onSelectPgOption: (optIdx: number) => void;
  onSubmitEssay: (finalText: string) => void;
  onPenaltyPoints?: (penalty: number, reason: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const WIRE_COLORS = [
  {
    letter: 'A',
    stroke: '#112A46',
    border: 'border-[#C4D2E1] hover:border-[#112A46]',
    bg: 'bg-[#F2F6FB] hover:bg-[#E1E8F0]',
    badge: 'bg-[#112A46] text-[#F2F6FB] border-[#112A46]',
  },
  {
    letter: 'B',
    stroke: '#1B3B5A',
    border: 'border-[#C4D2E1] hover:border-[#1B3B5A]',
    bg: 'bg-[#F2F6FB] hover:bg-[#E1E8F0]',
    badge: 'bg-[#1B3B5A] text-[#F2F6FB] border-[#1B3B5A]',
  },
  {
    letter: 'C',
    stroke: '#34506D',
    border: 'border-[#C4D2E1] hover:border-[#34506D]',
    bg: 'bg-[#F2F6FB] hover:bg-[#E1E8F0]',
    badge: 'bg-[#34506D] text-[#F2F6FB] border-[#34506D]',
  },
  {
    letter: 'D',
    stroke: '#557392',
    border: 'border-[#C4D2E1] hover:border-[#557392]',
    bg: 'bg-[#F2F6FB] hover:bg-[#E1E8F0]',
    badge: 'bg-[#557392] text-[#F2F6FB] border-[#557392]',
  },
];

type PgMiniGameProps = Omit<
  LatihanMiniGameArenaProps,
  'miniGameId' | 'essayValue' | 'onChangeEssay' | 'onSubmitEssay'
>;

type EsaiMiniGameProps = Omit<
  LatihanMiniGameArenaProps,
  | 'miniGameId'
  | 'hiddenOptions'
  | 'wrongAttemptOptions'
  | 'selectedOptionIndex'
  | 'onSelectPgOption'
>;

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

function MazeRunnerPg({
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
        onPenaltyPoints?.(40, '⚡ Tersengat Laser Labirin! -40 Poin');
      }
    }, 1100);
    return () => clearInterval(timer);
  }, [disabled, onPenaltyPoints]);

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
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
      <div className="lg:col-span-5 flex flex-col items-center justify-center gap-2.5">
        <div className="flex items-center gap-2 text-xs font-black">
          <span
            className={`px-3 py-1 rounded-full border ${
              hasKey
                ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                : 'bg-amber-50 border-amber-400 text-amber-800 animate-pulse'
            }`}
          >
            {hasKey
              ? '🔑 Kunci Terambil: Gerbang Terbuka!'
              : '🔑 Misi 1: Ambil Kunci Emas'}
          </span>
        </div>

        <div className="grid grid-cols-7 gap-1.5 p-3 rounded-2xl bg-[#0A1B2E] border border-[#34506D]">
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
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-[#1B3B5A] border border-[#34506D]/60"
                  />
                );
              }

              return (
                <button
                  key={`${rIdx}-${cIdx}`}
                  type="button"
                  disabled={disabled || !isAdjacent}
                  onClick={() => movePlayer(rIdx - pos.r, cIdx - pos.c)}
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-xs font-black transition-all ${
                    isPlayer
                      ? 'bg-[#F2F6FB] text-[#0A1B2E] shadow-md scale-105'
                      : isLaser
                      ? 'bg-rose-600/90 border border-rose-300 text-white animate-pulse'
                      : isKeyTile
                      ? 'bg-amber-400/25 border-2 border-amber-300 text-amber-200 animate-bounce'
                      : gate
                      ? isEliminated
                        ? 'bg-white/5 border border-dashed border-white/15 text-gray-500'
                        : isWrongLocked
                        ? 'bg-rose-950/80 border border-rose-500 text-rose-300'
                        : hasKey
                        ? 'bg-emerald-500/25 border-2 border-emerald-400 text-emerald-200'
                        : 'bg-white/5 border border-amber-400/40 text-amber-300/70'
                      : isAdjacent
                      ? 'bg-[#557392]/40 border border-[#C4D2E1]/50 hover:bg-[#557392]/70 cursor-pointer'
                      : 'bg-[#112A46] border border-[#34506D]/35'
                  }`}
                >
                  {isPlayer ? (
                    <User className="w-4 h-4" />
                  ) : isLaser ? (
                    <Zap className="w-4 h-4 text-yellow-200" />
                  ) : isKeyTile ? (
                    <KeyRound className="w-4 h-4" />
                  ) : gate ? (
                    isEliminated || isWrongLocked ? (
                      '×'
                    ) : (
                      OPTION_LETTERS[gate.optIdx]
                    )
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="grid grid-cols-3 gap-1">
            <div />
            <button
              type="button"
              disabled={disabled}
              onClick={() => movePlayer(-1, 0)}
              className="p-1.5 rounded-lg bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] cursor-pointer transition-colors"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <div />
            <button
              type="button"
              disabled={disabled}
              onClick={() => movePlayer(0, -1)}
              className="p-1.5 rounded-lg bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => movePlayer(1, 0)}
              className="p-1.5 rounded-lg bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] cursor-pointer transition-colors"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={disabled}
              onClick={() => movePlayer(0, 1)}
              className="p-1.5 rounded-lg bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] cursor-pointer transition-colors"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-[#34506D] max-w-44 leading-snug">
            Ambil <strong className="text-[#0A1B2E]">Kunci Emas</strong>, hindari{' '}
            <strong className="text-rose-700">Laser Merah (-40 Poin)</strong>, lalu masuk ke gerbang
            jawaban!
          </p>
        </div>
      </div>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              className={`p-4 rounded-2xl border-2 flex items-center gap-3 transition-all ${
                isEliminated
                  ? 'bg-[#E1E8F0]/70 border-dashed border-[#C4D2E1] text-[#7A8CA6] opacity-60'
                  : isWrongLocked || isWrongHighlight
                  ? 'bg-rose-50 border-rose-400 text-rose-900'
                  : isCorrectHighlight
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                  : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E]'
              }`}
            >
              <span className="w-9 h-9 rounded-xl bg-[#112A46] text-[#F2F6FB] font-black text-sm flex items-center justify-center shrink-0">
                {OPTION_LETTERS[idx]}
              </span>
              <span className="text-sm sm:text-base font-bold leading-snug">
                {isEliminated ? 'Dihilangkan (50:50)' : opt}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 2. DEFUSE CUT-WIRE BOM PG (2-Stage Sakelar + Timer Sumbu 14s + Ledakan -75 Poin)
// ============================================================================
function CutWireBomPg({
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
    if (idx !== question.correctOptionIndex) {
      onPenaltyPoints?.(50, '⚡ Salah potong kabel! Ledakan kecil (-50 Poin)');
    }
    setTimeout(() => {
      onSelectPgOption(idx);
      setCutIndex(null);
    }, 240);
  };

  return (
    <div
      className={`qr-card flex-[0.56] w-full rounded-3xl border-2 p-4 sm:p-6 flex flex-col justify-between gap-4 transition-colors ${
        exploded
          ? 'border-rose-500 ring-2 ring-rose-300'
          : 'border-[#C4D2E1]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#0A1B2E] border border-[#34506D]">
        <div className="flex items-center gap-2.5">
          <Bomb className="w-5 h-5 text-rose-400 animate-pulse shrink-0" />
          <div>
            <p className="text-xs sm:text-sm font-black text-[#F2F6FB]">
              {!isLatchUnlocked
                ? 'TAHAP 1: Samakan 3 Sakelar Sirkuit untuk membuka penutup kabel!'
                : 'TAHAP 2: Penutup terbuka! Potong kabel jawaban yang benar!'}
            </p>
            {exploded && (
              <p className="text-[11px] font-bold text-amber-300">
                💥 Bom sempat meledak (-75 Poin)! Sumbu darurat aktif — segera
                jinakkan!
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#112A46] border border-[#557392]">
            <span className="text-[10px] font-bold text-[#C4D2E1] mr-1">
              KODE: [{targetPattern.map((b) => (b ? 'ON' : 'OFF')).join('-')}]
            </span>
            {([0, 1, 2] as const).map((sIdx) => (
              <button
                key={sIdx}
                type="button"
                disabled={disabled || isLatchUnlocked}
                onClick={() => toggleSwitch(sIdx)}
                className={`px-2 py-1 rounded-lg text-[10px] font-black border transition-all cursor-pointer ${
                  switches[sIdx]
                    ? 'bg-emerald-500 border-emerald-300 text-white'
                    : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
                }`}
              >
                {switches[sIdx] ? 'ON' : 'OFF'}
              </button>
            ))}
          </div>

          <div
            className={`px-3 py-1.5 rounded-xl font-mono text-sm font-black border ${
              fuseTenths <= 40
                ? 'bg-rose-600/30 border-rose-400 text-rose-200 animate-pulse'
                : 'bg-amber-500/15 border-amber-400/50 text-amber-300'
            }`}
          >
            ⏱ {(fuseTenths / 10).toFixed(1)}s
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const isCut =
            effectiveCutIndex === idx || selectedOptionIndex === idx || isWrongLocked;
          const theme = WIRE_COLORS[idx % 4];

          let containerStyle = `${theme.bg} ${theme.border} text-[#0A1B2E]`;
          if (!isLatchUnlocked && !disabled) {
            containerStyle = 'bg-[#E1E8F0] border-[#C4D2E1] text-[#34506D] opacity-70';
          } else if (isWrongLocked) {
            containerStyle =
              'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              containerStyle =
                'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              containerStyle = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              containerStyle = 'bg-[#E1E8F0] border-[#C4D2E1] text-[#7A8CA6] opacity-50';
            }
          }

          if (isEliminated) {
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl border-2 border-dashed border-[#C4D2E1] bg-[#E1E8F0] flex items-center justify-between opacity-60"
              >
                <span className="text-xs font-bold text-[#557392]">
                  Kabel {theme.letter} — Dihilangkan (50:50)
                </span>
                <ShieldX className="w-4 h-4 text-[#7A8CA6]" />
              </div>
            );
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={
                disabled ||
                !isLatchUnlocked ||
                effectiveCutIndex !== null ||
                isWrongLocked
              }
              onClick={() => handleCutWire(idx)}
              className={`group relative p-4 sm:p-5 rounded-2xl border-2 flex flex-col justify-between gap-3 text-left transition-all cursor-pointer disabled:cursor-not-allowed ${containerStyle}`}
            >
              <div className="w-full flex items-center gap-2">
                <span
                  className={`w-7 h-7 rounded-lg border text-xs font-black flex items-center justify-center shrink-0 ${theme.badge}`}
                >
                  {theme.letter}
                </span>

                <div className="flex-1 flex items-center">
                  <div
                    className="h-2.5 flex-1 rounded-l-full transition-all"
                    style={{ backgroundColor: theme.stroke }}
                  />
                  <div className="px-2 py-1 rounded-full bg-[#0A1B2E] border border-[#34506D] text-[#F2F6FB]">
                    {!isLatchUnlocked && !disabled ? (
                      <Lock className="w-3.5 h-3.5 text-[#A1B2C4]" />
                    ) : isCut ? (
                      <span className="text-[10px] font-black text-amber-300">
                        ⚡ PUTUS
                      </span>
                    ) : (
                      <Scissors className="w-3.5 h-3.5 text-amber-300" />
                    )}
                  </div>
                  <div
                    className={`h-2.5 flex-1 rounded-r-full transition-all ${
                      isCut ? 'opacity-25 translate-x-1' : ''
                    }`}
                    style={{ backgroundColor: theme.stroke }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-base sm:text-lg font-extrabold leading-snug">
                  {opt}
                </span>

                {disabled && idx === question.correctOptionIndex && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {disabled &&
                  idx === selectedOptionIndex &&
                  idx !== question.correctOptionIndex && (
                    <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 3. CRYSTAL SEAL BREAKER PG (Pecahkan 3 Segel + Hindari Kutukan Berpindah)
// ============================================================================
function PuzzleTilePg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [sealsBroken, setSealsBroken] = useState<[number, number, number, number]>([
    0, 0, 0, 0,
  ]);
  const [cursedIdx, setCursedIdx] = useState<number>(0);

  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      setCursedIdx((prev) => (prev + 1) % 4);
    }, 1600);
    return () => clearInterval(timer);
  }, [disabled]);

  const handleTapTile = (idx: number) => {
    if (
      disabled ||
      hiddenOptions.includes(idx) ||
      wrongAttemptOptions.includes(idx) ||
      sealsBroken[idx] >= 3
    ) {
      return;
    }

    if (cursedIdx === idx) {
      onPenaltyPoints?.(30, '🔮 Menyentuh Segel Terkutuk! -30 Poin');
      return;
    }

    const nextCount = Math.min(3, sealsBroken[idx] + 1);
    setSealsBroken((prev) => {
      const next = [...prev] as [number, number, number, number];
      next[idx] = nextCount;
      return next;
    });

    if (nextCount === 3) {
      setTimeout(() => onSelectPgOption(idx), 120);
    }
  };

  return (
    <div className="flex-[0.56] w-full flex flex-col gap-3">
      <div className="px-4 py-2 rounded-2xl bg-[#0A1B2E] border border-[#34506D] flex flex-wrap items-center justify-between gap-2 text-xs text-[#E1E8F0] font-bold">
        <span className="flex items-center gap-1.5">
          <KeyRound className="w-4 h-4 text-amber-300" />
          Ketuk kartu jawaban 3x untuk memecahkan segel — jangan ketuk kartu
          yang sedang terkena Kutukan Merah (-30 Poin)!
        </span>
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const isCursed = !disabled && cursedIdx === idx;
          const broken = sealsBroken[idx];
          const remaining = Math.max(0, 3 - broken);

          if (isEliminated) {
            return (
              <div
                key={idx}
                className="min-h-40 rounded-2xl border-2 border-dashed border-[#557392]/60 bg-[#1B3B5A]/45 flex items-center justify-center text-xs text-[#C4D2E1] font-bold"
              >
                Dihilangkan (50:50)
              </div>
            );
          }

          let cardTheme =
            'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#112A46] hover:bg-[#E1E8F0]';
          if (isCursed) {
            cardTheme =
              'bg-rose-50 border-rose-500 text-rose-900 ring-2 ring-rose-300';
          } else if (isWrongLocked) {
            cardTheme = 'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              cardTheme =
                'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              cardTheme = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              cardTheme = 'bg-[#E1E8F0]/60 border-[#C4D2E1] text-[#7A8CA6] opacity-50';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled || isWrongLocked}
              onClick={() => handleTapTile(idx)}
              className={`relative min-h-44 p-5 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all active:scale-95 cursor-pointer ${cardTheme}`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="w-8 h-8 rounded-lg bg-[#112A46] text-[#F2F6FB] text-xs font-black flex items-center justify-center">
                  {OPTION_LETTERS[idx]}
                </span>

                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((step) => {
                    const isUnlocked = broken >= step;
                    return (
                      <span
                        key={step}
                        className={`w-6 h-6 rounded-md border flex items-center justify-center transition-all ${
                          isUnlocked
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-700'
                            : 'bg-amber-50 border-amber-300 text-amber-700'
                        }`}
                      >
                        {isUnlocked ? (
                          <Unlock className="w-3 h-3" />
                        ) : (
                          <Lock className="w-3 h-3" />
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              <span className="text-lg sm:text-xl font-extrabold leading-snug my-2">
                {opt}
              </span>

              <span
                className={`px-3 py-1 rounded-full border text-[11px] font-bold ${
                  isCursed
                    ? 'bg-rose-600 border-rose-600 text-white animate-pulse'
                    : 'bg-[#E1E8F0] border-[#C4D2E1] text-[#112A46]'
                }`}
              >
                {isCursed
                  ? '⚠️ TERKUTUK! JANGAN SENTUH'
                  : isWrongLocked
                  ? 'SALAH (Pilih Ubin Lain)'
                  : remaining > 0
                  ? `Segel Tersisa: ${remaining}x Ketuk`
                  : 'SEGEL TERBUKA!'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 4. SPACE LASER TURRET PG (Perisai Asteroid 2-Hit + Ranjau Merah -45 Poin)
// ============================================================================
const ASTEROID_ANCHORS = [
  { x: 23, y: 27 },
  { x: 77, y: 27 },
  { x: 24, y: 66 },
  { x: 76, y: 66 },
];

function SpaceShootPg({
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

  const effectiveLockedIdx =
    lockedIdx !== null && wrongAttemptOptions.includes(lockedIdx) ? null : lockedIdx;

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
    onPenaltyPoints?.(45, '💣 Menembak Ranjau Luar Angkasa! -45 Poin');
  };

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setAimPos({ x, y });
      }}
      className="relative flex-[0.56] min-h-80 sm:min-h-96 w-full rounded-3xl bg-[#0A1B2E] border-2 border-[#557392] overflow-hidden select-none shadow-lg"
    >
      <div className="absolute top-3 left-3 z-20 px-3 py-1 rounded-full bg-[#1B3B5A] border border-[#557392] text-[11px] font-bold text-[#F2F6FB] flex items-center gap-1.5">
        <Crosshair className="w-3.5 h-3.5 text-amber-300" />
        <span>
          Tembak 1x untuk pecahkan Perisai Biru, tembak 2x untuk pilih — hindari
          Ranjau Merah (-45 Poin)!
        </span>
      </div>

      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        {!disabled && (
          <line
            x1="50"
            y1="94"
            x2={aimPos.x}
            y2={aimPos.y}
            stroke="rgba(196,210,225,0.35)"
            strokeWidth="0.4"
            strokeDasharray="1.5 1.5"
          />
        )}

        {laserTarget && (
          <line
            x1="50"
            y1="94"
            x2={laserTarget.x}
            y2={laserTarget.y}
            stroke={laserTarget.color}
            strokeWidth="1.5"
          />
        )}
      </svg>

      {!disabled && (
        <button
          type="button"
          onClick={handleHitMine}
          style={{ left: `${mineX}%`, top: `${mineY}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 px-2.5 py-1.5 rounded-full bg-rose-600/95 border-2 border-rose-300 text-white text-[10px] font-black flex items-center gap-1 shadow-md cursor-crosshair"
        >
          <Skull className="w-3.5 h-3.5" />
          <span>MINE</span>
        </button>
      )}

      {question.options.map((opt, idx) => {
        const isEliminated = hiddenOptions.includes(idx);
        const isWrongLocked = wrongAttemptOptions.includes(idx);
        const hasShield = shieldHp[idx] > 0;
        const anchor = ASTEROID_ANCHORS[idx];
        const offsetX = Math.sin(tick * 0.14 + idx * 1.6) * 2.8;
        const offsetY = Math.cos(tick * 0.12 + idx * 2.1) * 2.8;
        const curX = anchor.x + offsetX;
        const curY = anchor.y + offsetY;

        let asteroidStyle = hasShield
          ? 'bg-[#E1E8F0] border-[#557392] text-[#0A1B2E] ring-2 ring-[#557392]/45'
          : 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#F2F6FB]';

        if (isWrongLocked) {
          asteroidStyle =
            'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
        } else if (disabled) {
          if (idx === question.correctOptionIndex) {
            asteroidStyle =
              'bg-emerald-50 border-emerald-500 text-emerald-900';
          } else if (idx === selectedOptionIndex) {
            asteroidStyle = 'bg-rose-50 border-rose-500 text-rose-900';
          } else {
            asteroidStyle = 'bg-[#E1E8F0]/50 border-[#C4D2E1]/40 text-[#7A8CA6] opacity-45';
          }
        }

        if (isEliminated) {
          return (
            <div
              key={idx}
              style={{ left: `${anchor.x}%`, top: `${anchor.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-2xl border border-dashed border-[#557392]/60 bg-[#1B3B5A]/50 text-[11px] text-[#A1B2C4] font-bold"
            >
              {OPTION_LETTERS[idx]} • Hancur (50:50)
            </div>
          );
        }

        return (
          <button
            key={idx}
            type="button"
            disabled={disabled || effectiveLockedIdx !== null || isWrongLocked}
            onClick={() => handleFireAtAsteroid(idx, curX, curY)}
            style={{ left: `${curX}%`, top: `${curY}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 max-w-44 sm:max-w-60 px-3.5 py-2.5 rounded-2xl border-2 flex items-center gap-2.5 text-left transition-all cursor-crosshair ${asteroidStyle}`}
          >
            <span className="w-7 h-7 rounded-full bg-[#112A46] text-[#F2F6FB] text-xs font-black flex items-center justify-center shrink-0">
              {OPTION_LETTERS[idx]}
            </span>
            <div className="min-w-0">
              <span className="text-xs sm:text-sm font-extrabold leading-snug line-clamp-2 block">
                {opt}
              </span>
              {!disabled && !isWrongLocked && (
                <span className="text-[10px] font-bold text-[#34506D]">
                  {hasShield
                    ? '🛡️ Shield Aktif (1x Tembak)'
                    : '🎯 Terbuka (Siap Tembak)'}
                </span>
              )}
            </div>
          </button>
        );
      })}

      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-t-2xl bg-[#1B3B5A] border-t-2 border-x-2 border-[#557392] text-[#F2F6FB] text-[11px] font-black tracking-wider">
        ▲ LASER TURRET
      </div>
    </div>
  );
}

// ============================================================================
// 5. MEMORY FLIP ARENA PG (Hafalkan 4 Kartu; Intip Ulang = -20 Poin)
// ============================================================================
function MemoryFlipPg({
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
    onPenaltyPoints?.(20, '👁️ Menggunakan Intip Kartu (-20 Poin)');
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    peekTimerRef.current = setTimeout(() => {
      setIsFlippedHidden(true);
    }, 1400);
  };

  return (
    <div className="flex-[0.56] w-full flex flex-col gap-3">
      <div className="px-4 py-2 rounded-2xl bg-[#0A1B2E] border border-[#34506D] flex flex-wrap items-center justify-between gap-2 text-xs text-[#E1E8F0] font-bold">
        <span>
          {isFlippedHidden && !disabled
            ? '🃏 Kartu tertutup! Klik kartu jawaban yang benar (Intip Ulang = -20 Poin).'
            : '👀 Hafalkan posisi jawaban pada 4 kartu sebelum tertutup...'}
        </span>

        {isFlippedHidden && !disabled && !peekUsed && (
          <button
            type="button"
            onClick={handlePeek}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-black cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Intip Ulang (-20 Poin)</span>
          </button>
        )}
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const showFace = !isFlippedHidden || disabled || isWrongLocked;

          if (isEliminated) {
            return (
              <div
                key={idx}
                className="min-h-40 rounded-2xl border-2 border-dashed border-[#557392]/60 bg-[#1B3B5A]/45 flex items-center justify-center text-xs text-[#C4D2E1] font-bold"
              >
                Dihilangkan (50:50)
              </div>
            );
          }

          let cardClass = showFace
            ? 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E]'
            : 'bg-linear-to-br from-[#1B3B5A] to-[#0A1B2E] border-[#557392] text-[#F2F6FB] hover:border-[#F2F6FB]';

          if (isWrongLocked) {
            cardClass = 'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              cardClass =
                'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              cardClass = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              cardClass = 'bg-[#E1E8F0]/60 border-[#C4D2E1] text-[#7A8CA6] opacity-50';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled || isWrongLocked}
              onClick={() => onSelectPgOption(idx)}
              className={`relative min-h-44 p-5 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${cardClass}`}
            >
              <span className="absolute top-3 left-3 w-8 h-8 rounded-lg bg-[#112A46] border border-[#557392] text-[#F2F6FB] text-xs font-black flex items-center justify-center">
                {OPTION_LETTERS[idx]}
              </span>

              {showFace ? (
                <span className="text-lg sm:text-xl font-extrabold leading-snug">
                  {opt}
                </span>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-[#E1E8F0]">
                  <Sparkles className="w-7 h-7 text-amber-300" />
                  <span className="text-xs font-black tracking-wider uppercase">
                    Kartu {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-[11px] text-[#A1B2C4]">
                    Klik untuk membuka
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 6. CYBER SAFE DIAL PG (BUG FIXED: Bisa Memilih A, B, C, dan D dengan Bebas!)
// ============================================================================
function CyberSafeDialPg({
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

  return (
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
      <div className="lg:col-span-5 flex flex-col items-center justify-center gap-3">
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 rounded-full bg-[#0A1B2E] border-4 border-[#557392] flex items-center justify-center shadow-lg">
          {[
            { idx: 0, pos: 'top-2 left-1/2 -translate-x-1/2' },
            { idx: 1, pos: 'right-2 top-1/2 -translate-y-1/2' },
            { idx: 2, pos: 'bottom-2 left-1/2 -translate-x-1/2' },
            { idx: 3, pos: 'left-2 top-1/2 -translate-y-1/2' },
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
                className={`absolute ${pos} w-10 h-10 rounded-full border-2 text-xs font-black flex items-center justify-center transition-all cursor-pointer ${
                  eliminated
                    ? 'bg-white/5 border-white/10 text-gray-500'
                    : wrong
                    ? 'bg-rose-950 border-rose-400 text-rose-300'
                    : active
                    ? 'bg-amber-400 border-white text-[#0A1B2E] scale-110 shadow-md'
                    : 'bg-[#1B3B5A] border-[#7A8CA6] text-[#F2F6FB] hover:border-amber-300'
                }`}
              >
                {OPTION_LETTERS[idx]}
              </button>
            );
          })}

          <div className="flex flex-col items-center text-center pointer-events-none">
            <Compass className="w-6 h-6 text-amber-300 mb-0.5" />
            <span className="text-[10px] font-bold text-[#A1B2C4] uppercase">
              Sektor Terpilih
            </span>
            <span className="text-2xl font-black text-amber-300">
              {OPTION_LETTERS[activeDialIdx]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => rotateDial(-1)}
            className="px-3 py-2 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-xs font-bold text-[#0A1B2E] cursor-pointer transition-colors"
          >
            ↺ Putar Kiri
          </button>
          <button
            type="button"
            disabled={disabled || isCurrentBlocked}
            onClick={() => onSelectPgOption(activeDialIdx)}
            className="px-4 py-2 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-xs font-black disabled:opacity-40 cursor-pointer transition-colors"
          >
            UNLOCK [{OPTION_LETTERS[activeDialIdx]}]
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => rotateDial(1)}
            className="px-3 py-2 rounded-xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-xs font-bold text-[#0A1B2E] cursor-pointer transition-colors"
          >
            Putar Kanan ↻
          </button>
        </div>
      </div>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const isDialed = activeDialIdx === idx && !disabled;

          let boxStyle =
            'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#557392]';
          if (isEliminated) {
            boxStyle = 'bg-[#E1E8F0]/60 border-dashed border-[#C4D2E1] text-[#7A8CA6] opacity-55';
          } else if (isWrongLocked) {
            boxStyle = 'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              boxStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              boxStyle = 'bg-rose-50 border-rose-500 text-rose-900';
            }
          } else if (isDialed) {
            boxStyle =
              'bg-white border-[#112A46] ring-2 ring-[#557392]/40 text-[#0A1B2E]';
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled || isEliminated || isWrongLocked}
              onClick={() => setDialIdx(idx)}
              className={`p-4 rounded-2xl border-2 flex items-center gap-3 text-left transition-all cursor-pointer ${boxStyle}`}
            >
              <span
                className={`w-8 h-8 rounded-lg border text-xs font-black flex items-center justify-center shrink-0 ${
                  isDialed
                    ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                    : 'bg-[#F2F6FB] border-[#C4D2E1] text-[#112A46]'
                }`}
              >
                {OPTION_LETTERS[idx]}
              </span>
              <span className="text-sm sm:text-base font-bold leading-snug">
                {isEliminated ? 'Dihilangkan (50:50)' : opt}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 7. ALCHEMIST POTION LAB PG (Racik 2 Elemen Sesuai Formula; Salah = -45 Poin)
// ============================================================================
const ELEMENTS = [
  {
    id: 'fire',
    icon: '🔥',
    label: 'Api',
    color: 'border-rose-400/60 bg-rose-500/15 text-rose-200',
  },
  {
    id: 'water',
    icon: '💧',
    label: 'Air',
    color: 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200',
  },
  {
    id: 'volt',
    icon: '⚡',
    label: 'Petir',
    color: 'border-amber-400/60 bg-amber-500/15 text-amber-200',
  },
  {
    id: 'leaf',
    icon: '🌿',
    label: 'Alam',
    color: 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200',
  },
] as const;

const OPTION_FORMULAS: Array<[number, number]> = [
  [0, 1], // A: 🔥 + 💧
  [0, 2], // B: 🔥 + ⚡
  [1, 3], // C: 💧 + 🌿
  [2, 3], // D: ⚡ + 🌿
];

function AlchemistPotionPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [selectedVials, setSelectedVials] = useState<number[]>([]);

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
      onPenaltyPoints?.(
        45,
        '⚗️ Reaksi Kuali Tidak Stabil! Campuran meledak (-45 Poin)'
      );
      return;
    }

    onSelectPgOption(matchedOptionIdx);
  };

  return (
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-4 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-[#0A1B2E] border border-[#34506D]">
        <div className="flex items-center gap-2 text-xs font-black text-[#F2F6FB]">
          <FlaskConical className="w-4 h-4 text-emerald-400" />
          <span>
            Pilih 2 botol elemen sesuai formula jawaban benar (Campuran tidak
            valid = -45 Poin):
          </span>
        </div>

        <div className="flex items-center gap-2">
          {ELEMENTS.map((el, eIdx) => {
            const active = selectedVials.includes(eIdx);
            return (
              <button
                key={el.id}
                type="button"
                disabled={disabled}
                onClick={() => handlePickVial(eIdx)}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#F2F6FB] text-[#0A1B2E] border-white scale-105'
                    : el.color
                }`}
              >
                <span>{el.icon}</span>
                <span>{el.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const [f1, f2] = OPTION_FORMULAS[idx];

          if (isEliminated) {
            return (
              <div
                key={idx}
                className="min-h-40 rounded-2xl border-2 border-dashed border-[#C4D2E1] bg-[#E1E8F0] flex items-center justify-center text-xs text-[#557392] font-bold"
              >
                Formula Dihapus (50:50)
              </div>
            );
          }

          let cardClass = 'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E]';
          if (isWrongLocked) {
            cardClass = 'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              cardClass =
                'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              cardClass = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              cardClass = 'opacity-50 border-[#C4D2E1] bg-[#E1E8F0]/60 text-[#7A8CA6]';
            }
          }

          return (
            <div
              key={idx}
              className={`p-5 rounded-2xl border-2 flex flex-col items-center justify-between text-center ${cardClass}`}
            >
              <div className="px-3 py-1 rounded-full bg-[#112A46] text-xs font-black text-[#F2F6FB]">
                Formula {OPTION_LETTERS[idx]}: {ELEMENTS[f1].icon} +{' '}
                {ELEMENTS[f2].icon}
              </div>

              <span className="text-base sm:text-lg font-extrabold leading-snug my-2">
                {opt}
              </span>

              <span className="text-[11px] font-semibold text-[#34506D]">
                {ELEMENTS[f1].label} + {ELEMENTS[f2].label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 8. CYBER GATE CATCHER PG (Tangkap Kapsul Jatuh & Hindari Virus -45 Poin)
// ============================================================================
function CyberGateCatcherPg({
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

  useEffect(() => {
    catcherLaneRef.current = catcherLane;
  }, [catcherLane]);

  // Gerakkan kapsul & virus secara murni
  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      if (dropProgressRef.current + 6 >= 100) {
        if (catcherLaneRef.current === virusLaneRef.current) {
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
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-4 sm:p-6 flex flex-col justify-between gap-3">
      <div className="px-4 py-2 rounded-2xl bg-[#0A1B2E] border border-[#34506D] text-xs font-bold text-[#F2F6FB] flex flex-wrap items-center justify-between gap-2">
        <span>
          ⚡ Klik jalur / gunakan Panah Kiri-Kanan + Enter/Spasi untuk menangkap
          kapsul jawaban benar — hindari Virus Merah (-45 Poin)!
        </span>
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const isCatcherHere = catcherLane === idx && !disabled;
          const hasVirus = virusLane === idx && !disabled;

          if (isEliminated) {
            return (
              <div
                key={idx}
                className="min-h-48 rounded-2xl border-2 border-dashed border-[#C4D2E1] bg-[#E1E8F0] flex items-center justify-center text-xs text-[#557392] font-bold"
              >
                Jalur Kosong (50:50)
              </div>
            );
          }

          let laneStyle = 'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#112A46]';
          if (isWrongLocked) {
            laneStyle = 'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              laneStyle = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              laneStyle = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              laneStyle = 'bg-[#E1E8F0]/60 border-[#C4D2E1] opacity-50';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled || isWrongLocked}
              onClick={() => {
                setCatcherLane(idx);
                onSelectPgOption(idx);
              }}
              className={`relative min-h-48 p-4 rounded-2xl border-2 flex flex-col items-center justify-between overflow-hidden transition-colors cursor-pointer ${laneStyle}`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="px-2 py-0.5 rounded bg-[#112A46] text-[10px] font-black text-[#F2F6FB]">
                  LANE {OPTION_LETTERS[idx]}
                </span>

                {hasVirus && (
                  <span
                    style={{ transform: `translateY(${dropProgress * 1.1}px)` }}
                    className="px-2 py-0.5 rounded-full bg-rose-600 border border-rose-300 text-[10px] font-black text-white flex items-center gap-1"
                  >
                    <Skull className="w-3 h-3" /> VIRUS
                  </span>
                )}
              </div>

              <div className="px-3.5 py-2.5 rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] text-center my-2 shadow-xs">
                <span className="text-base sm:text-lg font-extrabold text-[#0A1B2E] leading-snug">
                  {opt}
                </span>
              </div>

              <div
                className={`w-full py-1 rounded-lg text-[10px] font-black tracking-wider transition-all ${
                  isCatcherHere
                    ? 'bg-[#112A46] text-[#F2F6FB]'
                    : 'bg-white/80 text-[#34506D]'
                }`}
              >
                {isCatcherHere ? '▲ CATCHER AKTIF' : 'KLIK TANGKAP'}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 9. NEON ARCHERY RANGE PG (Pilih Target + Kunci Wind Gauge Zona Hijau; Meleset = -35 Poin)
// ============================================================================
function NeonArcheryPg({
  question,
  hiddenOptions,
  wrongAttemptOptions,
  disabled,
  selectedOptionIndex,
  onSelectPgOption,
  onPenaltyPoints,
}: PgMiniGameProps) {
  const [selectedTarget, setSelectedTarget] = useState<number | null>(null);
  const [needlePos, setNeedlePos] = useState<number>(50);
  const dirRef = useRef<1 | -1>(1);

  const effectiveTarget =
    selectedTarget !== null &&
    !hiddenOptions.includes(selectedTarget) &&
    !wrongAttemptOptions.includes(selectedTarget)
      ? selectedTarget
      : null;

  useEffect(() => {
    if (disabled || effectiveTarget === null) return;
    const timer = setInterval(() => {
      setNeedlePos((prev) => {
        if (prev >= 96) {
          dirRef.current = -1;
          return 94;
        }
        if (prev <= 4) {
          dirRef.current = 1;
          return 6;
        }
        return prev + dirRef.current * 5;
      });
    }, 45);
    return () => clearInterval(timer);
  }, [disabled, effectiveTarget]);

  const handleReleaseArrow = () => {
    if (disabled || effectiveTarget === null) return;
    const inGreenZone = needlePos >= 32 && needlePos <= 68;
    if (!inGreenZone) {
      onPenaltyPoints?.(
        35,
        '🏹 Tembakan Meleset! Hentikan jarum di zona hijau (-35 Poin)'
      );
      return;
    }
    const chosen = effectiveTarget;
    setSelectedTarget(null);
    onSelectPgOption(chosen);
  };

  return (
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-4 sm:p-6 flex flex-col justify-between gap-4">
      <div className="px-4 py-2.5 rounded-2xl bg-[#0A1B2E] border border-[#34506D] flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-bold text-[#F2F6FB]">
          <Target className="w-4 h-4 text-rose-400 shrink-0" />
          <span>
            {effectiveTarget === null
              ? 'Langkah 1: Klik papan target jawaban yang ingin dibidik!'
              : `Langkah 2: Hentikan jarum di ZONA HIJAU untuk menembak Target ${OPTION_LETTERS[effectiveTarget]}!`}
          </span>
        </span>

        {effectiveTarget !== null && !disabled && (
          <div className="flex items-center gap-3">
            <div className="relative w-44 h-4 rounded-full bg-rose-950 border border-white/25 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/75"
                style={{ left: '32%', width: '36%' }}
              />
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-white shadow-[0_0_8px_#fff]"
                style={{ left: `${needlePos}%` }}
              />
            </div>

            <button
              type="button"
              onClick={handleReleaseArrow}
              className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0A1B2E] text-xs font-black cursor-pointer"
            >
              🏹 LEPASKAN PANAH
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {question.options.map((opt, idx) => {
          const isEliminated = hiddenOptions.includes(idx);
          const isWrongLocked = wrongAttemptOptions.includes(idx);
          const isAimed = effectiveTarget === idx && !disabled;

          if (isEliminated) {
            return (
              <div
                key={idx}
                className="min-h-40 rounded-2xl border-2 border-dashed border-[#C4D2E1] bg-[#E1E8F0] flex items-center justify-center text-xs text-[#557392] font-bold"
              >
                Target Hancur (50:50)
              </div>
            );
          }

          let boardClass =
            'bg-[#E1E8F0] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#112A46]';
          if (isAimed) {
            boardClass =
              'bg-white border-[#112A46] ring-2 ring-[#557392] text-[#0A1B2E]';
          } else if (isWrongLocked) {
            boardClass = 'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
          } else if (disabled) {
            if (idx === question.correctOptionIndex) {
              boardClass = 'bg-emerald-50 border-emerald-500 text-emerald-900';
            } else if (idx === selectedOptionIndex) {
              boardClass = 'bg-rose-50 border-rose-500 text-rose-900';
            } else {
              boardClass = 'bg-[#E1E8F0]/60 border-[#C4D2E1] text-[#7A8CA6] opacity-50';
            }
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled || isWrongLocked}
              onClick={() => setSelectedTarget(idx)}
              className={`p-5 rounded-2xl border-2 flex flex-col items-center justify-between text-center transition-all cursor-crosshair ${boardClass}`}
            >
              <div className="relative w-14 h-14 rounded-full border-4 border-rose-500/85 flex items-center justify-center bg-white">
                <div className="w-8 h-8 rounded-full border-4 border-amber-400 flex items-center justify-center">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                </div>
                {isAimed && (
                  <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded bg-[#112A46] text-[#F2F6FB] text-[10px] font-black">
                    🎯 LOCK
                  </span>
                )}
              </div>

              <span className="text-base sm:text-lg font-extrabold leading-snug my-2">
                {opt}
              </span>

              <span className="px-3 py-0.5 rounded-full bg-[#112A46] text-[11px] font-black text-[#F2F6FB]">
                Target {OPTION_LETTERS[idx]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 10. VAULT CRACKER ESAI (Kepingan Huruf + Kepingan Jebakan Alarm -30 Poin)
// ============================================================================
function VaultCrackerEsai({
  question,
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
  onPenaltyPoints,
}: EsaiMiniGameProps) {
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

  return (
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[#0A1B2E] text-xs sm:text-sm font-black">
          <Lock className="w-4 h-4 text-[#557392]" />
          <span>
            VAULT CRACKER: Susun huruf asli kata kunci — hindari simbol jebakan
            (#, @, *) yang memicu alarm (-30 Poin)!
          </span>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#E1E8F0] border border-[#C4D2E1] text-[11px] font-mono font-bold text-[#112A46]">
          Kode Acuan: {primaryKeyword.length} Huruf
        </span>
      </div>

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
          placeholder="Susun huruf asli di bawah atau ketik jawaban..."
          className="flex-1 px-4 py-3.5 rounded-2xl bg-white border-2 border-[#C4D2E1] focus:border-[#557392] text-lg sm:text-xl font-mono font-black tracking-wider text-[#0A1B2E] placeholder:text-[#7A8CA6] focus:outline-none"
        />

        {!disabled && (
          <>
            <button
              type="button"
              onClick={() => onChangeEssay(essayValue.slice(0, -1))}
              className="p-3.5 rounded-2xl bg-[#E1E8F0] hover:bg-[#C4D2E1] text-[#0A1B2E] cursor-pointer transition-colors"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onChangeEssay('')}
              className="p-3.5 rounded-2xl bg-[#E1E8F0] hover:bg-rose-100 text-[#0A1B2E] hover:text-rose-700 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {mixedTiles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {mixedTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                if (tile.isTrap) {
                  onPenaltyPoints?.(
                    30,
                    '🚨 Alarm Brankas Berbunyi! Simbol jebakan disentuh (-30 Poin)'
                  );
                  return;
                }
                onChangeEssay(essayValue + tile.ch);
              }}
              className="min-w-10 h-10 px-3 rounded-xl bg-[#E1E8F0] hover:bg-[#112A46] hover:text-[#F2F6FB] border border-[#C4D2E1] text-[#0A1B2E] font-mono font-black text-base transition-all active:scale-90 cursor-pointer disabled:opacity-40"
            >
              {tile.ch === ' ' ? '␣' : tile.ch.toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {!disabled && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!essayValue.trim()}
            onClick={() => onSubmitEssay(essayValue)}
            className="px-6 py-3 rounded-2xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-sm font-black inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Unlock className="w-4 h-4" />
            <span>Buka Brankas & Periksa</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. BRIDGE BUILDER ESAI (Bangun Jembatan Energi dengan Kata Kunci)
// ============================================================================
function BridgeBuilderEsai({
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
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="p-4 rounded-2xl bg-[#0A1B2E] border border-[#34506D] flex items-center justify-between gap-2">
        <div className="flex flex-col items-center gap-1 shrink-0">
          <div
            className={`w-10 h-10 rounded-full bg-[#F2F6FB] text-[#0A1B2E] flex items-center justify-center shadow-md transition-transform duration-300 ${
              crossing || disabled ? 'translate-x-28 sm:translate-x-48' : ''
            }`}
          >
            <User className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-[#1B3B5A] border border-[#557392] text-[10px] font-black text-[#E1E8F0]">
            START
          </span>
        </div>

        <div className="flex-1 grid grid-cols-5 gap-1.5 px-2">
          {[1, 2, 3, 4, 5].map((seg) => {
            const active = builtSegments >= seg;
            return (
              <div
                key={seg}
                className={`h-3 rounded-full transition-all duration-300 ${
                  active
                    ? 'bg-[#C4D2E1] shadow-sm'
                    : 'bg-white/10 border border-dashed border-white/20'
                }`}
              />
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-1 shrink-0">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 flex items-center justify-center">
            <Flag className="w-5 h-5" />
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-400/40 text-[10px] font-black text-emerald-200">
            GOAL
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[#0A1B2E] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#557392]" />
            Ketik jawaban yang memuat kata kunci acuan untuk menyalakan
            jembatan!
          </span>
          <span className="text-[11px] text-[#34506D] font-semibold">
            Segmen Jembatan: {builtSegments}/5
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
          placeholder="Ketik jawaban esai di sini..."
          className="w-full px-4 py-3.5 rounded-2xl bg-white border-2 border-[#C4D2E1] focus:border-[#557392] text-base sm:text-lg text-[#0A1B2E] placeholder:text-[#7A8CA6] focus:outline-none"
        />
      </div>

      {!disabled && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!essayValue.trim() || crossing}
            onClick={handleCross}
            className="px-6 py-3 rounded-2xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-sm font-black inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Bangun Jembatan & Seberangi</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 12. CYBER WORD FORGE ESAI (Tempa Suku Kata Kunci di Atas Paron)
// ============================================================================
function CyberWordForgeEsai({
  question,
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
}: EsaiMiniGameProps) {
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

  return (
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="flex items-center justify-between gap-2 text-xs font-black text-[#0A1B2E]">
        <span className="flex items-center gap-2">
          <Hammer className="w-4 h-4 text-[#557392]" />
          CYBER WORD FORGE: Gabungkan potongan kata atau tempa manual!
        </span>
      </div>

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
          placeholder="Hasil tempaan kata kunci..."
          className="flex-1 px-4 py-3.5 rounded-2xl bg-white border-2 border-[#C4D2E1] focus:border-[#557392] text-lg font-bold text-[#0A1B2E] placeholder:text-[#7A8CA6] focus:outline-none"
        />

        {!disabled && (
          <button
            type="button"
            onClick={() => onChangeEssay('')}
            className="px-3.5 py-3.5 rounded-2xl bg-[#E1E8F0] hover:bg-rose-100 text-xs font-bold text-[#0A1B2E] hover:text-rose-700 cursor-pointer transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {syllableChunks.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {syllableChunks.map((chunk, i) => (
            <button
              key={`${chunk}-${i}`}
              type="button"
              disabled={disabled}
              onClick={() => onChangeEssay(essayValue + chunk)}
              className="px-3.5 py-2 rounded-xl bg-[#E1E8F0] hover:bg-[#112A46] hover:text-[#F2F6FB] border border-[#C4D2E1] text-[#0A1B2E] font-mono font-black text-sm transition-all cursor-pointer disabled:opacity-40"
            >
              +{chunk}
            </button>
          ))}
        </div>
      )}

      {!disabled && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!essayValue.trim()}
            onClick={() => onSubmitEssay(essayValue)}
            className="px-6 py-3 rounded-2xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-sm font-black inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Hammer className="w-4 h-4" />
            <span>Tempa & Uji Jawaban</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 13. ROCKET FUEL IGNITION ESAI (Isi Bahan Bakar + Kalibrasi Thrust; Overheat = -40 Poin)
// ============================================================================
function RocketLaunchEsai({
  question,
  disabled,
  essayValue,
  onChangeEssay,
  onSubmitEssay,
  onPenaltyPoints,
}: EsaiMiniGameProps) {
  const [thrustPos, setThrustPos] = useState<number>(45);
  const dirRef = useRef<1 | -1>(1);

  useEffect(() => {
    if (disabled) return;
    const timer = setInterval(() => {
      setThrustPos((prev) => {
        if (prev >= 95) {
          dirRef.current = -1;
          return 92;
        }
        if (prev <= 5) {
          dirRef.current = 1;
          return 8;
        }
        return prev + dirRef.current * 4;
      });
    }, 55);
    return () => clearInterval(timer);
  }, [disabled]);

  const targetLen = Math.max(3, (question.referenceKeywords[0] || '').length);
  const fuelPct = Math.min(
    100,
    Math.round((essayValue.trim().length / targetLen) * 100)
  );

  const handleLaunch = () => {
    if (disabled || !essayValue.trim()) return;
    if (thrustPos > 78) {
      onPenaltyPoints?.(
        40,
        '🔥 Mesin Roket Overheat di Zona Merah! (-40 Poin)'
      );
      return;
    }
    onSubmitEssay(essayValue);
  };

  return (
    <div className="qr-card flex-[0.56] w-full rounded-3xl border-2 border-[#C4D2E1] p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div className="p-4 rounded-2xl bg-[#0A1B2E] border border-[#34506D] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#1B3B5A] border border-[#557392] text-amber-300 flex items-center justify-center">
            <Rocket className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-black text-[#F2F6FB]">
              ROCKET FUEL IGNITION
            </p>
            <p className="text-[11px] text-[#A1B2C4]">
              Isi bahan bakar lalu luncurkan sebelum jarum masuk Zona Merah
              Overheat (-40 Poin)!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-32 space-y-1">
            <div className="flex justify-between text-[10px] font-black text-[#E1E8F0]">
              <span>FUEL</span>
              <span>{fuelPct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-linear-to-r from-[#C4D2E1] to-[#557392] transition-all duration-300"
                style={{ width: `${fuelPct}%` }}
              />
            </div>
          </div>

          <div className="w-36 space-y-1">
            <div className="flex justify-between text-[10px] font-black text-emerald-300">
              <span>THRUST SAFE</span>
              <span className="text-rose-400">RED &gt;78%</span>
            </div>
            <div className="relative w-full h-2.5 rounded-full bg-emerald-500/35 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 right-0 bg-rose-600/85"
                style={{ width: '22%' }}
              />
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-white"
                style={{ left: `${thrustPos}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <input
        type="text"
        disabled={disabled}
        value={essayValue}
        onChange={(e) => onChangeEssay(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && essayValue.trim() && !disabled) {
            e.preventDefault();
            handleLaunch();
          }
        }}
        placeholder="Masukkan bahan bakar kata kunci jawaban..."
        className="w-full px-4 py-3.5 rounded-2xl bg-white border-2 border-[#C4D2E1] focus:border-[#557392] text-base sm:text-lg text-[#0A1B2E] placeholder:text-[#7A8CA6] focus:outline-none"
      />

      {!disabled && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!essayValue.trim()}
            onClick={handleLaunch}
            className="px-6 py-3 rounded-2xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-sm font-black inline-flex items-center gap-2 disabled:opacity-40 cursor-pointer transition-colors"
          >
            <Flame className="w-4 h-4 text-amber-300" />
            <span>Ignite & Luncurkan</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// ROUTER UTAMA 13 MINI-GAME (9 PG + 4 ESAI)
// ============================================================================
export default function LatihanMiniGameArena(props: LatihanMiniGameArenaProps) {
  const qKey = props.question.id;
  switch (props.miniGameId) {
    case 'maze_pg':
      return <MazeRunnerPg key={qKey} {...props} />;
    case 'cut_wire_pg':
      return <CutWireBomPg key={qKey} {...props} />;
    case 'puzzle_pg':
      return <PuzzleTilePg key={qKey} {...props} />;
    case 'meteor_shoot_pg':
      return <SpaceShootPg key={qKey} {...props} />;
    case 'card_flip_pg':
      return <MemoryFlipPg key={qKey} {...props} />;
    case 'safe_dial_pg':
      return <CyberSafeDialPg key={qKey} {...props} />;
    case 'potion_mix_pg':
      return <AlchemistPotionPg key={qKey} {...props} />;
    case 'rhythm_catch_pg':
      return <CyberGateCatcherPg key={qKey} {...props} />;
    case 'archery_target_pg':
      return <NeonArcheryPg key={qKey} {...props} />;
    case 'cipher_lock_esai':
      return <VaultCrackerEsai key={qKey} {...props} />;
    case 'bridge_builder_esai':
      return <BridgeBuilderEsai key={qKey} {...props} />;
    case 'word_forge_esai':
      return <CyberWordForgeEsai key={qKey} {...props} />;
    case 'rocket_launch_esai':
      return <RocketLaunchEsai key={qKey} {...props} />;
    default:
      return null;
  }
}