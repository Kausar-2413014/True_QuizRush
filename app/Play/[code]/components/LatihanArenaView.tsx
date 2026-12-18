'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Gauge,
  Heart,
  Hourglass,
  Rocket,
  RotateCcw,
  Shield,
  ShieldCheck,
  SpellCheck2,
  TrendingUp,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  isQuizSoundMuted,
  setQuizSoundMuted,
} from '@/app/lib/quiz-sounds';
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
import QuestionImageViewer from '@/app/components/QuestionImageViewer';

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

const OPTION_2D_THEMES = [
  {
    letter: 'A',
    card: 'bg-[#1a1642] border-cyan-400/55 hover:border-cyan-300 hover:bg-[#1f1c52]',
    badge: 'bg-cyan-500/20 border-cyan-400 text-cyan-200',
  },
  {
    letter: 'B',
    card: 'bg-[#1a1642] border-purple-400/55 hover:border-purple-300 hover:bg-[#1f1c52]',
    badge: 'bg-purple-500/20 border-purple-400 text-purple-200',
  },
  {
    letter: 'C',
    card: 'bg-[#1a1642] border-amber-400/55 hover:border-amber-300 hover:bg-[#1f1c52]',
    badge: 'bg-amber-500/20 border-amber-400 text-amber-200',
  },
  {
    letter: 'D',
    card: 'bg-[#1a1642] border-emerald-400/55 hover:border-emerald-300 hover:bg-[#1f1c52]',
    badge: 'bg-emerald-500/20 border-emerald-400 text-emerald-200',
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
    isQuizSoundMuted()
  );

  const handleToggleSound = () => {
    const nextMuted = !soundMuted;
    setSoundMuted(nextMuted);
    setQuizSoundMuted(nextMuted);
  };

  const feedbackContainerClass = answerFeedback
    ? answerFeedback.isPartial
      ? 'bg-amber-950/92 border-amber-400 text-amber-100 shadow-[0_0_25px_rgba(251,191,36,0.22)]'
      : answerFeedback.isCorrect
      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-100'
      : 'bg-rose-950/90 border-rose-400 text-rose-100 animate-shake'
    : '';

  return (
    <>
      <div className="relative z-10 flex-1 flex flex-col w-full px-3 sm:px-6 md:px-8 pt-3 pb-24">
        {/* TOP HUD & TIME PROGRESS BAR */}
        <div className="w-full space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExit}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-gray-200 cursor-pointer"
              >
                Keluar
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                title={soundMuted ? 'Aktifkan Efek Suara' : 'Bisukan Efek Suara'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-bold text-cyan-200 cursor-pointer"
              >
                {soundMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-cyan-300" />
                )}
                <span className="hidden sm:inline">
                  {soundMuted ? 'Mute' : 'Suara'}
                </span>
              </button>

              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-500/15 border border-orange-400/40 text-orange-300 text-xs font-black">
                <Flame className="w-3.5 h-3.5" />
                Streak: {correctStreak}
              </span>

              {shieldActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 text-cyan-200 text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" /> Perisai
                </span>
              )}

              {secondChanceActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400 text-amber-200 text-xs font-black animate-pulse">
                  <RotateCcw className="w-3.5 h-3.5" /> Second Chance Siap
                </span>
              )}

              {extraHearts > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/60 text-rose-200 text-xs font-black">
                  <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-300" />
                  Nyawa x{extraHearts}
                </span>
              )}

              {slowMoQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-500/25 border border-indigo-400/60 text-indigo-200 text-xs font-bold">
                  <Hourglass className="w-3.5 h-3.5" /> Slow-Mo ({slowMoQuestionsLeft})
                </span>
              )}

              {doubleCoinsSecLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-200 text-xs font-bold tabular-nums">
                  <Coins className="w-3.5 h-3.5" /> 2x Koin ({Math.floor(doubleCoinsSecLeft / 60)}:{String(doubleCoinsSecLeft % 60).padStart(2, '0')})
                </span>
              )}

              {nextQuestionDoublePoints && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-300 text-cyan-200 text-xs font-black">
                  <Zap className="w-3.5 h-3.5" /> 2x Poin (1 Soal)
                </span>
              )}

              {overdriveQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-fuchsia-500/25 border border-fuchsia-400 text-fuchsia-200 text-xs font-black">
                  <Rocket className="w-3.5 h-3.5" /> Overdrive ({overdriveQuestionsLeft})
                </span>
              )}

              {speedRushQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/60 text-sky-200 text-xs font-bold">
                  <Gauge className="w-3.5 h-3.5" /> Speed Rush ({speedRushQuestionsLeft})
                </span>
              )}

              {finalScoreBonus10 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-xs font-bold">
                  <TrendingUp className="w-3.5 h-3.5" /> +10% Skor Akhir
                </span>
              )}

              {typoAutoFixActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-purple-500/20 border border-purple-400/60 text-purple-200 text-xs font-bold">
                  <SpellCheck2 className="w-3.5 h-3.5" /> Auto-Fix Typo
                </span>
              )}

              {pointShieldCharges > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-500/20 border border-violet-400/60 text-violet-200 text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" /> Perisai Poin x{pointShieldCharges}
                </span>
              )}

              {antiPenaltyCharges > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-teal-500/20 border border-teal-400/60 text-teal-200 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Anti-Penalti x{antiPenaltyCharges}
                </span>
              )}

              {antiDisruptShieldActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-300/60 text-amber-200 text-xs font-bold">
                  <Crown className="w-3.5 h-3.5" /> Kebal Penalti Sesi
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/45 text-amber-300 text-xs font-black flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                <span>
                  Poin: <RollingCounter to={earnedPoints} />
                </span>
                {pointMultiplier > 1 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-black text-[10px] font-black">
                    {pointMultiplier}x
                  </span>
                )}
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/45 text-emerald-300 text-xs font-black flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>
                  Nilai: <RollingCounter to={dynamicGrade} />
                </span>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#0b0920] border border-indigo-400/40 text-white text-xs font-black flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-[#09071c] border border-white/15 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-linear ${
                freezeSecondsLeft > 0
                  ? 'bg-sky-400'
                  : slowMoQuestionsLeft > 0
                  ? 'bg-purple-400'
                  : timePercentage > 50
                  ? 'bg-cyan-400'
                  : timePercentage > 25
                  ? 'bg-amber-400'
                  : 'bg-rose-500 animate-pulse'
              }`}
              style={{ width: `${timePercentage}%` }}
            />
          </div>
        </div>

        {/* KONTAINER SOAL & JAWABAN */}
        <div
          key={`${currentIdx}-${currentQ.id}`}
          className={`flex-1 flex flex-col justify-between gap-4 md:gap-5 pt-6 ${
            slideState === 'out' ? 'animate-slideOutLeft' : 'animate-slideInRight'
          }`}
        >
          <div className="relative flex-[0.44] min-h-40 md:min-h-48 w-full rounded-3xl bg-[#131033]/92 backdrop-blur-md border-2 border-indigo-400/35 px-6 sm:px-10 py-7 flex flex-col items-center justify-center text-center">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              <span className="px-5 py-1 rounded-full bg-[#0b0920] border-2 border-indigo-400/50 text-sm md:text-base font-black tracking-wider text-cyan-200">
                {currentIdx + 1}/{totalQuestionsCount}
              </span>

              {activeMiniGameMeta && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-purple-950 border-2 border-purple-400/60 text-xs font-black text-purple-200">
                  <Gamepad2 className="w-3.5 h-3.5 text-purple-300" />
                  {activeMiniGameMeta.name}
                </span>
              )}
            </div>

            <h2
              className={`${
                currentQ.imageUrl
                  ? 'text-xl sm:text-2xl md:text-3xl'
                  : 'text-2xl sm:text-3xl md:text-4xl'
              } font-extrabold text-white leading-snug max-w-5xl mx-auto`}
            >
              {currentQ.prompt}
            </h2>

            {currentQ.imageUrl && (
              <div className="mt-4 flex justify-center w-full">
                <QuestionImageViewer
                  imageUrl={currentQ.imageUrl}
                  alt={`Gambar Soal ${currentIdx + 1}`}
                  compact={Boolean(activeMiniGameId)}
                />
              </div>
            )}

            {hintShown[currentQ.id] && (
              <div className="mt-4 inline-block px-4 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/45 text-xs sm:text-sm text-cyan-200 font-semibold">
                {hintShown[currentQ.id]}
              </div>
            )}

            {audiencePoll && (
              <div className="mt-4 w-full max-w-xl rounded-2xl bg-[#09071c]/90 border border-cyan-400/45 px-4 py-3 text-left space-y-2 animate-popIn">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-cyan-300">
                  <span className="inline-flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5" />
                    Teropong Mayoritas (Audience Poll)
                  </span>
                  <span className="text-[10px] text-gray-400">
                    Statistik Pemain
                  </span>
                </div>

                {audiencePoll.options ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {audiencePoll.options.map((pct, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-[#131033] border border-white/10 p-2 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] font-black">
                          <span className="text-cyan-200">
                            Opsi {['A', 'B', 'C', 'D'][i]}
                          </span>
                          <span className="text-amber-300 tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-cyan-400 to-purple-400"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-bold text-amber-200">
                    Mayoritas pemain memasukkan kata kunci:{' '}
                    <span className="text-cyan-300">
                      &ldquo;{audiencePoll.topKeyword}&rdquo;
                    </span>
                  </p>
                )}
              </div>
            )}
          </div>

          {answerFeedback && (
            <div
              className={`w-full rounded-3xl p-4 sm:p-5 border-2 flex flex-col lg:flex-row items-center justify-between gap-4 animate-popIn ${feedbackContainerClass}`}
            >
              <div className="flex items-center gap-3.5 text-left">
                {answerFeedback.isPartial ? (
                  <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border-2 border-amber-400 flex items-center justify-center text-base font-black text-amber-300 shrink-0 tabular-nums">
                    {answerFeedback.matchedKeywords}/
                    {answerFeedback.totalKeywords}
                  </div>
                ) : answerFeedback.isCorrect ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-10 h-10 text-rose-400 shrink-0" />
                )}

                <div>
                  <p
                    className={`text-lg sm:text-xl font-black tracking-wide ${
                      answerFeedback.isPartial ? 'text-amber-300' : ''
                    }`}
                  >
                    {answerFeedback.isPartial
                      ? `${answerFeedback.matchedKeywords}/${answerFeedback.totalKeywords}`
                      : answerFeedback.isCorrect
                      ? 'JAWABAN BENAR!'
                      : 'JAWABAN SALAH!'}
                  </p>
                  <p className="text-xs sm:text-sm opacity-90">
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

              <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                <div className="px-5 py-2.5 rounded-2xl bg-[#09071c] border-2 border-amber-400/60 flex items-center gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200/80 block">
                      Total Point
                    </span>
                    <div className="text-3xl sm:text-4xl md:text-5xl font-black text-amber-300 leading-none tracking-tight">
                      <RollingCounter
                        from={answerFeedback.prevPoints}
                        to={answerFeedback.newPoints}
                        duration={750}
                      />
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black ${
                      answerFeedback.pointsAdded > 0
                        ? 'bg-amber-400 text-black'
                        : 'bg-white/10 text-gray-400'
                    }`}
                  >
                    +{answerFeedback.pointsAdded}
                  </span>
                </div>

                <div className="px-5 py-2.5 rounded-2xl bg-[#09071c] border-2 border-emerald-400/60 flex items-center gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-200/80 block">
                      Nilai Akhir
                    </span>
                    <div className="text-3xl sm:text-4xl md:text-5xl font-black text-emerald-300 leading-none tracking-tight">
                      <RollingCounter
                        from={answerFeedback.prevGrade}
                        to={answerFeedback.newGrade}
                        duration={750}
                      />
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-xl text-sm sm:text-base font-black ${
                      answerFeedback.gradeDelta > 0
                        ? 'bg-emerald-400 text-black'
                        : 'bg-white/10 text-gray-400'
                    }`}
                  >
                    +{answerFeedback.gradeDelta}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueAfterFeedback}
                className="px-6 py-4 rounded-2xl bg-cyan-400 hover:bg-cyan-300 text-[#071324] text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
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
            <div className="flex-[0.56] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 w-full">
              {currentQ.options.map((opt, optIdx) => {
                const isHidden = currentHiddenOptions.includes(optIdx);
                const isSecondChanceWrong =
                  currentWrongAttempts.includes(optIdx);

                if (isHidden) {
                  return (
                    <div
                      key={optIdx}
                      className="h-full min-h-32 md:min-h-56 rounded-2xl border-2 border-dashed border-white/10 bg-white/5 flex items-center justify-center text-xs text-gray-500 font-bold"
                    >
                      Opsi Dihilangkan
                    </div>
                  );
                }

                const theme = OPTION_2D_THEMES[optIdx % 4];
                let cardClass = `${theme.card}`;
                let badgeClass = `${theme.badge}`;
                let stateMod = '';

                if (isSecondChanceWrong && !answerFeedback) {
                  cardClass =
                    'bg-rose-950/85 border-rose-400 text-rose-100 opacity-70';
                  badgeClass = 'bg-rose-500/25 border-rose-400 text-rose-200';
                } else if (answerFeedback) {
                  if (optIdx === currentQ.correctOptionIndex) {
                    cardClass =
                      'bg-emerald-950/90 border-emerald-400 text-emerald-100';
                    badgeClass =
                      'bg-emerald-500/25 border-emerald-400 text-emerald-200';
                  } else if (optIdx === answerFeedback.selectedOptionIndex) {
                    cardClass =
                      'bg-rose-950/90 border-rose-400 text-rose-100 animate-shake';
                    badgeClass = 'bg-rose-500/25 border-rose-400 text-rose-200';
                  } else {
                    stateMod = 'opacity-35';
                  }
                }

                return (
                  <button
                    key={optIdx}
                    type="button"
                    disabled={Boolean(answerFeedback) || isSecondChanceWrong}
                    onClick={() => onSubmitAnswer(optIdx)}
                    className={`relative h-full min-h-32 md:min-h-56 p-6 rounded-2xl border-2 flex flex-col items-center justify-center text-center transition-colors duration-200 cursor-pointer ${cardClass} ${stateMod}`}
                  >
                    <span
                      className={`absolute top-3.5 left-3.5 w-8 h-8 rounded-lg border text-xs font-black flex items-center justify-center ${badgeClass}`}
                    >
                      {theme.letter}
                    </span>

                    <span className="text-lg sm:text-xl md:text-2xl font-bold text-white leading-snug px-2">
                      {opt}
                    </span>

                    {isSecondChanceWrong && !answerFeedback && (
                      <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200">
                        <RotateCcw className="w-3.5 h-3.5" /> SALAH (Pilih Lagi)
                      </span>
                    )}

                    {answerFeedback &&
                      optIdx === currentQ.correctOptionIndex && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-xs font-black text-emerald-200">
                          <CheckCircle2 className="w-4 h-4" /> BENAR
                        </span>
                      )}

                    {answerFeedback &&
                      optIdx === answerFeedback.selectedOptionIndex &&
                      optIdx !== currentQ.correctOptionIndex && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-500/20 border border-rose-400/50 text-xs font-black text-rose-200">
                          <XCircle className="w-4 h-4" /> SALAH
                        </span>
                      )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex-[0.56] w-full flex flex-col justify-center gap-3">
              <textarea
                rows={5}
                disabled={Boolean(answerFeedback)}
                value={essayValue}
                onChange={(e) => onChangeEssay(e.target.value)}
                placeholder="Ketik jawaban esai kamu di sini..."
                className={`w-full flex-1 p-6 rounded-2xl border-2 text-lg text-white focus:outline-none transition-colors ${
                  answerFeedback
                    ? answerFeedback.isPartial
                      ? 'bg-amber-950/50 border-amber-400 text-amber-100'
                      : answerFeedback.isCorrect
                      ? 'bg-emerald-950/60 border-emerald-400'
                      : 'bg-rose-950/60 border-rose-400'
                    : 'bg-[#131033] border-indigo-400/40 focus:border-cyan-400'
                }`}
              />
              {!answerFeedback && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!essayValue.trim()}
                    onClick={() => onSubmitAnswer()}
                    className="px-7 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-[#071324] text-sm font-black disabled:opacity-45 cursor-pointer"
                  >
                    Periksa Jawaban Esai
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* DOCK POJOK BAWAH: TAS SHOP (BAG) + 3-SLOT POWER-UP INVENTORY */}
      <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-1.5">
        {inventoryToast && (
          <div
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold animate-popIn max-w-[92vw] sm:max-w-md ${
              inventoryToast.tone === 'danger'
                ? 'bg-rose-950/95 border-rose-400 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.4)]'
                : 'bg-[#0b1026]/95 border-cyan-400/60 text-cyan-200'
            }`}
          >
            {inventoryToast.msg}
          </div>
        )}

        <div className="flex items-end gap-2">
          {/* Icon Tas (Bag) tersinkron dengan Power-Up Shop di samping Inventory */}
          <ShopPowerUpBag
            shopInventory={shopInventory}
            usingShopItemId={usingShopItemId}
            disabled={Boolean(answerFeedback)}
            onUseShopItem={onUseShopItem}
          />

          {/* 3-Slot Inventory Spinning Power-Up */}
          {quiz.latihanSettings?.powerUpsEnabled && (
            <div className="rounded-2xl bg-[#100d29]/95 backdrop-blur-md border border-indigo-400/35 px-2.5 py-2">
              <div className="flex items-center justify-between px-1 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> Inventory ({inventory.length}/3)
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[0, 1, 2].map((slotIndex) => {
                  const item = inventory[slotIndex];
                  return item ? (
                    <button
                      key={`${item.id}-${slotIndex}`}
                      type="button"
                      disabled={Boolean(answerFeedback)}
                      onClick={() => onActivateInventorySlot(slotIndex)}
                      title={`${item.name}: ${item.description} (Klik untuk pakai)`}
                      className="w-20 h-14 p-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/55 flex flex-col items-center justify-center text-center transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-cyan-300 mb-0.5 shrink-0" />
                      <span className="text-[10px] font-extrabold text-white leading-tight line-clamp-2">
                        {item.name}
                      </span>
                    </button>
                  ) : (
                    <div
                      key={`empty-${slotIndex}`}
                      className="w-20 h-14 rounded-xl border border-dashed border-white/15 bg-white/5 flex items-center justify-center text-[10px] text-gray-500 font-semibold"
                    >
                      Slot {slotIndex + 1}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
