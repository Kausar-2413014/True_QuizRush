'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Coins,
  Crown,
  Expand,
  Gauge,
  Heart,
  Hourglass,
  ImageOff,
  Rocket,
  RotateCcw,
  Shield,
  ShieldCheck,
  SpellCheck2,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  isQuizSoundMuted,
  setQuizSoundMuted,
} from '@/app/lib/quiz-sounds';
import { resolveMediaUrl } from '@/app/lib/avatars';
import {
  CreatedQuizRecord,
  MiniGameDefinition,
  PowerUpDefinition,
  QuizQuestion,
} from '@/app/Createquiz/types';
import { ShopItem } from '@/app/Shop/catalog';
import RollingCounter from './RollingCounter';
import LatihanMiniGameArena from './LatihanMiniGameArena';
import ShopPowerUpBag from './ShopPowerUpBag';
import ThemeToggle from '@/app/components/ThemeToggle';
import AppIcon from '@/app/components/AppIcon';
import AnimatedModal from '@/app/components/AnimatedModal';
import PowerUpSvgIcon, {
  getPowerUpVisualTheme,
} from '@/app/components/PowerUpSvgIcon';
import { safeNonNegative } from '@/app/lib/safe-motion';

export interface AudiencePollData {
  options?: number[];
  topKeyword?: string;
}

export interface AnswerFeedbackState {
  isCorrect: boolean;
  isPartial?: boolean;
  matchedKeywords?: number;
  totalKeywords?: number;
  scoreRatio?: number;
  prevPoints: number;
  newPoints: number;
  pointsAdded: number;
  prevGrade: number;
  newGrade: number;
  gradeDelta: number;
  selectedOptionIndex?: number;
}

const OPTION_TACTILE_THEMES = [
  {
    letter: 'A',
    card: 'bg-surface border-blue-300 dark:border-blue-500/45 border-b-blue-400/90 dark:border-b-blue-950 hover:border-blue-500 hover:bg-blue-50/70 dark:hover:bg-blue-500/15',
    badge:
      'bg-blue-100 dark:bg-blue-500/20 border-blue-300 dark:border-blue-400/50 text-accent-text',
  },
  {
    letter: 'B',
    card: 'bg-surface border-violet-300 dark:border-violet-500/45 border-b-violet-400/90 dark:border-b-violet-950 hover:border-violet-500 hover:bg-violet-50/70 dark:hover:bg-violet-500/15',
    badge:
      'bg-violet-100 dark:bg-violet-500/20 border-violet-300 dark:border-violet-400/50 text-violet-text',
  },
  {
    letter: 'C',
    card: 'bg-surface border-amber-300 dark:border-amber-500/45 border-b-amber-400/90 dark:border-b-amber-950 hover:border-amber-500 hover:bg-amber-50/70 dark:hover:bg-amber-500/15',
    badge:
      'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-400/50 text-reward-text',
  },
  {
    letter: 'D',
    card: 'bg-surface border-emerald-300 dark:border-emerald-500/45 border-b-emerald-400/90 dark:border-b-emerald-950 hover:border-emerald-500 hover:bg-emerald-50/70 dark:hover:bg-emerald-500/15',
    badge:
      'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-300 dark:border-emerald-400/50 text-success-text',
  },
];

interface LatihanArenaViewProps {
  quiz: CreatedQuizRecord;
  currentQ: QuizQuestion;
  currentIdx: number;
  totalQuestionsCount: number;
  slideState: 'in' | 'out';
  secondsLeft: number;
  timePercentage: number;
  freezeSecondsLeft: number;
  slowMoQuestionsLeft: number;
  doubleCoinsSecLeft: number;
  nextQuestionDoublePoints: boolean;
  finalScoreBonus10: boolean;
  overdriveQuestionsLeft: number;
  speedRushQuestionsLeft: number;
  typoAutoFixActive: boolean;
  pointShieldCharges: number;
  antiPenaltyCharges: number;
  extraHearts: number;
  antiDisruptShieldActive: boolean;
  audiencePoll: AudiencePollData | null;
  correctStreak: number;
  shieldActive: boolean;
  secondChanceActive: boolean;
  earnedPoints: number;
  dynamicGrade: number;
  pointMultiplier: number;
  hintShown: Record<string, string>;
  answerFeedback: AnswerFeedbackState | null;
  activeMiniGameId: string | null;
  activeMiniGameMeta: MiniGameDefinition | null;
  currentHiddenOptions: number[];
  currentWrongAttempts: number[];
  essayValue: string;
  inventory: PowerUpDefinition[];
  shopInventory: Record<string, number>;
  usingShopItemId: string | null;
  inventoryToast: { msg: string; tone: 'info' | 'danger' } | null;
  onExit: () => void;
  onChangeEssay: (val: string) => void;
  onSubmitAnswer: (optIdx?: number, overrideEssayText?: string) => void;
  onContinueAfterFeedback: () => void;
  onPenaltyPoints: (penalty: number, reason: string) => void;
  onActivateInventorySlot: (slotIdx: number) => void;
  onUseShopItem: (item: ShopItem) => Promise<boolean> | void;
}

