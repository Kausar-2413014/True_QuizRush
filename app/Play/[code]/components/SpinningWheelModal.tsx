'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clock,
  Compass,
  Crosshair,
  Crown,
  Eye,
  Flame,
  Lightbulb,
  Lock,
  Scissors,
  Shield,
  Snowflake,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { ALL_POWERUPS, PowerUpDefinition } from '@/app/Createquiz/types';
import {
  isQuizSoundMuted,
  playSpinningWheelSound,
  setQuizSoundMuted,
  stopSpinningWheelSound,
} from '@/app/lib/quiz-sounds';
import AnimatedModal from '@/app/components/AnimatedModal';
import AppIcon from '@/app/components/AppIcon';

interface SpinningWheelModalProps {
  isOpen: boolean;
  availablePowerUps: PowerUpDefinition[];
  currentInventory: PowerUpDefinition[];
  triggerReason: string;
  onClaimPowerUp: (won: PowerUpDefinition) => void;
}

function getBuffLogo(pu: PowerUpDefinition) {
  const key = `${pu.id} ${pu.name}`.toLowerCase();

  if (key.includes('freeze') || key.includes('beku')) {
    return <Snowflake className="w-5 h-5 text-sky-500 dark:text-sky-300" />;
  }
  if (key.includes('time') || key.includes('waktu') || key.includes('extra')) {
    return <Clock className="w-5 h-5 text-blue-600 dark:text-cyan-300" />;
  }
  if (key.includes('triple') || key.includes('combo')) {
    return <Flame className="w-5 h-5 text-orange-500 dark:text-orange-300" />;
  }
  if (key.includes('double') || key.includes('point') || key.includes('poin')) {
    return <Zap className="w-5 h-5 text-amber-500 dark:text-amber-300" />;
  }
  if (key.includes('fifty') || key.includes('50') || key.includes('eliminat')) {
    return <Scissors className="w-5 h-5 text-pink-600 dark:text-pink-300" />;
  }
  if (key.includes('shield') || key.includes('perisai')) {
    return <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-300" />;
  }
  if (key.includes('sniper') || key.includes('target')) {
    return <Crosshair className="w-5 h-5 text-rose-600 dark:text-rose-300" />;
  }
  if (key.includes('clue') || key.includes('hint') || key.includes('tactical')) {
    return <Lightbulb className="w-5 h-5 text-amber-600 dark:text-yellow-300" />;
  }
  if (key.includes('vision') || key.includes('eye') || key.includes('peek')) {
    return <Eye className="w-5 h-5 text-indigo-600 dark:text-indigo-300" />;
  }
  if (key.includes('crown') || key.includes('king') || key.includes('master')) {
    return <Crown className="w-5 h-5 text-amber-500 dark:text-amber-300" />;
  }
  if (key.includes('compass') || key.includes('guide')) {
    return <Compass className="w-5 h-5 text-teal-600 dark:text-teal-300" />;
  }
  return <Sparkles className="w-5 h-5 text-violet-600 dark:text-violet-300" />;
}

export default function SpinningWheelModal({
  isOpen,
  availablePowerUps,
  currentInventory,
  triggerReason,
  onClaimPowerUp,
}: SpinningWheelModalProps) {
  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={() => {}}
      size="wide"
      maxWidthClass="w-[95vw] max-w-5xl"
      accent="amber"
      closeOnBackdrop={false}
      closeOnEscape={false}
      disableClose
      panelClassName="max-h-[92vh] flex flex-col"
      ariaLabelledBy="spinning-wheel-modal-title"
    >
      {isOpen && (
        <SpinningWheelModalContent
          availablePowerUps={availablePowerUps}
          currentInventory={currentInventory}
          triggerReason={triggerReason}
          onClaimPowerUp={onClaimPowerUp}
        />
      )}
    </AnimatedModal>
  );
}

