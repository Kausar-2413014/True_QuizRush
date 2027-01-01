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
    card: 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#112A46] hover:bg-[#E1E8F0] shadow-md',
    badge: 'bg-[#112A46] border-[#112A46] text-[#F2F6FB]',
  },
  {
    letter: 'B',
    card: 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#1B3B5A] hover:bg-[#E1E8F0] shadow-md',
    badge: 'bg-[#1B3B5A] border-[#1B3B5A] text-[#F2F6FB]',
  },
  {
    letter: 'C',
    card: 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#34506D] hover:bg-[#E1E8F0] shadow-md',
    badge: 'bg-[#34506D] border-[#34506D] text-[#F2F6FB]',
  },
  {
    letter: 'D',
    card: 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E] hover:border-[#557392] hover:bg-[#E1E8F0] shadow-md',
    badge: 'bg-[#557392] border-[#557392] text-[#F2F6FB]',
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
      ? 'bg-amber-50 border-amber-400 text-amber-900 shadow-lg'
      : answerFeedback.isCorrect
      ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-lg'
      : 'bg-rose-50 border-rose-400 text-rose-900 shadow-lg animate-shake'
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
                className="px-3.5 py-1.5 rounded-xl bg-[#0A1B2E] hover:bg-[#1B3B5A] border border-[#34506D]/60 text-xs font-bold text-[#F2F6FB] cursor-pointer transition-colors"
              >
                Keluar
              </button>

              <button
                type="button"
                onClick={handleToggleSound}
                title={soundMuted ? 'Aktifkan Efek Suara' : 'Bisukan Efek Suara'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0A1B2E] hover:bg-[#1B3B5A] border border-[#34506D]/60 text-xs font-bold text-[#E1E8F0] cursor-pointer transition-colors"
              >
                {soundMuted ? (
                  <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5 text-[#C4D2E1]" />
                )}
                <span className="hidden sm:inline">
                  {soundMuted ? 'Mute' : 'Suara'}
                </span>
              </button>

              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#1B3B5A] border border-[#557392]/60 text-amber-300 text-xs font-black">
                <Flame className="w-3.5 h-3.5" />
                Streak: {correctStreak}
              </span>

              {shieldActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B3B5A] border border-[#7A8CA6] text-[#F2F6FB] text-xs font-bold">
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
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B3B5A] border border-[#7A8CA6] text-[#E1E8F0] text-xs font-bold">
                  <Hourglass className="w-3.5 h-3.5" /> Slow-Mo ({slowMoQuestionsLeft})
                </span>
              )}

              {doubleCoinsSecLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-200 text-xs font-bold tabular-nums">
                  <Coins className="w-3.5 h-3.5" /> 2x Koin ({Math.floor(doubleCoinsSecLeft / 60)}:{String(doubleCoinsSecLeft % 60).padStart(2, '0')})
                </span>
              )}

              {nextQuestionDoublePoints && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#557392] border border-[#C4D2E1] text-[#F2F6FB] text-xs font-black">
                  <Zap className="w-3.5 h-3.5" /> 2x Poin (1 Soal)
                </span>
              )}

              {overdriveQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#34506D] border border-[#C4D2E1] text-[#F2F6FB] text-xs font-black">
                  <Rocket className="w-3.5 h-3.5" /> Overdrive ({overdriveQuestionsLeft})
                </span>
              )}

              {speedRushQuestionsLeft > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B3B5A] border border-[#7A8CA6] text-[#E1E8F0] text-xs font-bold">
                  <Gauge className="w-3.5 h-3.5" /> Speed Rush ({speedRushQuestionsLeft})
                </span>
              )}

              {finalScoreBonus10 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-xs font-bold">
                  <TrendingUp className="w-3.5 h-3.5" /> +10% Skor Akhir
                </span>
              )}

              {typoAutoFixActive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B3B5A] border border-[#7A8CA6] text-[#E1E8F0] text-xs font-bold">
                  <SpellCheck2 className="w-3.5 h-3.5" /> Auto-Fix Typo
                </span>
              )}

              {pointShieldCharges > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#1B3B5A] border border-[#7A8CA6] text-[#E1E8F0] text-xs font-bold">
                  <Shield className="w-3.5 h-3.5" /> Perisai Poin x{pointShieldCharges}
                </span>
              )}

              {antiPenaltyCharges > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-xs font-bold">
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
              <div className="px-3.5 py-1.5 rounded-xl bg-[#0A1B2E] border border-[#557392]/60 text-amber-300 text-xs font-black flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                <span>
                  Poin: <RollingCounter to={earnedPoints} />
                </span>
                {pointMultiplier > 1 && (
                  <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[#0A1B2E] text-[10px] font-black">
                    {pointMultiplier}x
                  </span>
                )}
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#0A1B2E] border border-[#557392]/60 text-emerald-300 text-xs font-black flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" />
                <span>
                  Nilai: <RollingCounter to={dynamicGrade} />
                </span>
              </div>

              <div className="px-3.5 py-1.5 rounded-xl bg-[#0A1B2E] border border-[#557392]/60 text-[#F2F6FB] text-xs font-black flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#C4D2E1]" />
                <span>
                  {Math.floor(secondsLeft / 60)}:
                  {String(secondsLeft % 60).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-[#0A1B2E] border border-[#34506D]/60 overflow-hidden p-0.5">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-linear ${
                freezeSecondsLeft > 0
                  ? 'bg-[#C4D2E1]'
                  : slowMoQuestionsLeft > 0
                  ? 'bg-[#7A8CA6]'
                  : timePercentage > 50
                  ? 'bg-[#557392]'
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
          <div className="qr-card relative flex-[0.44] min-h-40 md:min-h-48 w-full rounded-3xl border-2 border-[#C4D2E1] px-6 sm:px-10 py-7 flex flex-col items-center justify-center text-center shadow-lg">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
              <span className="px-5 py-1 rounded-full bg-[#0A1B2E] border-2 border-[#557392] text-sm md:text-base font-black tracking-wider text-[#F2F6FB] shadow-sm">
                {currentIdx + 1}/{totalQuestionsCount}
              </span>

              {activeMiniGameMeta && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#557392] border-2 border-[#C4D2E1] text-xs font-black text-[#F2F6FB] shadow-sm">
                  <Gamepad2 className="w-3.5 h-3.5 text-[#F2F6FB]" />
                  {activeMiniGameMeta.name}
                </span>
              )}
            </div>

            <h2
              className={`${
                currentQ.imageUrl
                  ? 'text-xl sm:text-2xl md:text-3xl'
                  : 'text-2xl sm:text-3xl md:text-4xl'
              } font-extrabold text-[#0A1B2E] leading-snug max-w-5xl mx-auto`}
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
              <div className="mt-4 inline-block px-4 py-1.5 rounded-xl bg-[#E1E8F0] border border-[#C4D2E1] text-xs sm:text-sm text-[#112A46] font-semibold">
                {hintShown[currentQ.id]}
              </div>
            )}

            {audiencePoll && (
              <div className="mt-4 w-full max-w-xl rounded-2xl bg-[#E1E8F0] border border-[#C4D2E1] px-4 py-3 text-left space-y-2 animate-popIn">
                <div className="flex items-center justify-between text-[11px] font-extrabold text-[#112A46]">
                  <span className="inline-flex items-center gap-1.5">
                    <BarChart3 className="w-3.5 h-3.5 text-[#557392]" />
                    Teropong Mayoritas (Audience Poll)
                  </span>
                  <span className="text-[10px] text-[#34506D]">
                    Statistik Pemain
                  </span>
                </div>

                {audiencePoll.options ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {audiencePoll.options.map((pct, i) => (
                      <div
                        key={i}
                        className="rounded-xl bg-[#F2F6FB] border border-[#C4D2E1] p-2 space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px] font-black">
                          <span className="text-[#112A46]">
                            Opsi {['A', 'B', 'C', 'D'][i]}
                          </span>
                          <span className="text-[#557392] tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#C4D2E1] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#112A46]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs font-bold text-[#34506D]">
                    Mayoritas pemain memasukkan kata kunci:{' '}
                    <span className="text-[#0A1B2E]">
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
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center text-base font-black text-amber-800 shrink-0 tabular-nums">
                    {answerFeedback.matchedKeywords}/
                    {answerFeedback.totalKeywords}
                  </div>
                ) : answerFeedback.isCorrect ? (
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 shrink-0" />
                ) : (
                  <XCircle className="w-10 h-10 text-rose-600 shrink-0" />
                )}

                <div>
                  <p
                    className={`text-lg sm:text-xl font-black tracking-wide ${
                      answerFeedback.isPartial
                        ? 'text-amber-800'
                        : answerFeedback.isCorrect
                        ? 'text-emerald-800'
                        : 'text-rose-800'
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
                <div className="px-5 py-2.5 rounded-2xl bg-white border border-amber-300 flex items-center gap-3 shadow-xs">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 block">
                      Total Point
                    </span>
                    <div className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0A1B2E] leading-none tracking-tight">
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
                        ? 'bg-amber-400 text-[#0A1B2E]'
                        : 'bg-[#E1E8F0] text-[#34506D]'
                    }`}
                  >
                    +{answerFeedback.pointsAdded}
                  </span>
                </div>

                <div className="px-5 py-2.5 rounded-2xl bg-white border border-emerald-300 flex items-center gap-3 shadow-xs">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 block">
                      Nilai Akhir
                    </span>
                    <div className="text-3xl sm:text-4xl md:text-5xl font-black text-emerald-700 leading-none tracking-tight">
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
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#E1E8F0] text-[#34506D]'
                    }`}
                  >
                    +{answerFeedback.gradeDelta}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onContinueAfterFeedback}
                className="px-6 py-4 rounded-2xl bg-[#112A46] hover:bg-[#1B3B5A] text-[#F2F6FB] text-sm font-black inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0"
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
                      className="h-full min-h-32 md:min-h-56 rounded-2xl border-2 border-dashed border-[#557392]/50 bg-[#1B3B5A]/45 flex items-center justify-center text-xs text-[#C4D2E1] font-bold"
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
                    'bg-rose-50 border-rose-400 text-rose-900 opacity-80';
                  badgeClass = 'bg-rose-600 border-rose-600 text-white';
                } else if (answerFeedback) {
                  if (optIdx === currentQ.correctOptionIndex) {
                    cardClass =
                      'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-400/50';
                    badgeClass =
                      'bg-emerald-600 border-emerald-600 text-white';
                  } else if (optIdx === answerFeedback.selectedOptionIndex) {
                    cardClass =
                      'bg-rose-50 border-rose-500 text-rose-900 animate-shake';
                    badgeClass = 'bg-rose-600 border-rose-600 text-white';
                  } else {
                    stateMod = 'opacity-45';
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

                    <span className="text-lg sm:text-xl md:text-2xl font-bold leading-snug px-2">
                      {opt}
                    </span>

                    {isSecondChanceWrong && !answerFeedback && (
                      <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-100 border border-rose-300 text-xs font-black text-rose-800">
                        <RotateCcw className="w-3.5 h-3.5" /> SALAH (Pilih Lagi)
                      </span>
                    )}

                    {answerFeedback &&
                      optIdx === currentQ.correctOptionIndex && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-100 border border-emerald-300 text-xs font-black text-emerald-800">
                          <CheckCircle2 className="w-4 h-4" /> BENAR
                        </span>
                      )}

                    {answerFeedback &&
                      optIdx === answerFeedback.selectedOptionIndex &&
                      optIdx !== currentQ.correctOptionIndex && (
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-100 border border-rose-300 text-xs font-black text-rose-800">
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
                className={`w-full flex-1 p-6 rounded-2xl border-2 text-lg text-[#0A1B2E] placeholder:text-[#7A8CA6] focus:outline-none transition-colors ${
                  answerFeedback
                    ? answerFeedback.isPartial
                      ? 'bg-amber-50 border-amber-400 text-amber-900'
                      : answerFeedback.isCorrect
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : 'bg-rose-50 border-rose-400 text-rose-900'
                    : 'bg-[#F2F6FB] border-[#C4D2E1] focus:border-[#557392]'
                }`}
              />
              {!answerFeedback && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={!essayValue.trim()}
                    onClick={() => onSubmitAnswer()}
                    className="px-7 py-3.5 rounded-xl bg-[#F2F6FB] hover:bg-[#E1E8F0] text-[#0A1B2E] border border-[#C4D2E1] text-sm font-black disabled:opacity-45 cursor-pointer transition-colors"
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
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold animate-popIn max-w-[92vw] sm:max-w-md shadow-lg ${
              inventoryToast.tone === 'danger'
                ? 'bg-rose-50 border-rose-400 text-rose-800'
                : 'bg-[#F2F6FB] border-[#C4D2E1] text-[#0A1B2E]'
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
            <div className="rounded-2xl bg-[#F2F6FB] border border-[#C4D2E1] px-2.5 py-2 shadow-xl">
              <div className="flex items-center justify-between px-1 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#112A46] flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#557392]" /> Inventory ({inventory.length}/3)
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
                      className="w-20 h-14 p-1 rounded-xl bg-[#112A46] hover:bg-[#1B3B5A] border border-[#112A46] flex flex-col items-center justify-center text-center transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#C4D2E1] mb-0.5 shrink-0" />
                      <span className="text-[10px] font-extrabold text-[#F2F6FB] leading-tight line-clamp-2">
                        {item.name}
                      </span>
                    </button>
                  ) : (
                    <div
                      key={`empty-${slotIndex}`}
                      className="w-20 h-14 rounded-xl border border-dashed border-[#7A8CA6] bg-[#E1E8F0] flex items-center justify-center text-[10px] text-[#34506D] font-semibold"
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