export default function LatihanArenaView({
  quiz,
  currentQ,
  currentIdx,
  totalQuestionsCount,
  slideState,
  secondsLeft,
  timePercentage,
  freezeSecondsLeft,
  slowMoQuestionsLeft,
  doubleCoinsSecLeft,
  nextQuestionDoublePoints,
  finalScoreBonus10,
  overdriveQuestionsLeft,
  speedRushQuestionsLeft,
  typoAutoFixActive,
  pointShieldCharges,
  antiPenaltyCharges,
  extraHearts,
  antiDisruptShieldActive,
  audiencePoll,
  correctStreak,
  shieldActive,
  secondChanceActive,
  earnedPoints,
  dynamicGrade,
  pointMultiplier,
  hintShown,
  answerFeedback,
  activeMiniGameId,
  activeMiniGameMeta,
  currentHiddenOptions,
  currentWrongAttempts,
  essayValue,
  inventory,
  shopInventory,
  usingShopItemId,
  inventoryToast,
  onExit,
  onChangeEssay,
  onSubmitAnswer,
  onContinueAfterFeedback,
  onPenaltyPoints,
  onActivateInventorySlot,
  onUseShopItem,
}: LatihanArenaViewProps) {
  const [soundMuted, setSoundMuted] = useState<boolean>(() =>
    isQuizSoundMuted(),
  );
  const [exitModalOpen, setExitModalOpen] = useState<boolean>(false);
  const [imageZoomOpen, setImageZoomOpen] = useState<boolean>(false);
  const [imageMeta, setImageMeta] = useState<{
    url: string;
    ratio: number | null;
    failed: boolean;
  } | null>(null);
  const questionImgRef = useRef<HTMLImageElement | null>(null);

  const resolvedQuestionImageUrl = resolveMediaUrl(currentQ.imageUrl);
  const activeImageMeta =
    resolvedQuestionImageUrl && imageMeta?.url === resolvedQuestionImageUrl
      ? imageMeta
      : null;
  const isImageFailed = Boolean(activeImageMeta?.failed);
  const imageAspectRatio = activeImageMeta?.ratio ?? null;
  // ratio <= 1.25 (kotak / vertikal) => 2 kolom menyamping di layar md+, ratio > 1.25 (landscape) => gambar di atas
  const isSideBySideImage =
    Boolean(resolvedQuestionImageUrl) &&
    !isImageFailed &&
    imageAspectRatio !== null &&
    imageAspectRatio <= 1.25;

  useEffect(() => {
    setImageZoomOpen(false);
    if (!resolvedQuestionImageUrl) return;
    const imgEl = questionImgRef.current;
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
      setImageMeta({
        url: resolvedQuestionImageUrl,
        ratio: imgEl.naturalWidth / imgEl.naturalHeight,
        failed: false,
      });
    }
  }, [resolvedQuestionImageUrl]);

  const handleQuestionImageLoad = (
    e: React.SyntheticEvent<HTMLImageElement>,
  ) => {
    if (!resolvedQuestionImageUrl) return;
    const { naturalWidth, naturalHeight } = e.currentTarget;
    if (naturalWidth > 0 && naturalHeight > 0) {
      setImageMeta({
        url: resolvedQuestionImageUrl,
        ratio: naturalWidth / naturalHeight,
        failed: false,
      });
    }
  };

  const handleQuestionImageError = () => {
    if (!resolvedQuestionImageUrl) return;
    setImageMeta({
      url: resolvedQuestionImageUrl,
      ratio: null,
      failed: true,
    });
  };

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setQuizSoundMuted(nextMuted);
  };

  const safeSecondsLeft = Math.floor(safeNonNegative(secondsLeft, 0));
  const safeTimePercentage = Math.min(100, safeNonNegative(timePercentage, 0));
  const safeDoubleCoinsSecLeft = Math.floor(
    safeNonNegative(doubleCoinsSecLeft, 0),
  );

  const feedbackContainerClass = answerFeedback
    ? answerFeedback.isPartial
      ? 'bg-amber-50 dark:bg-amber-950/80 border-amber-400 border-b-amber-500/90 dark:border-b-amber-950 text-text-primary'
      : answerFeedback.isCorrect
        ? 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-500 border-b-emerald-600/90 dark:border-b-emerald-950 text-text-primary'
        : 'bg-rose-50 dark:bg-rose-950/80 border-rose-500 border-b-rose-600/90 dark:border-b-rose-950 text-text-primary animate-shake'
    : '';

  return (
    <>
      <div className="relative z-10 flex-1 flex flex-col w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-40">
        {/* TOP HUD BAR & DYNAMIC TIME PROGRESS BAR */}
        <header className="w-full rounded-2xl bg-surface/95 backdrop-blur-md border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none px-3.5 sm:px-4 py-3 space-y-2.5 shrink-0 transition-colors duration-200">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Kiri: Kontrol Keluar, Suara, ThemeToggle, Streak & Active Buffs */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setExitModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset hover:bg-danger-soft border-[1.5px] border-slate-300 dark:border-border-subtle hover:border-danger/45 text-xs font-bold text-text-secondary hover:text-danger-text transition-colors cursor-pointer"
              >
                <AppIcon name="solar:logout-2-bold-duotone" size={16} />
                <span>Keluar</span>
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                title={soundMuted ? 'Aktifkan Efek Suara' : 'Bisukan Efek Suara'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-inset hover:bg-elevated border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary transition-colors cursor-pointer"
              >
                {soundMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-danger-text" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-accent-text" />
                )}
                <span className="hidden sm:inline">
                  {soundMuted ? 'Mute' : 'Suara'}
                </span>
              </button>

              <ThemeToggle className="scale-90 origin-left" />

              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-50 dark:bg-coral-soft border border-orange-300 dark:border-coral/40 text-coral-text text-xs font-bold tabular-nums">
                <AppIcon
                  name="solar:fire-bold-duotone"
                  size={15}
                  className="text-orange-500"
                />
                <span>Streak: {correctStreak}</span>
              </span>

              {shieldActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-accent-soft border border-blue-300 dark:border-accent/45 text-accent-text text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" /> Perisai
                </span>
              )}

              {secondChanceActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-400 text-reward-text text-xs font-bold animate-pulse">
                  <RotateCcw className="w-3.5 h-3.5" /> Second Chance Siap
                </span>
              )}

              {extraHearts > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 dark:bg-danger-soft border border-rose-300 dark:border-danger/45 text-danger-text text-xs font-bold tabular-nums">
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  Nyawa x{extraHearts}
                </span>
              )}

              {slowMoQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-300 dark:border-indigo-400/50 text-indigo-700 dark:text-indigo-200 text-xs font-bold tabular-nums">
                  <Hourglass className="w-3.5 h-3.5" /> Slow-Mo (
                  {slowMoQuestionsLeft})
                </span>
              )}

              {safeDoubleCoinsSecLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/45 text-reward-text text-xs font-bold tabular-nums">
                  <Coins className="w-3.5 h-3.5" /> 2x Koin (
                  {Math.floor(safeDoubleCoinsSecLeft / 60)}:
                  {String(safeDoubleCoinsSecLeft % 60).padStart(2, '0')})
                </span>
              )}

              {nextQuestionDoublePoints && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-50 dark:bg-accent-soft border border-accent/50 text-accent-text text-xs font-bold">
                  <Zap className="w-3.5 h-3.5" /> 2x Poin (1 Soal)
                </span>
              )}

              {overdriveQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-soft border border-violet-300 dark:border-violet/45 text-violet-text text-xs font-bold tabular-nums">
                  <Rocket className="w-3.5 h-3.5" /> Overdrive (
                  {overdriveQuestionsLeft})
                </span>
              )}

              {speedRushQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-500/20 border border-sky-300 dark:border-sky-400/50 text-sky-700 dark:text-sky-200 text-xs font-bold tabular-nums">
                  <Gauge className="w-3.5 h-3.5" /> Speed Rush (
                  {speedRushQuestionsLeft})
                </span>
              )}

              {finalScoreBonus10 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-success-soft border border-emerald-300 dark:border-success/45 text-success-text text-xs font-bold">
                  <TrendingUp className="w-3.5 h-3.5" /> +10% Skor Akhir
                </span>
              )}

              {typoAutoFixActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-soft border border-violet-300 dark:border-violet/45 text-violet-text text-xs font-bold">
                  <SpellCheck2 className="w-3.5 h-3.5" /> Auto-Fix Typo
                </span>
              )}

              {pointShieldCharges > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-50 dark:bg-violet-soft border border-violet-300 dark:border-violet/45 text-violet-text text-xs font-bold tabular-nums">
                  <Shield className="w-3.5 h-3.5" /> Perisai Poin x
                  {pointShieldCharges}
                </span>
              )}

              {antiPenaltyCharges > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-success-soft border border-emerald-300 dark:border-success/45 text-success-text text-xs font-bold tabular-nums">
                  <ShieldCheck className="w-3.5 h-3.5" /> Anti-Penalti x
                  {antiPenaltyCharges}
                </span>
              )}

              {antiDisruptShieldActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/45 text-reward-text text-xs font-bold">
                  <Crown className="w-3.5 h-3.5" /> Kebal Penalti Sesi
                </span>
              )}
            </div>

            {/* Kanan: Poin, Nilai, Timer */}
            <div className="flex flex-wrap items-center gap-2 tabular-nums">
              <div className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 text-reward-text text-xs font-bold flex items-center gap-1.5">
                <AppIcon name="fluent-color:trophy-24" size={16} />
                <span>
                  Poin: <RollingCounter to={earnedPoints} />
                </span>
                {pointMultiplier > 1 && (
                  <span className="px-1.5 py-0.5 rounded-md bg-reward text-[#0F131F] text-[10px] font-extrabold">
                    {pointMultiplier}x
                  </span>
                )}
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-success-soft border border-emerald-300 dark:border-success/40 text-success-text text-xs font-bold flex items-center gap-1.5">
                <AppIcon name="fluent-color:ribbon-star-24" size={16} />
                <span>
                  Nilai: <RollingCounter to={dynamicGrade} />
                </span>
              </div>

              <div
                className={`px-3 py-1.5 rounded-xl border-[1.5px] text-xs font-mono font-bold flex items-center gap-1.5 ${
                  freezeSecondsLeft > 0
                    ? 'bg-sky-50 dark:bg-sky-500/20 border-sky-400 text-sky-700 dark:text-sky-300'
                    : safeTimePercentage <= 25
                      ? 'bg-danger-soft border-danger/50 text-danger-text animate-pulse'
                      : 'bg-inset border-slate-300 dark:border-border-subtle text-text-primary'
                }`}
              >
                <AppIcon
                  name="solar:clock-circle-bold-duotone"
                  size={16}
                  className={
                    freezeSecondsLeft > 0
                      ? 'text-sky-500'
                      : safeTimePercentage <= 25
                        ? 'text-danger-text'
                        : 'text-accent-text'
                  }
                />
                <span>
                  {Math.floor(safeSecondsLeft / 60)}:
                  {String(safeSecondsLeft % 60).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          {/* Progress Bar Waktu */}
          <div className="w-full h-2.5 rounded-full bg-inset border border-slate-300 dark:border-border-subtle overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-linear ${
                freezeSecondsLeft > 0
                  ? 'bg-sky-500'
                  : slowMoQuestionsLeft > 0
                    ? 'bg-violet'
                    : safeTimePercentage > 50
                      ? 'bg-accent'
                      : safeTimePercentage > 25
                        ? 'bg-reward'
                        : 'bg-danger animate-pulse'
              }`}
              style={{ width: `${safeTimePercentage}%` }}
            />
          </div>
        </header>

        {/* KONTAINER SOAL & JAWABAN */}
        <div
          key={`${currentIdx}-${currentQ.id}`}
          className={`flex-1 flex flex-col ${
            activeMiniGameId ? 'gap-3.5 md:gap-4 pt-5' : 'justify-between gap-4 md:gap-5 pt-6'
          } ${
            slideState === 'out'
              ? 'animate-slideOutLeft'
              : 'animate-slideInRight'
          }`}
        >
          {/* KARTU PERTANYAAN (Tata Letak Adaptif Gambar: Landscape di Atas vs Kotak/Vertikal di Kiri) */}
          <div
            className={`relative w-full rounded-2xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-border-tactile shadow-sm dark:shadow-none flex flex-col items-center justify-center transition-colors duration-200 ${
              activeMiniGameId
                ? 'shrink-0 min-h-24 sm:min-h-28 px-5 sm:px-8 pt-6 pb-5'
                : 'flex-[0.38] min-h-36 md:min-h-44 px-6 sm:px-10 py-7'
            }`}
          >
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              <span className="px-4 py-1 rounded-xl bg-accent border-b-[3px] border-accent-lip text-white font-mono text-xs sm:text-sm font-bold tracking-wider tabular-nums shadow-xs">
                {currentIdx + 1} / {totalQuestionsCount}
              </span>

              {activeMiniGameMeta && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-violet border-b-[3px] border-violet-lip text-white text-xs font-bold shadow-xs">
                  <AppIcon name="solar:gamepad-bold-duotone" size={14} />
                  <span>{activeMiniGameMeta.name}</span>
                </span>
              )}
            </div>

            {resolvedQuestionImageUrl ? (
              <div
                className={
                  isSideBySideImage
                    ? 'w-full max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6'
                    : 'w-full max-w-5xl mx-auto flex flex-col items-center justify-center gap-3.5 text-center'
                }
              >
                {/* Frame Gambar Soal Adaptif */}
                {isImageFailed ? (
                  <div className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 dark:bg-danger-soft border border-rose-300 dark:border-danger/40 text-xs font-bold text-danger-text shrink-0">
                    <ImageOff className="w-4 h-4 shrink-0" />
                    <span>Gambar soal gagal dimuat</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setImageZoomOpen(true)}
                    title="Klik untuk memperbesar gambar soal"
                    className={`group relative rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle hover:border-accent/70 p-1.5 shadow-xs transition-colors cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 shrink-0 ${
                      isSideBySideImage ? 'max-w-[260px]' : 'max-w-full'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      ref={questionImgRef}
                      src={resolvedQuestionImageUrl}
                      alt={`Gambar Soal ${currentIdx + 1}`}
                      onLoad={handleQuestionImageLoad}
                      onError={handleQuestionImageError}
                      className={`block mx-auto rounded-xl object-contain ${
                        isSideBySideImage
                          ? 'max-w-[244px] max-h-[240px] w-auto h-auto'
                          : activeMiniGameId
                            ? 'max-h-[200px] sm:max-h-[240px] w-auto max-w-full'
                            : 'max-h-[240px] sm:max-h-[280px] w-auto max-w-full'
                      }`}
                    />
                    <span className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-slate-900/80 dark:bg-slate-950/85 border border-white/20 text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                      <Expand className="w-3 h-3" />
                      <span>Perbesar</span>
                    </span>
                  </button>
                )}

                {/* Teks Pertanyaan */}
                <div
                  className={
                    isSideBySideImage
                      ? 'flex-1 min-w-0 text-center md:text-left'
                      : 'w-full text-center'
                  }
                >
                  <h2
                    className={`font-heading font-bold text-text-primary leading-snug ${
                      isSideBySideImage
                        ? activeMiniGameId
                          ? 'text-lg sm:text-xl md:text-2xl lg:text-[26px]'
                          : 'text-xl sm:text-2xl md:text-3xl lg:text-[32px]'
                        : activeMiniGameId
                          ? 'text-lg sm:text-xl md:text-2xl'
                          : 'text-xl sm:text-2xl md:text-3xl'
                    }`}
                  >
                    {currentQ.prompt}
                  </h2>
                </div>
              </div>
            ) : (
              <h2
                className={`font-heading text-center ${
                  activeMiniGameId
                    ? 'text-xl sm:text-2xl md:text-[28px]'
                    : 'text-2xl sm:text-3xl md:text-4xl'
                } font-bold text-text-primary leading-snug max-w-5xl mx-auto`}
              >
                {currentQ.prompt}
              </h2>
            )}

            {hintShown[currentQ.id] && (
              <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 text-xs sm:text-sm text-reward-text font-bold">
                <AppIcon
                  name="fluent-color:lightbulb-filament-24"
                  size={18}
                />
                <span>{hintShown[currentQ.id]}</span>
              </div>
            )}

            {audiencePoll && (
              <div className="mt-4 w-full max-w-xl rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle px-4 py-3 text-left space-y-2 animate-popIn">
                <div className="flex items-center justify-between text-[11px] font-bold text-accent-text">
                  <span className="inline-flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5" />
                    Teropong Mayoritas (Audience Poll)
                  </span>
                  <span className="text-[10px] text-text-secondary">
                    Statistik Pemain
                  </span>
                </div>

                {audiencePoll.options ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {audiencePoll.options.map((pct, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-surface border border-slate-300 dark:border-border-subtle p-2 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] font-bold">
                          <span className="text-text-primary">
                            Opsi {['A', 'B', 'C', 'D'][i]}
                          </span>
                          <span className="text-reward-text tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-inset overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-bold text-text-primary">
                    Mayoritas pemain memasukkan kata kunci:{' '}
                    <span className="text-accent-text">
                      &ldquo;{audiencePoll.topKeyword}&rdquo;
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* BANNER FEEDBACK JAWABAN */}
          {answerFeedback && (
            <div
              className={`w-full rounded-2xl p-4 sm:p-5 border-2 border-b-4 flex flex-col lg:flex-row items-center justify-between gap-4 animate-popIn ${feedbackContainerClass}`}
            >
              <div className="flex items-center gap-3.5 text-left">
                {answerFeedback.isPartial ? (
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center text-base font-bold text-reward-text shrink-0 tabular-nums">
                    {answerFeedback.matchedKeywords}/
                    {answerFeedback.totalKeywords}
                  </div>
                ) : answerFeedback.isCorrect ? (
                  <CheckCircle2 className="w-10 h-10 text-success-text shrink-0" />
                ) : (
                  <XCircle className="w-10 h-10 text-danger-text shrink-0" />
                )}

                <div>
                  <p
                    className={`font-heading text-lg sm:text-xl font-bold tracking-tight ${
                      answerFeedback.isPartial
                        ? 'text-reward-text'
                        : answerFeedback.isCorrect
                          ? 'text-success-text'
                          : 'text-danger-text'
                    }`}
                  >
                    {answerFeedback.isPartial
                      ? `Sebagian Benar (${answerFeedback.matchedKeywords}/${answerFeedback.totalKeywords})`
                      : answerFeedback.isCorrect
                        ? 'JAWABAN BENAR!'
                        : 'JAWABAN SALAH!'}
                  </p>
                  <p className="text-xs sm:text-sm text-text-secondary font-medium">
                    {answerFeedback.isPartial
                      ? `Terjawab ${answerFeedback.matchedKeywords} dari ${answerFeedback.totalKeywords} kata kunci acuan (${currentQ.referenceKeywords.join(', ')}).`
                      : answerFeedback.isCorrect
                        ? 'Luar biasa! Skor dan nilaimu meningkat.'
                        : currentQ.type === 'PG'
                          ? `Jawaban benar: ${
                              ['A', 'B', 'C', 'D'][currentQ.correctOptionIndex]
                            }. ${currentQ.options[currentQ.correctOptionIndex]}`
                          : `Kata kunci acuan: ${currentQ.referenceKeywords.join(', ')}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 tabular-nums">
                <div className="px-4 py-2.5 rounded-xl bg-surface border-[1.5px] border-amber-300 dark:border-reward/50 flex items-center gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-reward-text block">
                      Total Point
                    </span>
                    <div className="font-heading text-2xl sm:text-3xl font-bold text-text-primary leading-none">
                      <RollingCounter
                        from={answerFeedback.prevPoints}
                        to={answerFeedback.newPoints}
                        duration={750}
                      />
                    </div>
                  </div>

                  <span
                    className={`px-2 py-1 rounded-lg text-xs font-bold ${
                      answerFeedback.pointsAdded > 0
                        ? 'bg-reward text-[#0F131F]'
                        : 'bg-inset text-text-muted'
                    }`}
                  >
                    +{answerFeedback.pointsAdded}
                  </span>
                </div>

                <div className="px-4 py-2.5 rounded-xl bg-surface border-[1.5px] border-emerald-300 dark:border-success/50 flex items-center gap-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-success-text block">
                      Nilai Akhir
                    </span>
                    <div className="font-heading text-2xl sm:text-3xl font-bold text-text-primary leading-none">
                      <RollingCounter
                        from={answerFeedback.prevGrade}
                        to={answerFeedback.newGrade}
                        duration={750}
                      />
                    </div>
                  </div>

                  <span
                    className={`px-2 py-1 rounded-lg text-xs font-bold ${
                      answerFeedback.gradeDelta > 0
                        ? 'bg-success text-[#0F131F]'
                        : 'bg-inset text-text-muted'
                    }`}
                  >
                    +{answerFeedback.gradeDelta}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueAfterFeedback}
                className="px-6 py-3.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-sm font-bold inline-flex items-center gap-2 transition-all cursor-pointer shrink-0"
              >
                <span>
                  {currentIdx + 1 < totalQuestionsCount
                    ? 'Soal Berikutnya'
                    : 'Lihat Hasil'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* AREA INTERAKSI: MINI-GAME / OPSI PG TACTILE / ESAI */}
          {activeMiniGameId ? (
            <LatihanMiniGameArena
              miniGameId={activeMiniGameId}
              question={currentQ}
              hiddenOptions={currentHiddenOptions}
              wrongAttemptOptions={currentWrongAttempts}
              disabled={Boolean(answerFeedback)}
              selectedOptionIndex={answerFeedback?.selectedOptionIndex}
              essayValue={essayValue}
              onChangeEssay={onChangeEssay}
              onSelectPgOption={(optIdx) => onSubmitAnswer(optIdx)}
              onSubmitEssay={(finalText) =>
                onSubmitAnswer(undefined, finalText)
              }
              onPenaltyPoints={onPenaltyPoints}
            />
          ) : currentQ.type === 'PG' ? (
            <div className="flex-[0.58] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 w-full">
              {currentQ.options.map((opt, optIdx) => {
                const isHidden = currentHiddenOptions.includes(optIdx);
                const isSecondChanceWrong =
                  currentWrongAttempts.includes(optIdx);

                if (isHidden) {
                  return (
                    <div
                      key={optIdx}
                      className="h-full min-h-32 md:min-h-52 rounded-2xl border-2 border-dashed border-slate-300 dark:border-border-subtle bg-inset/60 flex items-center justify-center text-xs text-text-muted font-bold"
                    >
                      Opsi Dihilangkan (50:50)
                    </div>
                  );
                }

                const theme = OPTION_TACTILE_THEMES[optIdx % 4];
                let cardClass = theme.card;
                let badgeClass = theme.badge;
                let stateMod = '';

                if (isSecondChanceWrong && !answerFeedback) {
                  cardClass =
                    'bg-rose-50 dark:bg-rose-950/75 border-rose-500 border-b-rose-700 opacity-75';
                  badgeClass =
                    'bg-rose-500 border-rose-600 text-white';
                } else if (answerFeedback) {
                  if (optIdx === currentQ.correctOptionIndex) {
                    cardClass =
                      'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-500 border-b-emerald-700 shadow-sm';
                    badgeClass =
                      'bg-emerald-500 border-emerald-600 text-[#0F131F]';
                  } else if (optIdx === answerFeedback.selectedOptionIndex) {
                    cardClass =
                      'bg-rose-50 dark:bg-rose-950/80 border-rose-500 border-b-rose-700 animate-shake';
                    badgeClass = 'bg-rose-500 border-rose-600 text-white';
                  } else {
                    stateMod = 'opacity-40';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={Boolean(answerFeedback) || isSecondChanceWrong}
                    onClick={() => onSubmitAnswer(optIdx)}
                    className={`relative h-full min-h-32 md:min-h-52 p-5 sm:p-6 rounded-2xl border-2 border-b-4 flex flex-col items-center justify-center text-center transition-all duration-150 ease-out cursor-pointer disabled:cursor-default active:translate-y-[2px] hover:-translate-y-0.5 ${cardClass} ${stateMod}`}
                  >
                    <span
                      className={`absolute top-3.5 left-3.5 w-8 h-8 rounded-xl border font-mono text-xs font-bold flex items-center justify-center ${badgeClass}`}
                    >
                      {theme.letter}
                    </span>

                    <span className="font-heading text-lg sm:text-xl md:text-2xl font-bold text-text-primary leading-snug px-2 pt-3">
                      {opt}
                    </span>

                    {isSecondChanceWrong && !answerFeedback && (
                      <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-danger-soft border border-danger/45 text-xs font-bold text-danger-text">
                        <RotateCcw className="w-3.5 h-3.5" /> SALAH (Pilih Lagi)
                      </span>
                    )}

                    {answerFeedback &&
                      optIdx === currentQ.correctOptionIndex && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500 text-[#0F131F] text-xs font-bold shadow-xs">
                          <CheckCircle2 className="w-4 h-4" /> BENAR
                        </span>
                      )}

                    {answerFeedback &&
                      optIdx === answerFeedback.selectedOptionIndex &&
                      optIdx !== currentQ.correctOptionIndex && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500 text-white text-xs font-bold shadow-xs">
                          <XCircle className="w-4 h-4" /> SALAH
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex-[0.58] w-full flex flex-col justify-center gap-3">
              <textarea
                rows={5}
                disabled={Boolean(answerFeedback)}
                value={essayValue}
                onChange={(e) => onChangeEssay(e.target.value)}
                placeholder="Ketik jawaban esai kamu di sini..."
                className={`w-full flex-1 p-5 sm:p-6 rounded-2xl border-2 text-base sm:text-lg text-text-primary placeholder:text-text-muted focus:outline-none focus-visible:outline-none transition-colors ${
                  answerFeedback
                    ? answerFeedback.isPartial
                      ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400'
                      : answerFeedback.isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500'
                        : 'bg-rose-50 dark:bg-rose-950/60 border-rose-500'
                    : 'bg-surface border-slate-300 dark:border-border-subtle focus:border-accent focus:ring-2 focus:ring-accent/20'
                }`}
              />
              {!answerFeedback && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!essayValue.trim()}
                    onClick={() => onSubmitAnswer()}
                    className="px-7 py-3.5 rounded-xl bg-accent hover:bg-accent-hover border-b-4 border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-sm font-bold disabled:opacity-45 cursor-pointer transition-all"
                  >
                    Periksa Jawaban Esai
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* DOCK POJOK KANAN BAWAH: TAS SHOP + 3-SLOT POWER-UP INVENTORY */}
      <div className="fixed bottom-3.5 right-3.5 z-40 flex flex-col items-end gap-2">
        {inventoryToast && (
          <div
            className={`px-3.5 py-2.5 rounded-xl border-[1.5px] text-xs font-bold animate-popIn max-w-[92vw] sm:max-w-md shadow-lg ${
              inventoryToast.tone === 'danger'
                ? 'bg-rose-50 dark:bg-rose-950/95 border-danger text-danger-text'
                : 'bg-surface border-accent text-text-primary'
            }`}
          >
            {inventoryToast.msg}
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Tas Power-Up Shop */}
          <ShopPowerUpBag
            shopInventory={shopInventory}
            usingShopItemId={usingShopItemId}
            disabled={Boolean(answerFeedback)}
            onUseShopItem={onUseShopItem}
          />

          {/* 3-Slot Inventory Spinning Power-Up */}
          {quiz.latihanSettings?.powerUpsEnabled && (
            <div className="rounded-2xl bg-surface/95 backdrop-blur-md border-[1.5px] border-slate-300 dark:border-border-subtle border-b-4 border-b-slate-300/90 dark:border-b-slate-950 px-2.5 py-2 shadow-md dark:shadow-none">
              <div className="flex items-center justify-between px-1 mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-accent-text flex items-center gap-1 tabular-nums">
                  <AppIcon name="solar:stars-bold-duotone" size={13} />
                  <span>Inventory ({inventory.length}/3)</span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((slotIndex) => {
                  const item = inventory[slotIndex];
                  if (!item) {
                    return (
                      <div
                        key={`empty-${slotIndex}`}
                        className="w-[84px] h-[66px] rounded-xl border border-dashed border-slate-300 dark:border-border-subtle bg-inset flex items-center justify-center text-[10px] text-text-muted font-semibold"
                      >
                        Slot {slotIndex + 1}
                      </div>
                    );
                  }

                  const theme = getPowerUpVisualTheme(item.id, item.name);
                  return (
                    <button
                      key={`${item.id}-${slotIndex}`}
                      type="button"
                      disabled={Boolean(answerFeedback)}
                      onClick={() => onActivateInventorySlot(slotIndex)}
                      title={`${item.name}: ${item.description} (Klik untuk pakai)`}
                      className={`w-[84px] h-[66px] p-1.5 rounded-xl border-[1.5px] border-b-[3px] active:translate-y-[1px] flex flex-col items-center justify-center gap-0.5 text-center transition-all disabled:opacity-50 cursor-pointer ${theme.slotClass}`}
                    >
                      <PowerUpSvgIcon
                        id={item.id}
                        name={item.name}
                        size={28}
                      />
                      <span className="text-[9.5px] font-bold text-text-primary leading-tight line-clamp-1 max-w-full px-0.5">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL ZOOM PRATINJAU GAMBAR SOAL (AnimatedModal) */}
      <AnimatedModal
        isOpen={imageZoomOpen && Boolean(resolvedQuestionImageUrl)}
        onClose={() => setImageZoomOpen(false)}
        size="4xl"
        accent="blue"
        panelClassName="max-h-[90vh] flex flex-col"
        ariaLabelledBy="question-image-zoom-title"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-border-subtle bg-inset flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="px-2.5 py-0.5 rounded-lg bg-accent-soft border border-accent/35 text-accent-text font-mono text-xs font-bold tabular-nums shrink-0">
              Soal #{currentIdx + 1}
            </span>
            <h3
              id="question-image-zoom-title"
              className="font-heading text-sm sm:text-base font-bold text-text-primary truncate"
            >
              Pratinjau Gambar Soal
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setImageZoomOpen(false)}
            aria-label="Tutup pratinjau gambar soal"
            className="p-2 rounded-xl bg-surface hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 bg-inset/60 flex items-center justify-center overflow-auto flex-1">
          {resolvedQuestionImageUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={resolvedQuestionImageUrl}
              alt={`Gambar Soal ${currentIdx + 1}`}
              className="max-w-full max-h-[72vh] rounded-xl object-contain border border-slate-300 dark:border-border-subtle bg-surface p-1.5"
            />
          )}
        </div>
      </AnimatedModal>

      {/* MODAL KONFIRMASI KELUAR (AnimatedModal) */}
      <AnimatedModal
        isOpen={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        size="sm"
        accent="rose"
        ariaLabelledBy="exit-latihan-modal-title"
      >
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-danger-soft border border-danger/35 text-danger-text flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="exit-latihan-modal-title"
                  className="font-heading text-base font-bold text-text-primary"
                >
                  Keluar dari Quiz Latihan?
                </h3>
                <p className="text-xs text-text-secondary mt-0.5">
                  Progres sesi yang belum selesai tidak akan disimpan.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setExitModalOpen(false)}
              aria-label="Tutup dialog keluar"
              className="p-1.5 rounded-lg bg-inset hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-border-subtle">
            <button
              type="button"
              onClick={() => setExitModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary cursor-pointer transition-colors"
            >
              Lanjut Main
            </button>
            <button
              type="button"
              onClick={() => {
                setExitModalOpen(false);
                onExit();
              }}
              className="px-4 py-2 rounded-xl bg-danger hover:bg-rose-600 border-b-[3px] border-danger-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold cursor-pointer transition-all"
            >
              Ya, Keluar
            </button>
          </div>
        </div>
      </AnimatedModal>
    </>
  );
}
