'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import AnimatedModal from '@/app/components/AnimatedModal';
import AppIcon from '@/app/components/AppIcon';
import LatihanMiniGameArena from '@/app/Play/[code]/components/LatihanMiniGameArena';
import { ALL_MINIGAMES, QuizQuestion } from '../types';

interface MiniGameSandboxModalProps {
  isOpen: boolean;
  miniGameId: string | null;
  draftQuestions?: QuizQuestion[];
  onClose: () => void;
  onSelectMiniGame: (miniGameId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

const DUMMY_PG_QUESTION: QuizQuestion = {
  id: 'sandbox-dummy-pg',
  type: 'PG',
  prompt: 'Planet terbesar di dalam Tata Surya kita adalah...',
  imageUrl: null,
  options: ['Mars', 'Jupiter', 'Saturnus', 'Neptunus'],
  correctOptionIndex: 1,
  referenceKeywords: [],
  keywordMatchMode: 'any',
  essaySampleAnswer: '',
  timeLimitSeconds: 30,
  basePoints: 100,
  miniGameId: 'auto',
};

const DUMMY_ESAI_QUESTION: QuizQuestion = {
  id: 'sandbox-dummy-esai',
  type: 'Esai',
  prompt:
    'Proses tumbuhan hijau membuat makanannya sendiri dengan bantuan cahaya matahari disebut?',
  imageUrl: null,
  options: ['', '', '', ''],
  correctOptionIndex: 0,
  referenceKeywords: ['fotosintesis'],
  keywordMatchMode: 'any',
  essaySampleAnswer: 'Fotosintesis',
  timeLimitSeconds: 30,
  basePoints: 100,
  miniGameId: 'auto',
};

function evaluateSandboxEssay(
  answerText: string,
  question: QuizQuestion,
): { isCorrect: boolean; ratio: number; matchedCount: number } {
  const normalized = answerText.trim().toLowerCase();
  const keywords = question.referenceKeywords
    .map((k) => k.trim().toLowerCase())
    .filter(Boolean);
  if (!normalized || keywords.length === 0) {
    return { isCorrect: false, ratio: 0, matchedCount: 0 };
  }

  const matchedCount = keywords.filter((kw) => normalized.includes(kw)).length;
  if (question.keywordMatchMode === 'all') {
    const isCorrect = matchedCount === keywords.length;
    return { isCorrect, ratio: isCorrect ? 1 : 0, matchedCount };
  }
  if (question.keywordMatchMode === 'proportional') {
    const ratio = matchedCount / keywords.length;
    return { isCorrect: matchedCount > 0, ratio, matchedCount };
  }
  const isCorrect = matchedCount > 0;
  return { isCorrect, ratio: isCorrect ? 1 : 0, matchedCount };
}

export default function MiniGameSandboxModal({
  isOpen,
  miniGameId,
  draftQuestions = [],
  onClose,
  onSelectMiniGame,
}: MiniGameSandboxModalProps) {
  const activeDef = useMemo(
    () => ALL_MINIGAMES.find((mg) => mg.id === miniGameId) ?? ALL_MINIGAMES[0],
    [miniGameId],
  );

  const [runId, setRunId] = useState<number>(1);
  const [secondsLeft, setSecondsLeft] = useState<number>(30);
  const [score, setScore] = useState<number>(100);
  const [essayValue, setEssayValue] = useState<string>('');
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<
    number | undefined
  >(undefined);
  const [penaltyToast, setPenaltyToast] = useState<string | null>(null);
  const [result, setResult] = useState<{
    isCorrect: boolean;
    message: string;
    earned: number;
  } | null>(null);

  // Pilih soal draft pengguna jika cocok & sudah terisi, atau fallback ke contoh soal dummy
  const { sandboxQuestion, usingUserDraft } = useMemo(() => {
    const targetType = activeDef.targetType;
    const candidate = draftQuestions.find((q) => {
      if (q.type !== targetType) return false;
      if (!q.prompt.trim()) return false;
      if (targetType === 'PG') {
        return q.options.every((opt) => opt.trim().length > 0);
      }
      return q.referenceKeywords.length > 0;
    });

    const base =
      candidate ??
      (targetType === 'PG' ? DUMMY_PG_QUESTION : DUMMY_ESAI_QUESTION);

    return {
      usingUserDraft: Boolean(candidate),
      sandboxQuestion: {
        ...base,
        id: `sandbox-${activeDef.id}-${runId}`,
        options: [...base.options] as [string, string, string, string],
        referenceKeywords: [...base.referenceKeywords],
        timeLimitSeconds: Math.max(15, Number(base.timeLimitSeconds) || 30),
      },
    };
  }, [activeDef, draftQuestions, runId]);

  const resetSandbox = useCallback(
    (nextSeconds?: number) => {
      setRunId((r) => r + 1);
      setSecondsLeft(nextSeconds ?? Math.max(15, sandboxQuestion.timeLimitSeconds || 30));
      setScore(100);
      setEssayValue('');
      setSelectedOptionIndex(undefined);
      setPenaltyToast(null);
      setResult(null);
    },
    [sandboxQuestion.timeLimitSeconds],
  );

  // Reset saat modal dibuka atau mini-game diganti
  useEffect(() => {
    if (!isOpen) return;
    setRunId((r) => r + 1);
    setSecondsLeft(Math.max(15, sandboxQuestion.timeLimitSeconds || 30));
    setScore(100);
    setEssayValue('');
    setSelectedOptionIndex(undefined);
    setPenaltyToast(null);
    setResult(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, activeDef.id]);

  // Timer simulasi lokal (berhenti saat sudah dijawab atau modal tutup)
  useEffect(() => {
    if (!isOpen || result) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setResult({
            isCorrect: false,
            message: 'Waktu simulasi habis! Klik "Ulangi Uji Coba" untuk mencoba lagi.',
            earned: 0,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, result]);

  const handlePenaltyPoints = useCallback((penalty: number, reason: string) => {
    setScore((prev) => Math.max(0, prev - penalty));
    setPenaltyToast(reason);
  }, []);

  useEffect(() => {
    if (!penaltyToast) return;
    const t = setTimeout(() => setPenaltyToast(null), 2600);
    return () => clearTimeout(t);
  }, [penaltyToast]);

  const handleSelectPgOption = useCallback(
    (optIdx: number) => {
      if (result) return;
      setSelectedOptionIndex(optIdx);
      const isCorrect = optIdx === sandboxQuestion.correctOptionIndex;
      const earned = isCorrect ? Math.max(20, score) : 0;
      const correctLetter = OPTION_LETTERS[sandboxQuestion.correctOptionIndex];
      const correctText =
        sandboxQuestion.options[sandboxQuestion.correctOptionIndex];

      setResult({
        isCorrect,
        earned,
        message: isCorrect
          ? `Tepat! Jawaban benar adalah ${correctLetter}. ${correctText}`
          : `Kurang tepat. Jawaban benar adalah ${correctLetter}. ${correctText}`,
      });
    },
    [result, sandboxQuestion, score],
  );

  const handleSubmitEssay = useCallback(
    (finalText: string) => {
      if (result) return;
      const evaluation = evaluateSandboxEssay(finalText, sandboxQuestion);
      const earned = evaluation.isCorrect
        ? Math.round(Math.max(20, score) * evaluation.ratio)
        : 0;
      const keywordsLabel = sandboxQuestion.referenceKeywords.join(', ');

      setResult({
        isCorrect: evaluation.isCorrect,
        earned,
        message: evaluation.isCorrect
          ? `Benar! Kata kunci cocok (${keywordsLabel}).`
          : `Belum cocok. Kata kunci acuan: ${keywordsLabel}`,
      });
    },
    [result, sandboxQuestion, score],
  );

  const handleRandomMiniGame = () => {
    const others = ALL_MINIGAMES.filter((mg) => mg.id !== activeDef.id);
    const picked = others[Math.floor(Math.random() * others.length)];
    if (picked) {
      onSelectMiniGame(picked.id);
    }
  };

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      size="wide"
      maxWidthClass="w-[95vw] max-w-[1200px]"
      accent="violet"
      panelClassName="max-h-[90vh] flex flex-col"
      ariaLabelledBy="minigame-sandbox-title"
    >
      {/* Header Modal */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-border-subtle bg-inset flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-violet-soft border border-violet/35 text-violet-text flex items-center justify-center shrink-0">
            <AppIcon name="solar:gamepad-bold-duotone" size={22} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
              <span className="px-2 py-0.5 rounded-md bg-violet-soft border border-violet/30 text-violet-text text-[10px] font-bold uppercase tracking-wider">
                Sandbox Preview
              </span>
              <span className="px-2 py-0.5 rounded-md bg-surface border border-slate-300 dark:border-border-subtle text-text-secondary text-[10px] font-bold">
                {activeDef.badgeText}
              </span>
              <span className="text-[10px] font-semibold text-success-text">
                · {usingUserDraft ? 'Soal Draft Anda' : 'Contoh Soal Sandbox'}
              </span>
            </div>
            <h2
              id="minigame-sandbox-title"
              className="font-heading text-sm sm:text-base font-bold text-text-primary truncate"
            >
              QuizRush Sandbox — Uji Coba Mini-Game: {activeDef.name}
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup sandbox mini-game"
          className="p-2 rounded-xl bg-surface hover:bg-elevated border border-slate-300 dark:border-border-subtle text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body Scrollable */}
      <div className="p-4 sm:p-5 overflow-y-auto space-y-3.5 flex-1">
        {/* HUD Simulasi + Pemilih Ganti Mini-Game + Pertanyaan */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold tabular-nums">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border ${
                secondsLeft <= 5
                  ? 'bg-danger-soft border-danger/40 text-danger-text'
                  : 'bg-surface border-slate-300 dark:border-border-subtle text-text-primary'
              }`}
            >
              <Clock className="w-3.5 h-3.5 text-accent-text" />
              <span>{secondsLeft}d</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-reward-soft border border-amber-300/80 dark:border-reward/30 text-reward-text">
              <Trophy className="w-3.5 h-3.5" />
              <span>Potensi: {score} Poin</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Ganti Mini-Game langsung dari modal */}
            <div className="relative">
              <select
                value={activeDef.id}
                onChange={(e) => onSelectMiniGame(e.target.value)}
                aria-label="Ganti Mini-Game"
                className="appearance-none pl-3 pr-8 py-1.5 rounded-xl bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle text-xs font-bold text-text-primary focus:outline-none focus-visible:outline-none focus:border-violet cursor-pointer"
              >
                {ALL_MINIGAMES.map((mg) => (
                  <option
                    key={mg.id}
                    value={mg.id}
                    className="bg-surface text-text-primary"
                  >
                    [{mg.targetType}] {mg.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-secondary" />
            </div>

            <button
              type="button"
              onClick={handleRandomMiniGame}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-violet-soft hover:bg-violet/20 border border-violet/35 text-violet-text text-xs font-bold transition-colors cursor-pointer"
              title="Ganti ke Mini-Game acak lainnya"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Acak</span>
            </button>
          </div>
        </div>

        {/* Pertanyaan Aktif */}
        <div className="rounded-xl bg-inset border-[1.5px] border-slate-300 dark:border-border-subtle px-4 py-3 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-text inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pertanyaan Uji Coba ({sandboxQuestion.type})</span>
            </span>
            <span className="text-[11px] text-text-secondary">
              {activeDef.description}
            </span>
          </div>
          <p className="font-heading text-sm sm:text-base font-bold text-text-primary leading-snug">
            {sandboxQuestion.prompt}
          </p>
          {sandboxQuestion.type === 'Esai' && (
            <p className="text-[11px] text-text-secondary">
              Petunjuk uji coba — kata kunci valid:{' '}
              <span className="font-mono font-bold text-accent-text">
                {sandboxQuestion.referenceKeywords.join(', ')}
              </span>
            </p>
          )}
        </div>

        {/* Toast Penalti Mini-Game */}
        {penaltyToast && (
          <div className="p-3 rounded-xl bg-danger-soft border border-danger/40 text-xs font-bold text-danger-text flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{penaltyToast}</span>
          </div>
        )}

        {/* Stage Mini-Game Asli (Dual-Theme Tactile adaptif Light & Dark Mode) */}
        <LatihanMiniGameArena
          miniGameId={activeDef.id}
          question={sandboxQuestion}
          hiddenOptions={[]}
          wrongAttemptOptions={[]}
          disabled={Boolean(result)}
          selectedOptionIndex={selectedOptionIndex}
          essayValue={essayValue}
          onChangeEssay={setEssayValue}
          onSelectPgOption={handleSelectPgOption}
          onSubmitEssay={handleSubmitEssay}
          onPenaltyPoints={handlePenaltyPoints}
        />

        {/* Hasil Uji Coba */}
        {result && (
          <div
            className={`p-4 rounded-xl border-[1.5px] flex flex-wrap items-center justify-between gap-3 ${
              result.isCorrect
                ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-400/70 dark:border-emerald-500/40'
                : 'bg-rose-50 dark:bg-danger-soft border-rose-400/70 dark:border-danger/40'
            }`}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {result.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-success-text shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-danger-text shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-sm font-bold ${
                    result.isCorrect ? 'text-success-text' : 'text-danger-text'
                  }`}
                >
                  {result.isCorrect
                    ? `Berhasil! (+${result.earned} Poin Simulasi)`
                    : 'Simulasi Selesai (0 Poin)'}
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  {result.message}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => resetSandbox()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-accent hover:bg-accent-hover border-b-[3px] border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold cursor-pointer transition-all shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}
      </div>

      {/* Footer Sandbox */}
      <div className="px-4 sm:px-5 py-3 border-t border-slate-200 dark:border-border-subtle bg-inset flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <span className="text-[11px] font-medium text-text-secondary">
          100% Sandbox Lokal — tidak menyimpan skor &amp; tidak mereset draft
          soal.
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => resetSandbox()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-elevated hover:bg-surface border-[1.5px] border-slate-300 dark:border-border-subtle border-b-[3px] border-b-slate-300/90 dark:border-b-border-tactile active:translate-y-[1px] text-xs font-bold text-text-primary cursor-pointer transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi Uji Coba</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover border-b-[3px] border-accent-lip active:border-b-0 active:translate-y-[2px] text-white text-xs font-bold cursor-pointer transition-all"
          >
            Selesai
          </button>
        </div>
      </div>
    </AnimatedModal>
  );
}
