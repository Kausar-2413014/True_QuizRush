'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Flame,
  Lightbulb,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import AnimatedModal from '@/app/components/AnimatedModal';
import PowerUpSvgIcon from '@/app/components/PowerUpSvgIcon';
import { ALL_POWERUPS, QuizQuestion } from '../types';

interface PowerUpSandboxModalProps {
  isOpen: boolean;
  powerUpId: string | null;
  draftQuestions?: QuizQuestion[];
  onClose: () => void;
  onSelectPowerUp: (powerUpId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const SANDBOX_QUESTIONS: Array<{
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
}> = [
  {
    prompt: 'Unsur kimia dengan lambang "O" yang dibutuhkan untuk bernapas adalah...',
    options: ['Osmium', 'Oksigen', 'Oganeson', 'Ozon'],
    correctIndex: 1,
  },
  {
    prompt: 'Ibu kota negara Jepang adalah...',
    options: ['Kyoto', 'Osaka', 'Tokyo', 'Sapporo'],
    correctIndex: 2,
  },
];

export default function PowerUpSandboxModal({
  isOpen,
  powerUpId,
  draftQuestions = [],
  onClose,
  onSelectPowerUp,
}: PowerUpSandboxModalProps) {
  const prefersReducedMotion = useReducedMotion();

  const activePowerUp = useMemo(
    () => ALL_POWERUPS.find((pu) => pu.id === powerUpId) ?? ALL_POWERUPS[0],
    [powerUpId],
  );

  // Gunakan soal PG pertama dari draft jika sudah terisi, atau fallback ke contoh soal
  const primaryQuestion = useMemo(() => {
    const candidate = draftQuestions.find(
      (q) =>
        q.type === 'PG' &&
        q.prompt.trim().length > 0 &&
        q.options.every((opt) => opt.trim().length > 0),
    );
    if (candidate) {
      return {
        prompt: candidate.prompt,
        options: [...candidate.options] as [string, string, string, string],
        correctIndex: candidate.correctOptionIndex,
      };
    }
    return SANDBOX_QUESTIONS[0];
  }, [draftQuestions]);

  // State simulasi lokal (100% terisolasi)
  const [questionIdx, setQuestionIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(25);
  const [maxSeconds, setMaxSeconds] = useState<number>(25);
  const [freezeSeconds, setFreezeSeconds] = useState<number>(0);
  const [points, setPoints] = useState<number>(300);
  const [streak, setStreak] = useState<number>(3);
  const [multiplier, setMultiplier] = useState<1 | 2 | 3>(1);
  const [multiplierSecLeft, setMultiplierSecLeft] = useState<number>(0);
  const [activated, setActivated] = useState<boolean>(false);
  const [shieldActive, setShieldActive] = useState<boolean>(false);
  const [secondChanceActive, setSecondChanceActive] = useState<boolean>(false);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [wrongAttemptOptions, setWrongAttemptOptions] = useState<number[]>([]);
  const [hintText, setHintText] = useState<string | null>(null);
  const [effectToast, setEffectToast] = useState<string | null>(null);
  const [answeredState, setAnsweredState] = useState<{
    selectedIndex: number;
    isCorrect: boolean;
    earnedPoints: number;
    note: string;
  } | null>(null);

  const currentQuestion =
    questionIdx === 0 ? primaryQuestion : SANDBOX_QUESTIONS[1];

  const resetSimulation = useCallback(() => {
    setQuestionIdx(0);
    setSecondsLeft(25);
    setMaxSeconds(25);
    setFreezeSeconds(0);
    setPoints(300);
    setStreak(3);
    setMultiplier(1);
    setMultiplierSecLeft(0);
    setActivated(false);
    setShieldActive(false);
    setSecondChanceActive(false);
    setHiddenOptions([]);
    setWrongAttemptOptions([]);
    setHintText(null);
    setEffectToast(null);
    setAnsweredState(null);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    resetSimulation();
  }, [isOpen, activePowerUp.id, resetSimulation]);

  // Live timer simulasi (berhenti saat Freeze Time aktif atau soal sudah terjawab)
  useEffect(() => {
    if (!isOpen || answeredState) return;
    const interval = setInterval(() => {
      if (freezeSeconds > 0) {
        setFreezeSeconds((f) => Math.max(0, f - 1));
      } else {
        setSecondsLeft((s) => (s > 1 ? s - 1 : 25));
      }
      if (multiplierSecLeft > 0) {
        setMultiplierSecLeft((m) => {
          if (m <= 1) {
            setMultiplier(1);
            return 0;
          }
          return m - 1;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isOpen, answeredState, freezeSeconds, multiplierSecLeft]);

  const submitSimulatedOption = useCallback(
    (optIdx: number, viaAutoSolve = false) => {
      if (answeredState) return;
      if (hiddenOptions.includes(optIdx) || wrongAttemptOptions.includes(optIdx)) {
        return;
      }

      const isCorrect = optIdx === currentQuestion.correctIndex;

      if (!isCorrect && secondChanceActive) {
        setSecondChanceActive(false);
        setWrongAttemptOptions((prev) => [...prev, optIdx]);
        setEffectToast(
          'Second Chance menyelamatkanmu! Opsi salah ditandai — silakan pilih 1 kali lagi.',
        );
        return;
      }

      if (isCorrect) {
        const gained = 100 * multiplier;
        setPoints((p) => p + gained);
        setStreak((s) => s + 1);
        setAnsweredState({
          selectedIndex: optIdx,
          isCorrect: true,
          earnedPoints: gained,
          note: viaAutoSolve
            ? `Auto Solve langsung memilih jawaban benar (+${gained} Poin)!`
            : multiplier > 1
              ? `Benar dengan Multiplier ${multiplier}x (+${gained} Poin)!`
              : `Benar! (+${gained} Poin, Streak naik).`,
        });
      } else {
        if (shieldActive) {
          setShieldActive(false);
          setAnsweredState({
            selectedIndex: optIdx,
            isCorrect: false,
            earnedPoints: 0,
            note: `Jawaban salah, namun Streak Shield berhasil melindungi Streak tetap ${streak}!`,
          });
        } else {
          setStreak(0);
          setAnsweredState({
            selectedIndex: optIdx,
            isCorrect: false,
            earnedPoints: 0,
            note: 'Jawaban salah. Streak ter-reset ke 0 (coba aktifkan Streak Shield / Second Chance!).',
          });
        }
      }
    },
    [
      answeredState,
      hiddenOptions,
      wrongAttemptOptions,
      currentQuestion.correctIndex,
      secondChanceActive,
      multiplier,
      shieldActive,
      streak,
    ],
  );

  const handleActivatePowerUp = () => {
    if (activated || answeredState) return;
    setActivated(true);

    switch (activePowerUp.id) {
      case 'fifty_fifty': {
        const wrongIndices = [0, 1, 2, 3].filter(
          (idx) => idx !== currentQuestion.correctIndex,
        );
        for (let i = wrongIndices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [wrongIndices[i], wrongIndices[j]] = [
            wrongIndices[j],
            wrongIndices[i],
          ];
        }
        setHiddenOptions(wrongIndices.slice(0, 2));
        setEffectToast(
          '50:50 Pangkas aktif! 2 pilihan jawaban salah otomatis dicoret dan dikunci.',
        );
        break;
      }
      case 'second_chance': {
        setSecondChanceActive(true);
        setEffectToast(
          'Second Chance aktif! Coba klik opsi yang SALAH untuk melihat penyelamatan 1x pilih ulang.',
        );
        break;
      }
      case 'freeze_time': {
        setFreezeSeconds(activePowerUp.durationSeconds || 15);
        setEffectToast(
          'Freeze Time aktif! Timer soal dibekukan selama 15 detik.',
        );
        break;
      }
      case 'extra_time': {
        setSecondsLeft((s) => s + 15);
        setMaxSeconds((m) => m + 15);
        setEffectToast(
          'Extra Time aktif! +15 detik langsung ditambahkan ke timer soal.',
        );
        break;
      }
      case 'double_points': {
        setMultiplier(2);
        setMultiplierSecLeft(activePowerUp.durationSeconds || 30);
        setEffectToast(
          'Double Points 2x aktif selama 30 detik! Klik jawaban benar untuk lihat poin ganda (+200).',
        );
        break;
      }
      case 'triple_points': {
        setMultiplier(3);
        setMultiplierSecLeft(activePowerUp.durationSeconds || 20);
        setEffectToast(
          'Triple Points 3x aktif selama 20 detik! Klik jawaban benar untuk lihat poin 3x (+300).',
        );
        break;
      }
      case 'streak_shield': {
        setShieldActive(true);
        setEffectToast(
          'Streak Shield aktif! Coba klik opsi yang SALAH — Streak kamu tetap aman di 3.',
        );
        break;
      }
      case 'smart_hint': {
        const correctOpt = currentQuestion.options[currentQuestion.correctIndex];
        const prefix = correctOpt.slice(0, Math.min(4, correctOpt.length));
        setHintText(
          `Petunjuk: Jawaban benar diawali dengan huruf "${prefix}..." (Opsi ${OPTION_LETTERS[currentQuestion.correctIndex]})`,
        );
        setEffectToast('Smart Hint menampilkan petunjuk jawaban di bawah soal!');
        break;
      }
      case 'auto_solve': {
        setEffectToast('Auto Solve mengeksekusi jawaban benar secara otomatis!');
        submitSimulatedOption(currentQuestion.correctIndex, true);
        break;
      }
      case 'skip_question': {
        setQuestionIdx((prev) => (prev === 0 ? 1 : 0));
        setHiddenOptions([]);
        setWrongAttemptOptions([]);
        setHintText(null);
        setEffectToast(
          `Tactical Skip! Berpindah ke soal berikutnya tanpa memutus Streak (Streak tetap ${streak}).`,
        );
        break;
      }
      case 'bonus_points': {
        setPoints((p) => p + 250);
        setEffectToast(
          'Bonus +250 Poin! Saldo skor langsung melonjak +250 Poin instan.',
        );
        break;
      }
      case 'streak_boost': {
        setStreak((s) => s + 1);
        setSecondsLeft((s) => s + 10);
        setMaxSeconds((m) => m + 10);
        setEffectToast(
          'Streak & Time + aktif! Streak naik +1 dan timer bertambah +10 detik.',
        );
        break;
      }
      default:
        break;
    }
  };

  const timerPct = Math.min(100, Math.round((secondsLeft / maxSeconds) * 100));

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      size="wide"
      maxWidthClass="w-[92vw] max-w-4xl"
      accent="amber"
      panelClassName="max-h-[90vh] flex flex-col"
      ariaLabelledBy="powerup-sandbox-title"
    >
      {/* Header Modal */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-border-subtle bg-inset flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-surface border border-amber-300 dark:border-reward/35 flex items-center justify-center shrink-0">
            <PowerUpSvgIcon
              id={activePowerUp.id}
              name={activePowerUp.name}
              size={34}
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span className="px-2 py-0.5 rounded-md bg-reward-soft border border-reward/30 text-reward-text text-[10px] font-bold uppercase tracking-wider">
                Sandbox Power-Up
              </span>
              <span className="px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-text-secondary text-[10px] font-bold">
                {activePowerUp.badgeText}
              </span>
            </div>
            <h2
              id="powerup-sandbox-title"
              className="font-heading text-sm sm:text-base font-bold text-text-primary truncate"
            >
              QuizRush Sandbox — Uji Coba Power-Up: {activePowerUp.name}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup sandbox power-up"
          className="p-2 rounded-xl bg-surface hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 flex-1">
        {/* Penjelasan Fungsi + Dropdown Ganti Power-Up */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-amber-50/75 dark:bg-amber-500/10 border-[1.5px] border-amber-300/80 dark:border-amber-500/30">
          <p className="text-xs font-medium text-text-primary leading-relaxed flex-1 min-w-[200px]">
            <strong className="text-reward-text">{activePowerUp.name}:</strong>{' '}
            {activePowerUp.description}
          </p>

          <div className="relative shrink-0">
            <select
              value={activePowerUp.id}
              onChange={(e) => onSelectPowerUp(e.target.value)}
              aria-label="Ganti Power-Up untuk diuji"
              className="appearance-none pl-3 pr-8 py-1.5 rounded-xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary focus:outline-none focus-visible:outline-none focus:border-reward cursor-pointer"
            >
              {ALL_POWERUPS.map((pu) => (
                <option
                  key={pu.id}
                  value={pu.id}
                  className="bg-surface text-text-primary"
                >
                  {pu.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary" />
          </div>
        </div>

        {/* Simulasi HUD: Timer, Skor, Multiplier, Streak, Status Buff */}
        <div className="grid grid-cols-3 gap-2.5 tabular-nums">
          <div
            className={`p-3 rounded-xl border-[1.5px] transition-colors ${
              freezeSeconds > 0
                ? 'bg-sky-50 dark:bg-sky-500/15 border-sky-400 text-sky-700 dark:text-sky-300'
                : 'bg-inset border-slate-300 dark:border-border-subtle text-text-primary'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="inline-flex items-center gap-1">
                {freezeSeconds > 0 ? (
                  <Snowflake className="w-3.5 h-3.5 text-sky-500 animate-pulse" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-accent-text" />
                )}
                <span>{freezeSeconds > 0 ? 'BEKU' : 'Timer'}</span>
              </span>
              {freezeSeconds > 0 && (
                <span className="font-mono text-[10px]">{freezeSeconds}d</span>
              )}
            </div>
            <p className="font-heading text-lg font-bold mt-1">
              {secondsLeft} Detik
            </p>
            <div className="h-1.5 w-full rounded-full bg-surface mt-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  freezeSeconds > 0 ? 'bg-sky-500' : 'bg-accent'
                }`}
                style={{ width: `${timerPct}%` }}
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle">
            <div className="flex items-center justify-between text-[11px] font-bold text-text-secondary">
              <span className="inline-flex items-center gap-1 text-reward-text">
                <Trophy className="w-3.5 h-3.5" />
                <span>Skor</span>
              </span>
              {multiplier > 1 && (
                <span className="px-1.5 py-0.5 rounded bg-violet text-white text-[10px] font-extrabold animate-pulse">
                  {multiplier}x ({multiplierSecLeft}d)
                </span>
              )}
            </div>
            <p className="font-heading text-lg font-bold text-text-primary mt-1">
              {points} Poin
            </p>
            <p className="text-[10px] text-text-secondary mt-0.5">
              Benar: +{100 * multiplier} Poin
            </p>
          </div>

          <div
            className={`p-3 rounded-xl border-[1.5px] transition-colors ${
              shieldActive
                ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400'
                : 'bg-inset border-slate-300 dark:border-border-subtle'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 text-coral-text">
                <Flame className="w-3.5 h-3.5" />
                <span>Streak</span>
              </span>
              {shieldActive && (
                <span className="inline-flex items-center gap-0.5 text-[10px] text-success-text font-extrabold">
                  <Shield className="w-3 h-3" />
                  Aman
                </span>
              )}
            </div>
            <p className="font-heading text-lg font-bold text-text-primary mt-1">
              {streak}x Beruntun
            </p>
            <p className="text-[10px] text-text-secondary mt-0.5">
              {secondChanceActive
                ? 'Second Chance: SIAGA'
                : shieldActive
                  ? 'Perisai Aktif'
                  : 'Mode Normal'}
            </p>
          </div>
        </div>

        {/* Tombol Utama Aktifkan Power-Up */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={activated || Boolean(answeredState)}
            onClick={handleActivatePowerUp}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-reward hover:bg-reward-hover border-b-4 border-reward-lip active:border-b-0 active:translate-y-[2px] text-[#0F131F] text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>
              {activated
                ? `${activePowerUp.name} Sudah Diaktifkan`
                : `Aktifkan ${activePowerUp.name}`}
            </span>
          </button>

          <button
            type="button"
            onClick={resetSimulation}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-elevated hover:bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[1px] text-xs font-bold text-text-primary cursor-pointer transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulasi</span>
          </button>
        </div>

        {/* Toast Efek Power-Up */}
        <AnimatePresence>
          {effectToast && (
            <motion.div
              key={effectToast}
              initial={prefersReducedMotion ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="p-3 rounded-xl bg-blue-50 dark:bg-accent-soft border border-accent/40 text-xs font-bold text-accent-text flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{effectToast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Simulasi Kartu Soal Mini + 4 Opsi A-D */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`q-${questionIdx}`}
            initial={prefersReducedMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.18 }}
            className="rounded-2xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle p-4 space-y-3.5"
          >
            <div className="space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle font-mono text-[10px] font-bold text-text-secondary">
                SOAL SIMULASI #{questionIdx + 1}
              </span>
              <p className="font-heading text-base sm:text-lg font-bold text-text-primary leading-snug">
                {currentQuestion.prompt}
              </p>
            </div>

            {hintText && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-reward-soft border border-amber-300 dark:border-reward/40 text-xs font-bold text-reward-text flex items-center gap-2">
                <Lightbulb className="w-4 h-4 shrink-0" />
                <span>{hintText}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const letter = OPTION_LETTERS[idx];
                const isHidden = hiddenOptions.includes(idx);
                const isWrongAttempt = wrongAttemptOptions.includes(idx);
                const isAnsweredSelected = answeredState?.selectedIndex === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;
                const showCorrectHighlight =
                  Boolean(answeredState) && isCorrectOpt;
                const showWrongHighlight =
                  isAnsweredSelected && answeredState && !answeredState.isCorrect;

                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={
                      isHidden || isWrongAttempt || Boolean(answeredState)
                    }
                    onClick={() => submitSimulatedOption(idx)}
                    className={`p-3.5 rounded-xl border-2 border-b-4 text-left flex items-center gap-3 transition-all duration-150 ${
                      isHidden
                        ? 'bg-surface/40 border-slate-300/60 dark:border-border-subtle opacity-35 line-through cursor-not-allowed'
                        : isWrongAttempt || showWrongHighlight
                          ? 'bg-rose-50 dark:bg-danger-soft border-danger border-b-danger-lip text-danger-text cursor-not-allowed'
                          : showCorrectHighlight
                            ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-500 border-b-emerald-700 text-text-primary'
                            : 'bg-white dark:bg-surface border-slate-300 dark:border-border-subtle border-b-slate-300/90 dark:border-b-border-tactile hover:border-accent hover:bg-blue-50/40 dark:hover:bg-elevated cursor-pointer active:translate-y-[2px]'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg border text-xs font-mono font-bold flex items-center justify-center shrink-0 ${
                        showCorrectHighlight
                          ? 'bg-success border-success text-[#0F131F]'
                          : isWrongAttempt || showWrongHighlight
                            ? 'bg-danger border-danger text-white'
                            : 'bg-inset border-slate-300 dark:border-border-subtle text-text-secondary'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold leading-snug">
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>

            {answeredState && (
              <div
                className={`p-3.5 rounded-xl border flex items-start gap-2.5 text-xs font-bold ${
                  answeredState.isCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/70 text-success-text'
                    : 'bg-rose-50 dark:bg-danger-soft border-danger/45 text-danger-text'
                }`}
              >
                {answeredState.isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{answeredState.note}</span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Modal */}
      <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-border-subtle bg-inset flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <span className="text-[11px] font-medium text-text-secondary">
          Simulasi lokal 100% aman — tidak mengubah koin, XP, atau draft soal.
        </span>

        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover border-b-[3px] border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold cursor-pointer transition-all"
        >
          Tutup Simulasi
        </button>
      </div>
    </AnimatedModal>
  );
}
