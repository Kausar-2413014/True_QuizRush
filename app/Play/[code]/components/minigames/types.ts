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

export type PgMiniGameProps = Omit<
  LatihanMiniGameArenaProps,
  'miniGameId' | 'essayValue' | 'onChangeEssay' | 'onSubmitEssay'
>;

export type EsaiMiniGameProps = Omit<
  LatihanMiniGameArenaProps,
  | 'miniGameId'
  | 'hiddenOptions'
  | 'wrongAttemptOptions'
  | 'selectedOptionIndex'
  | 'onSelectPgOption'
>;

export const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const WIRE_COLORS = [
  {
    letter: 'A',
    name: 'Merah',
    stroke: '#EF4444',
    highlight: '#FCA5A5',
    dark: '#991B1B',
    border:
      'border-rose-300 dark:border-rose-500/55 border-b-rose-400/90 dark:border-b-rose-950 hover:border-rose-500',
    bg: 'bg-rose-50/75 dark:bg-rose-500/12 hover:bg-rose-50 dark:hover:bg-rose-500/20',
    badge:
      'bg-rose-100 dark:bg-rose-500/25 text-danger-text border-rose-300 dark:border-rose-400/60',
  },
  {
    letter: 'B',
    name: 'Biru',
    stroke: '#2563EB',
    highlight: '#93C5FD',
    dark: '#1E3A8A',
    border:
      'border-blue-300 dark:border-blue-500/55 border-b-blue-400/90 dark:border-b-blue-950 hover:border-blue-500',
    bg: 'bg-blue-50/75 dark:bg-blue-500/12 hover:bg-blue-50 dark:hover:bg-blue-500/20',
    badge:
      'bg-blue-100 dark:bg-blue-500/25 text-accent-text border-blue-300 dark:border-blue-400/60',
  },
  {
    letter: 'C',
    name: 'Kuning',
    stroke: '#F59E0B',
    highlight: '#FDE68A',
    dark: '#92400E',
    border:
      'border-amber-300 dark:border-amber-500/55 border-b-amber-400/90 dark:border-b-amber-950 hover:border-amber-500',
    bg: 'bg-amber-50/75 dark:bg-amber-500/12 hover:bg-amber-50 dark:hover:bg-amber-500/20',
    badge:
      'bg-amber-100 dark:bg-amber-500/25 text-reward-text border-amber-300 dark:border-amber-400/60',
  },
  {
    letter: 'D',
    name: 'Hijau',
    stroke: '#10B981',
    highlight: '#A7F3D0',
    dark: '#065F46',
    border:
      'border-emerald-300 dark:border-emerald-500/55 border-b-emerald-400/90 dark:border-b-emerald-950 hover:border-emerald-500',
    bg: 'bg-emerald-50/75 dark:bg-emerald-500/12 hover:bg-emerald-50 dark:hover:bg-emerald-500/20',
    badge:
      'bg-emerald-100 dark:bg-emerald-500/25 text-success-text border-emerald-300 dark:border-emerald-400/60',
  },
] as const;
