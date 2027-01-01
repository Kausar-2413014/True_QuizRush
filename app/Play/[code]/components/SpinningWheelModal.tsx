'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
} from 'motion/react';
import {
  AlertTriangle,
  Check,
  FastForward,
  Lock,
  Sparkles,
  Volume2,
  VolumeX,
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
import PowerUpSvgIcon, {
  getPowerUpVisualTheme,
} from '@/app/components/PowerUpSvgIcon';
import { fireConfettiBurst } from '@/app/components/magicui/confetti';
import { safeDuration, safeTransformTemplate } from '@/app/lib/safe-motion';

interface SpinningWheelModalProps {
  isOpen: boolean;
  availablePowerUps: PowerUpDefinition[];
  currentInventory: PowerUpDefinition[];
  triggerReason: string;
  onClaimPowerUp: (won: PowerUpDefinition) => void;
}

const CARD_WIDTH = 148;
const CARD_GAP = 12;
const SLOT_STEP = CARD_WIDTH + CARD_GAP;
const TOTAL_STRIP_CARDS = 48;
const START_INDEX = 3;
const WINNER_INDEX = 38;
const SPIN_DURATION_SEC = 4.2;

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface SpinPlan {
  strip: PowerUpDefinition[];
  winner: PowerUpDefinition;
}

function buildSpinPlan(availablePowerUps: PowerUpDefinition[]): SpinPlan | null {
  const catalog = ALL_POWERUPS.length > 0 ? ALL_POWERUPS : availablePowerUps;
  if (catalog.length === 0) return null;

  const eligiblePool =
    availablePowerUps.length > 0 ? availablePowerUps : catalog;
  const winner =
    eligiblePool[Math.floor(Math.random() * eligiblePool.length)];

  const strip: PowerUpDefinition[] = [];
  let bag: PowerUpDefinition[] = [];

  for (let i = 0; i < TOTAL_STRIP_CARDS; i++) {
    if (bag.length === 0) {
      bag = shuffleArray(catalog);
    }
    let next = bag.pop()!;
    const prev = strip[i - 1];
    if (prev && next.id === prev.id && bag.length > 0) {
      const swapIdx = bag.findIndex((item) => item.id !== prev.id);
      if (swapIdx !== -1) {
        const replacement = bag[swapIdx];
        bag[swapIdx] = next;
        next = replacement;
      }
    }
    strip.push(next);
  }

  // Tempatkan pemenang asli sistem pada indeks target yang tepat di bawah jarum tengah
  strip[WINNER_INDEX] = winner;

  // Pastikan tetangga kiri/kanan pemenang berbeda jenis agar pendaratan terlihat kontras & tajam
  if (catalog.length > 1) {
    if (strip[WINNER_INDEX - 1]?.id === winner.id) {
      const alt = catalog.find((p) => p.id !== winner.id);
      if (alt) strip[WINNER_INDEX - 1] = alt;
    }
    if (strip[WINNER_INDEX + 1]?.id === winner.id) {
      const alt = catalog.find(
        (p) => p.id !== winner.id && p.id !== strip[WINNER_INDEX + 2]?.id,
      );
      if (alt) strip[WINNER_INDEX + 1] = alt;
    }
  }

  return { strip, winner };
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
      size="4xl"
      maxWidthClass="w-[95vw] max-w-4xl"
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
  const prefersReducedMotion = useReducedMotion();

  const [spinPlan] = useState<SpinPlan | null>(() =>
    buildSpinPlan(availablePowerUps),
  );
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [isClaiming, setIsClaiming] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(() =>
    isQuizSoundMuted(),
  );
  const [hasViewportWidth, setHasViewportWidth] = useState<boolean>(false);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const viewportWidthRef = useRef<number>(0);
  const animControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const finishedRef = useRef<boolean>(false);
  const confettiFiredRef = useRef<boolean>(false);

  const trackX = useMotionValue(0);
  const trackTransform = useTransform(
    trackX,
    (value) => `translate3d(${value}px, 0, 0)`,
  );

  const allowedIdSet = useMemo(
    () => new Set(availablePowerUps.map((p) => p.id)),
    [availablePowerUps],
  );

  const twelveCatalog = useMemo(() => {
    const base = ALL_POWERUPS.length > 0 ? ALL_POWERUPS : availablePowerUps;
    return base.slice(0, 12);
  }, [availablePowerUps]);

  const computeCenteredX = useCallback((cardIndex: number, vpWidth: number) => {
    return vpWidth / 2 - (cardIndex * SLOT_STEP + CARD_WIDTH / 2);
  }, []);

  const markSpinComplete = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setIsSpinning(false);

    if (!confettiFiredRef.current && !prefersReducedMotion) {
      confettiFiredRef.current = true;
      fireConfettiBurst(viewportRef.current, {
        particleCount: 38,
        spread: 60,
        startVelocity: 26,
        scalar: 0.85,
      });
    }
  }, [prefersReducedMotion]);

  // Ukur lebar lintasan responsif agar kartu pemenang selalu berhenti persis di tengah jarum
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = el.clientWidth;
      if (nextWidth > 0) {
        viewportWidthRef.current = nextWidth;
        if (finishedRef.current) {
          trackX.set(computeCenteredX(WINNER_INDEX, nextWidth));
        } else {
          setHasViewportWidth(true);
        }
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [computeCenteredX, trackX]);

  // Jalankan animasi horizontal roulette (aman untuk React Strict Mode & bebas WAAPI KeyframeEffect bug)
  useEffect(() => {
    if (!spinPlan || !hasViewportWidth || finishedRef.current) return;

    const vpWidth = viewportWidthRef.current;
    if (vpWidth <= 0) return;

    let cancelled = false;
    const initialX = computeCenteredX(START_INDEX, vpWidth);
    const targetX = computeCenteredX(WINNER_INDEX, vpWidth);
    trackX.set(initialX);

    const durationSec = safeDuration(
      prefersReducedMotion ? 0.35 : SPIN_DURATION_SEC,
      SPIN_DURATION_SEC,
    );
    if (!prefersReducedMotion) {
      playSpinningWheelSound(durationSec);
    }

    const controls = animate(trackX, targetX, {
      duration: durationSec,
      ease: [0.12, 0.85, 0.18, 1],
      onComplete: () => {
        if (cancelled) return;
        const latestWidth = viewportRef.current?.clientWidth || viewportWidthRef.current;
        if (latestWidth > 0) {
          trackX.set(computeCenteredX(WINNER_INDEX, latestWidth));
        }
        markSpinComplete();
      },
    });
    animControlsRef.current = controls;

    return () => {
      cancelled = true;
      controls.stop();
      animControlsRef.current?.stop();
      stopSpinningWheelSound();
    };
  }, [
    spinPlan,
    hasViewportWidth,
    computeCenteredX,
    trackX,
    prefersReducedMotion,
    markSpinComplete,
  ]);

  if (!spinPlan) return null;

  const { strip, winner } = spinPlan;
  const winnerTheme = getPowerUpVisualTheme(winner.id, winner.name);
  const isInventoryFull = currentInventory.length >= 3;
  const oldestItem = isInventoryFull ? currentInventory[0] : null;

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setQuizSoundMuted(nextMuted);
  };

  const handleSkipAnimation = () => {
    const vpWidth = viewportRef.current?.clientWidth || viewportWidthRef.current;
    if (!isSpinning || vpWidth <= 0) return;
    animControlsRef.current?.stop();
    animControlsRef.current = null;
    stopSpinningWheelSound();

    // Skip instan (durasi 0): langsung berhenti persis di tengah kartu pemenang tanpa membuat KeyframeEffect baru
    const targetX = computeCenteredX(WINNER_INDEX, vpWidth);
    trackX.set(targetX);
    markSpinComplete();
  };

  const handleConfirmClaim = () => {
    if (isSpinning || isClaiming) return;
    stopSpinningWheelSound();
    setIsClaiming(true);
    onClaimPowerUp(winner);
  };

  return (
    <>
      {/* HEADER MODAL */}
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
              {isSpinning
                ? 'Memutar Arcade Power-Up Spinner...'
                : 'Hadiah Power-Up Didapatkan!'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isSpinning && (
            <button
              type="button"
              onClick={handleSkipAnimation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface hover:bg-elevated border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Lewati Animasi</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleSound}
            title={soundMuted ? 'Aktifkan Suara' : 'Bisukan Suara'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface hover:bg-elevated border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary cursor-pointer transition-colors"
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

      {/* BODY: HORIZONTAL ROULETTE SPINNER + MINI 12-ICON BAR + PANEL DETAIL HADIAH */}
      <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
        {/* PANGGUNG LINTASAN ROULETTE HORIZONTAL */}
        <div className="relative rounded-2xl bg-inset border-2 border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-slate-950 py-6 overflow-hidden">
          {/* Jarum Penunjuk Atas (Segitiga Emas/Amber) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
          >
            <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
              <path
                d="M2 2H24L13 14L2 2Z"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Garis Sorot Vertikal Emas/Amber Tengah */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-[3px] rounded-full z-20 transition-colors duration-300 ${
              isSpinning
                ? 'bg-amber-500/80'
                : 'bg-emerald-500/85 dark:bg-amber-400/90'
            }`}
          />

          {/* Jarum Penunjuk Bawah (Segitiga Emas/Amber) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center"
          >
            <svg width="26" height="16" viewBox="0 0 26 16" fill="none">
              <path
                d="M2 14H24L13 2L2 14Z"
                fill="#F59E0B"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          {/* Gradient Edge Mask Kiri & Kanan */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-20"
            style={{
              background:
                'linear-gradient(to right, var(--bg-inset) 0%, color-mix(in srgb, var(--bg-inset) 82%, transparent) 48%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-20"
            style={{
              background:
                'linear-gradient(to left, var(--bg-inset) 0%, color-mix(in srgb, var(--bg-inset) 82%, transparent) 48%, transparent 100%)',
            }}
          />

          {/* Viewport Lintasan Kartu */}
          <div ref={viewportRef} className="relative w-full overflow-hidden py-2">
            <motion.div
              style={{ transform: trackTransform, gap: `${CARD_GAP}px` }}
              className="flex items-stretch will-change-transform"
            >
              {strip.map((pu, idx) => {
                const theme = getPowerUpVisualTheme(pu.id, pu.name);
                const isAllowed = allowedIdSet.has(pu.id);
                const isWinnerCard = !isSpinning && idx === WINNER_INDEX;
                const isDimmed = !isSpinning && idx !== WINNER_INDEX;

                return (
                  <div
                    key={`${pu.id}-${idx}`}
                    style={{ width: `${CARD_WIDTH}px` }}
                    className={`relative shrink-0 rounded-2xl overflow-hidden border-2 border-b-4 transition-all duration-300 flex flex-col ${
                      isWinnerCard
                        ? 'bg-emerald-50 dark:bg-emerald-950/75 border-emerald-500 dark:border-emerald-400 border-b-emerald-700 ring-2 ring-amber-400/85 scale-[1.06] z-20 shadow-lg'
                        : !isAllowed
                          ? 'bg-surface/65 border-slate-300/70 dark:border-border-subtle border-b-slate-300/80 dark:border-b-slate-950 opacity-45'
                          : isDimmed
                            ? 'bg-surface border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 opacity-50'
                            : 'bg-surface border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-slate-950 shadow-xs'
                    }`}
                  >
                    {/* Strip Warna Kategori */}
                    <div
                      aria-hidden="true"
                      className={`h-1.5 w-full shrink-0 ${theme.stripClass}`}
                    />

                    {/* Badge Terpilih / BAN */}
                    {isWinnerCard && (
                      <span className="absolute top-2.5 right-2 px-1.5 py-0.5 rounded-md bg-emerald-500 text-[#0F131F] text-[9px] font-extrabold tracking-wide uppercase shadow-xs">
                        TERPILIH
                      </span>
                    )}
                    {!isAllowed && !isWinnerCard && (
                      <span className="absolute top-2.5 right-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-danger-soft border border-danger/35 text-[9px] font-bold text-danger-text">
                        <Lock className="w-2.5 h-2.5" /> BAN
                      </span>
                    )}

                    <div className="p-3 pt-3.5 flex-1 flex flex-col items-center justify-between text-center gap-2">
                      {/* Ikon SVG Besar */}
                      <div
                        className={`w-16 h-16 rounded-2xl border flex items-center justify-center ${
                          isWinnerCard
                            ? 'bg-white dark:bg-surface border-emerald-400 dark:border-emerald-400/70'
                            : 'bg-inset border-slate-200 dark:border-border-subtle'
                        }`}
                      >
                        <PowerUpSvgIcon id={pu.id} name={pu.name} size={52} />
                      </div>

                      <div className="space-y-1 w-full">
                        <p className="font-heading text-xs font-bold text-text-primary leading-tight line-clamp-1">
                          {pu.name}
                        </p>
                        <span
                          className={`inline-block px-2 py-0.5 rounded-md border text-[9.5px] font-bold ${theme.badgeClass}`}
                        >
                          {pu.category === 'buff' ? 'Buff' : 'Instan'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>

        {/* BAR INDIKATOR MINI 12 POWER-UP */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-0.5 text-[11px] font-bold text-text-secondary">
            <span>Pool 12 Power-Up QuizRush</span>
            <span className="tabular-nums text-text-muted">
              {availablePowerUps.length}/12 Aktif
            </span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
            {twelveCatalog.map((pu) => {
              const isAllowed = allowedIdSet.has(pu.id);
              const isWonChip = !isSpinning && winner.id === pu.id;
              const theme = getPowerUpVisualTheme(pu.id, pu.name);

              return (
                <div
                  key={pu.id}
                  title={`${pu.name}${isAllowed ? '' : ' (BAN oleh pengajar)'} — ${pu.description}`}
                  className={`relative h-10 rounded-xl border-[1.5px] flex items-center justify-center transition-all ${
                    isWonChip
                      ? `bg-emerald-50 dark:bg-emerald-500/20 ${theme.glowRingClass} ring-2 ring-amber-400/75 scale-105 z-10`
                      : !isAllowed
                        ? 'bg-inset/50 border-slate-300/60 dark:border-border-subtle opacity-35'
                        : 'bg-inset border-slate-300/80 dark:border-border-subtle opacity-85'
                  }`}
                >
                  <PowerUpSvgIcon id={pu.id} name={pu.name} size={24} />
                  {!isAllowed && (
                    <Lock className="w-2.5 h-2.5 text-danger-text absolute bottom-0.5 right-0.5" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* PANEL DETAIL HADIAH / STATUS PUTAR */}
        {!isSpinning ? (
          <motion.div
            transformTemplate={safeTransformTemplate}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: safeDuration(0.25, 0.25), ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/35 border-2 border-emerald-400 dark:border-emerald-500/55 border-b-4 border-b-emerald-500/80 dark:border-b-emerald-950 p-4 sm:p-5 flex flex-col md:flex-row items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 text-left min-w-0 w-full md:w-auto">
              <div
                className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-2xl bg-white dark:bg-surface border-2 ${winnerTheme.glowRingClass} flex items-center justify-center shrink-0 shadow-xs`}
              >
                <PowerUpSvgIcon id={winner.id} name={winner.name} size={58} />
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-heading text-base sm:text-lg font-bold text-text-primary leading-tight">
                    {winner.name}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-bold ${winnerTheme.badgeClass}`}
                  >
                    {winner.badgeText}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-text-secondary leading-snug">
                  {winner.description}
                </p>

                {isInventoryFull && oldestItem ? (
                  <p className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-danger-soft border border-danger/35 text-[11px] font-bold text-danger-text">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Inventory penuh (3/3) — akan menggantikan {oldestItem.name}
                    </span>
                  </p>
                ) : (
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold text-success-text tabular-nums">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Siap disimpan ke Inventory Slot {currentInventory.length + 1}/3
                    </span>
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={isClaiming}
              onClick={handleConfirmClaim}
              className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>Simpan ke Inventory &amp; Lanjut Soal</span>
            </button>
          </motion.div>
        ) : (
          <div className="rounded-2xl bg-inset border-[1.5px] border-amber-300/80 dark:border-reward/35 px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-reward-text">
              <Sparkles className="w-4 h-4 shrink-0 animate-pulse" />
              <span>
                Lintasan sedang berputar — menentukan 1 Power-Up terbaik untukmu...
              </span>
            </div>
            <span className="text-[11px] font-mono font-bold text-text-muted tabular-nums">
              Slot Inventory: {currentInventory.length}/3
            </span>
          </div>
        )}
      </div>
    </>
  );
}