function SpinningWheelModalContent({
  availablePowerUps,
  currentInventory,
  triggerReason,
  onClaimPowerUp,
}: Omit<SpinningWheelModalProps, 'isOpen'>) {
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [isSelecting, setIsSelecting] = useState<boolean>(true);
  const [wonPowerUp, setWonPowerUp] = useState<PowerUpDefinition | null>(null);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(() =>
    isQuizSoundMuted(),
  );

  // Pastikan selalu menampilkan 12 kartu (4x3)
  const twelveCards = useMemo(() => {
    const base = ALL_POWERUPS.length > 0 ? ALL_POWERUPS : availablePowerUps;
    if (base.length === 0) return [];
    const list: PowerUpDefinition[] = [];
    for (let i = 0; i < 12; i++) {
      list.push(base[i % base.length]);
    }
    return list;
  }, [availablePowerUps]);

  const allowedIdSet = useMemo(
    () => new Set(availablePowerUps.map((p) => p.id)),
    [availablePowerUps],
  );

  const initialCardsRef = useRef(twelveCards);
  const initialAllowedIdsRef = useRef(allowedIdSet);

  useEffect(() => {
    const cards = initialCardsRef.current;
    const allowedSet = initialAllowedIdsRef.current;
    if (cards.length === 0) return;

    // Cari indeks kartu yang diizinkan (tidak di-ban pengajar)
    const eligibleIndices = cards
      .map((item, idx) => (allowedSet.has(item.id) ? idx : -1))
      .filter((idx) => idx !== -1);

    const pool =
      eligibleIndices.length > 0
        ? eligibleIndices
        : cards.map((_, idx) => idx);

    const finalChosenIdx = pool[Math.floor(Math.random() * pool.length)];

    // Durasi pemilihan tepat 5 detik, tersinkron penuh dengan efek suara spinning wheel
    const TARGET_SPIN_DURATION_MS = 5000;
    const totalSteps = 32;
    const rawDelays = Array.from({ length: totalSteps }, (_, i) => {
      const progress = (i + 1) / totalSteps;
      return 55 + Math.pow(progress, 2.5) * 380;
    });
    const rawSum = rawDelays.reduce((acc, d) => acc + d, 0);
    const stepDelays = rawDelays.map((d) =>
      Math.max(35, Math.round((d / rawSum) * TARGET_SPIN_DURATION_MS)),
    );

    playSpinningWheelSound(TARGET_SPIN_DURATION_MS / 1000);

    let cancelled = false;
    let step = 0;
    let timerId: ReturnType<typeof setTimeout>;

    const runRandomHighlight = () => {
      if (cancelled) return;
      step += 1;

      if (step < totalSteps) {
        const randomIdx = pool[Math.floor(Math.random() * pool.length)];
        setHighlightedIndex(randomIdx);
        timerId = setTimeout(runRandomHighlight, stepDelays[step]);
      } else {
        setHighlightedIndex(finalChosenIdx);
        setIsSelecting(false);
        setWonPowerUp(cards[finalChosenIdx]);
      }
    };

    timerId = setTimeout(runRandomHighlight, stepDelays[0]);

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      stopSpinningWheelSound();
    };
  }, []);

  if (twelveCards.length === 0) return null;

  const isInventoryFull = currentInventory.length >= 3;
  const oldestItem = isInventoryFull ? currentInventory[0] : null;

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setQuizSoundMuted(nextMuted);
  };

  const handleConfirmClaim = () => {
    if (!wonPowerUp || isClaiming) return;
    stopSpinningWheelSound();
    setIsClaiming(true);
    onClaimPowerUp(wonPowerUp);
  };

  return (
    <>
      {/* HEADER ATAS */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-border-subtle bg-inset flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/35 text-reward-text flex items-center justify-center shrink-0 mt-0.5">
            <AppIcon name="solar:stars-bold-duotone" size={22} />
          </div>
          <div className="space-y-0.5 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-reward-soft border border-amber-300 dark:border-reward/35 text-reward-text text-[11px] font-bold">
              {triggerReason}
            </span>
            <h2
              id="spinning-wheel-modal-title"
              className="font-heading text-lg sm:text-xl font-bold text-text-primary tracking-tight"
            >
              {isSelecting
                ? 'Mengacak 12 Kartu Power-Up...'
                : 'Power-Up Acak Terpilih!'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden md:inline text-xs font-medium text-text-secondary">
            12 Kartu Buff · Sistem memilih 1 otomatis
          </span>
          <button
            type="button"
            onClick={handleToggleSound}
            title={soundMuted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface hover:bg-elevated border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary cursor-pointer"
          >
            {soundMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-danger-text" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-accent-text" />
            )}
            <span>{soundMuted ? 'Mute' : 'Suara'}</span>
          </button>
        </div>
      </div>

      {/* GRID 12 KARTU BUFF (4x3) */}
      <div className="p-4 sm:p-5 overflow-y-auto flex-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {twelveCards.map((pu, idx) => {
            const isAllowed = allowedIdSet.has(pu.id);
            const isHighlighted = highlightedIndex === idx;
            const isWinner = !isSelecting && wonPowerUp && isHighlighted;
            const isDimmedOther =
              !isSelecting && wonPowerUp && !isHighlighted;

            return (
              <div
                key={`${pu.id}-${idx}`}
                className={`relative rounded-xl p-3.5 border-2 border-b-4 transition-all duration-150 flex flex-col justify-between gap-2 ${
                  !isAllowed
                    ? 'bg-inset/60 border-slate-300/60 dark:border-border-subtle opacity-40'
                    : isWinner
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 border-b-emerald-700 scale-[1.03] z-10 shadow-md'
                      : isHighlighted
                        ? 'bg-amber-50 dark:bg-amber-500/20 border-amber-500 border-b-amber-700 scale-[1.02] shadow-sm'
                        : isDimmedOther
                          ? 'bg-inset/80 border-slate-300/70 dark:border-border-subtle opacity-45'
                          : 'bg-inset border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                      isWinner
                        ? 'bg-emerald-100 dark:bg-emerald-500/25 border-emerald-400'
                        : isHighlighted
                          ? 'bg-amber-100 dark:bg-amber-500/25 border-amber-400'
                          : 'bg-surface border-slate-300 dark:border-border-subtle'
                    }`}
                  >
                    {getBuffLogo(pu)}
                  </div>

                  {!isAllowed ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-danger-soft border border-danger/35 text-[10px] font-bold text-danger-text">
                      <Lock className="w-3 h-3" /> BAN
                    </span>
                  ) : isWinner ? (
                    <span className="px-2 py-0.5 rounded-lg bg-success text-[#0F131F] text-[10px] font-extrabold tracking-wide">
                      TERPILIH
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono font-bold text-text-muted tabular-nums">
                      #{idx + 1}
                    </span>
                  )}
                </div>

                <div className="space-y-0.5">
                  <h3 className="font-heading text-xs sm:text-sm font-bold text-text-primary leading-tight">
                    {pu.name}
                  </h3>
                  <p className="text-[11px] text-text-secondary leading-snug line-clamp-2">
                    {pu.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* FOOTER HASIL & TOMBOL SIMPAN */}
      <div className="px-5 py-4 border-t border-slate-200 dark:border-border-subtle bg-inset flex flex-col md:flex-row items-center justify-between gap-3.5 shrink-0">
        {wonPowerUp ? (
          <>
            <div className="flex items-center gap-3 text-left min-w-0">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shrink-0">
                {getBuffLogo(wonPowerUp)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-sm sm:text-base font-bold text-success-text">
                    {wonPowerUp.name}
                  </span>
                  {isInventoryFull && oldestItem && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-danger-soft border border-danger/35 text-[11px] font-bold text-danger-text">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Slot penuh — mengganti {oldestItem.name}
                    </span>
                  )}
                </div>
                <p className="text-xs text-text-secondary mt-0.5">
                  {wonPowerUp.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isClaiming}
              onClick={handleConfirmClaim}
              className="w-full md:w-auto px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>Simpan ke Inventory &amp; Lanjut Soal</span>
            </button>
          </>
        ) : (
          <div className="w-full py-1.5 text-center text-xs sm:text-sm font-bold text-reward-text animate-pulse">
            Roda sedang berputar — memilih 1 Power-Up dari 12 kartu...
          </div>
        )}
      </div>
    </>
  );
}
