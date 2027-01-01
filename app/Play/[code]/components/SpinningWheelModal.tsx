'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Lock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import AppIcon from '@/app/components/AppIcon';
import { ALL_POWERUPS, PowerUpDefinition } from '@/app/Createquiz/types';
import {
  isQuizSoundMuted,
  playSpinningWheelSound,
  setQuizSoundMuted,
  stopSpinningWheelSound,
} from '@/app/lib/quiz-sounds';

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
    return <AppIcon name="fluent-emoji-flat:snowflake" className="w-6 h-6" />;
  }
  if (key.includes('time') || key.includes('waktu') || key.includes('extra')) {
    return <AppIcon name="fluent-color:clock-24" className="w-6 h-6" />;
  }
  if (key.includes('triple') || key.includes('combo')) {
    return <AppIcon name="fluent-emoji-flat:fire" className="w-6 h-6" />;
  }
  if (key.includes('double') || key.includes('point') || key.includes('poin')) {
    return <AppIcon name="fluent-emoji-flat:high-voltage" className="w-6 h-6" />;
  }
  if (key.includes('fifty') || key.includes('50') || key.includes('eliminat')) {
    return <AppIcon name="fluent-emoji-flat:scissors" className="w-6 h-6" />;
  }
  if (key.includes('shield') || key.includes('perisai')) {
    return <AppIcon name="fluent-color:shield-24" className="w-6 h-6" />;
  }
  if (key.includes('sniper') || key.includes('target')) {
    return <AppIcon name="fluent-emoji-flat:bullseye" className="w-6 h-6" />;
  }
  if (key.includes('clue') || key.includes('hint') || key.includes('tactical')) {
    return <AppIcon name="fluent-color:lightbulb-24" className="w-6 h-6" />;
  }
  if (key.includes('vision') || key.includes('eye') || key.includes('peek')) {
    return <AppIcon name="fluent-emoji-flat:eyes" className="w-6 h-6" />;
  }
  if (key.includes('crown') || key.includes('king') || key.includes('master')) {
    return <AppIcon name="fluent-emoji-flat:crown" className="w-6 h-6" />;
  }
  if (key.includes('compass') || key.includes('guide')) {
    return <AppIcon name="solar:compass-bold-duotone" className="w-6 h-6 text-teal-300" />;
  }
  return <AppIcon name="fluent-emoji-flat:sparkles" className="w-6 h-6" />;
}

export default function SpinningWheelModal({
  isOpen,
  availablePowerUps,
  currentInventory,
  triggerReason,
  onClaimPowerUp,
}: SpinningWheelModalProps) {
  if (!isOpen) return null;

  return (
    <SpinningWheelModalContent
      availablePowerUps={availablePowerUps}
      currentInventory={currentInventory}
      triggerReason={triggerReason}
      onClaimPowerUp={onClaimPowerUp}
    />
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
  const [isClosingSlide, setIsClosingSlide] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(() =>
    isQuizSoundMuted()
  );

  // Pastikan selalu menampilkan 12 kartu (4x3)
  const twelveCards = useMemo(() => {
    const base =
      ALL_POWERUPS.length > 0 ? ALL_POWERUPS : availablePowerUps;
    if (base.length === 0) return [];
    const list: PowerUpDefinition[] = [];
    for (let i = 0; i < 12; i++) {
      list.push(base[i % base.length]);
    }
    return list;
  }, [availablePowerUps]);

  const allowedIdSet = useMemo(
    () => new Set(availablePowerUps.map((p) => p.id)),
    [availablePowerUps]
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
      Math.max(35, Math.round((d / rawSum) * TARGET_SPIN_DURATION_MS))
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
    if (!wonPowerUp || isClosingSlide) return;
    stopSpinningWheelSound();
    setIsClosingSlide(true);
    setTimeout(() => {
      onClaimPowerUp(wonPowerUp);
    }, 300);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A1B2E]/95 backdrop-blur-xl flex flex-col justify-between p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div
        className={`w-full max-w-7xl mx-auto flex-1 flex flex-col justify-between gap-4 ${
          isClosingSlide ? 'animate-slideOutLeft' : 'animate-slideInRight'
        }`}
      >
        {/* HEADER ATAS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#34506D]/50 pb-3">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1B3B5A] border border-[#557392] text-[#E1E8F0] text-xs font-bold">
              <AppIcon name="fluent-emoji-flat:sparkles" className="w-4 h-4" />
              {triggerReason}
            </span>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#F2F6FB] tracking-tight">
              {isSelecting
                ? 'Sistem Sedang Mengacak 12 Kartu Buff...'
                : 'Buff Acak Terpilih!'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <p className="text-xs text-[#A1B2C4]">
              12 Kartu Buff tersedia • Sistem memilih 1 secara otomatis
            </p>
            <button
              type="button"
              onClick={handleToggleSound}
              title={soundMuted ? 'Aktifkan Suara' : 'Bisukan Suara'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B3B5A] hover:bg-[#34506D] border border-[#557392]/60 text-xs font-bold text-[#F2F6FB] cursor-pointer shrink-0 transition-colors"
            >
              {soundMuted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-300" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-[#C4D2E1]" />
              )}
              <span>{soundMuted ? 'Bisukan' : 'Suara'}</span>
            </button>
          </div>
        </div>

        {/* GRID 12 KARTU BUFF (4 KOLOM x 3 BARIS FULL SCREEN) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 my-auto">
          {twelveCards.map((pu, idx) => {
            const isAllowed = allowedIdSet.has(pu.id);
            const isHighlighted = highlightedIndex === idx;
            const isWinner = !isSelecting && wonPowerUp && isHighlighted;
            const isDimmedOther =
              !isSelecting && wonPowerUp && !isHighlighted;

            return (
              <div
                key={`${pu.id}-${idx}`}
                className={`relative rounded-2xl p-4 border-2 transition-all duration-150 flex flex-col justify-between gap-2.5 ${
                  !isAllowed
                    ? 'bg-[#E1E8F0]/75 border-[#C4D2E1] text-[#34506D] opacity-45'
                    : isWinner
                    ? 'bg-[#F2F6FB] border-[#112A46] ring-2 ring-[#557392]/40 text-[#0A1B2E] scale-[1.03] z-10 shadow-xl'
                    : isHighlighted
                    ? 'bg-[#E1E8F0] border-[#557392] text-[#0A1B2E] scale-[1.02]'
                    : isDimmedOther
                    ? 'bg-[#E1E8F0]/80 border-[#C4D2E1] text-[#34506D] opacity-55'
                    : 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E]'
                }`}
              >
                {/* Badge Terpilih / Terkunci */}
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                      isWinner
                        ? 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]'
                        : isHighlighted
                        ? 'bg-[#557392]/20 border-[#557392] text-[#112A46]'
                        : 'bg-[#E1E8F0] border-[#C4D2E1]'
                    }`}
                  >
                    {getBuffLogo(pu)}
                  </div>

                  {!isAllowed ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-300 text-[10px] font-bold text-rose-700">
                      <Lock className="w-3 h-3" /> Nonaktif
                    </span>
                  ) : isWinner ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#112A46] text-[#F2F6FB] text-[10px] font-black tracking-wide animate-pulse">
                      TERPILIH
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono font-bold text-[#557392]">
                      #{idx + 1}
                    </span>
                  )}
                </div>

                {/* Nama & Penjelasan Buff */}
                <div className="space-y-1">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0A1B2E] leading-tight">
                    {pu.name}
                  </h3>
                  <p className="text-xs text-[#34506D] leading-relaxed line-clamp-3">
                    {pu.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* FOOTER HASIL PILIHAN SISTEM & TOMBOL SIMPAN */}
        <div className="qr-card rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
          {wonPowerUp ? (
            <>
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-12 h-12 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] flex items-center justify-center shrink-0">
                  {getBuffLogo(wonPowerUp)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-black text-[#0A1B2E]">
                      {wonPowerUp.name}
                    </span>
                    {isInventoryFull && oldestItem && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-rose-50 border border-rose-300 text-[11px] font-bold text-rose-800">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        Slot penuh — menggantikan {oldestItem.name}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#34506D] mt-0.5">
                    {wonPowerUp.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirmClaim}
                className="w-full md:w-auto px-7 py-3.5 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shrink-0"
              >
                <Check className="w-4 h-4" />
                <span>Simpan ke Inventory & Lanjut Soal</span>
              </button>
            </>
          ) : (
            <div className="w-full py-2 text-center text-xs sm:text-sm font-bold text-[#112A46] animate-pulse">
              Mengacak pilihan dari 12 kartu Buff...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}