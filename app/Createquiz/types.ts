export type QuizMode = 'Latihan' | 'Ulangan';
export type QuestionType = 'PG' | 'Esai';
export type LatihanTimeMode = 'per_question' | 'total_quiz';

export interface PowerUpDefinition {
  id: string;
  name: string;
  category: 'instant' | 'buff';
  durationSeconds?: number;
  badgeText: string;
  description: string;
}

export const ALL_POWERUPS: PowerUpDefinition[] = [
  {
    id: 'fifty_fifty',
    name: '50:50 Eliminator',
    category: 'instant',
    badgeText: 'Instan • Bantuan',
    description: 'Menghapus 2 opsi jawaban yang salah pada soal Pilihan Ganda.',
  },
  {
    id: 'double_points',
    name: 'Double Points (2x)',
    category: 'buff',
    durationSeconds: 30,
    badgeText: 'Buff • 30 Detik',
    description:
      'Menggandakan 2x lipat perolehan point dari setiap jawaban benar selama 30 detik.',
  },
  {
    id: 'freeze_time',
    name: 'Freeze Time',
    category: 'buff',
    durationSeconds: 15,
    badgeText: 'Buff • 15 Detik',
    description:
      'Membekukan timer hitung mundur selama 15 detik agar bisa berpikir tenang.',
  },
  {
    id: 'extra_time',
    name: 'Extra Time (+15s)',
    category: 'instant',
    badgeText: 'Instan • Waktu',
    description:
      'Menambahkan bonus waktu +15 detik ke timer soal atau timer kuis yang berjalan.',
  },
  {
    id: 'streak_shield',
    name: 'Streak Shield',
    category: 'buff',
    durationSeconds: 60,
    badgeText: 'Buff • 1x Proteksi',
    description:
      'Melindungi streak jawaban benar agar tidak ter-reset saat salah menjawab 1 kali.',
  },
  {
    id: 'keyword_hint',
    name: 'Clue & Keyword Hint',
    category: 'instant',
    badgeText: 'Instan • Petunjuk',
    description:
      'Membuka petunjuk jawaban untuk PG atau 1 kata kunci acuan untuk soal Esai.',
  },
  {
    id: 'triple_combo',
    name: 'Triple Combo (3x)',
    category: 'buff',
    durationSeconds: 20,
    badgeText: 'Buff • 20 Detik',
    description:
      'Mengalikan perolehan point menjadi 3x lipat selama durasi buff 20 detik.',
  },
  {
    id: 'second_chance',
    name: 'Second Chance',
    category: 'buff',
    durationSeconds: 45,
    badgeText: 'Buff • 1 Soal',
    description:
      'Memberikan 1 kali kesempatan memilih ulang jika jawaban pertama salah.',
  },
  {
    id: 'streak_booster',
    name: 'Streak Surge (+2)',
    category: 'instant',
    badgeText: 'Instan • Streak',
    description:
      'Menambah +2 hitungan streak benar untuk mempercepat kemunculan Power-Up berikutnya.',
  },
  {
    id: 'speed_overdrive',
    name: 'Speed Overdrive',
    category: 'buff',
    durationSeconds: 25,
    badgeText: 'Buff • 25 Detik',
    description:
      'Memberikan bonus +50% point kecepatan ekstra selama 25 detik.',
  },
  {
    id: 'sniper_eliminate',
    name: 'Sniper Hint (-1 Opsi)',
    category: 'instant',
    badgeText: 'Instan • Fokus',
    description:
      'Menghapus 1 opsi pengecoh terkuat dan menyoroti kata kunci inti pertanyaan.',
  },
  {
    id: 'tactical_skip',
    name: 'Tactical Skip',
    category: 'instant',
    badgeText: 'Instan • Lewati',
    description:
      'Melewati soal sulit tanpa memutus streak dan tetap mendapat point dasar.',
  },
];

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  // Khusus PG
  options: [string, string, string, string];
  correctOptionIndex: number;
  // Khusus Esai (beberapa kata/frasa acuan jawaban)
  referenceKeywords: string[];
  keywordMatchMode: 'any' | 'all';
  essaySampleAnswer?: string;
  // Waktu khusus soal (dipakai jika Latihan + per_question)
  timeLimitSeconds: number;
  basePoints: number;
}

export interface LatihanSettings {
  timeMode: LatihanTimeMode;
  defaultQuestionSeconds: number;
  totalQuizMinutes: number;
  powerUpsEnabled: boolean;
  bannedPowerUpIds: string[];
  correctStreakInterval: 3;
  wrongPenaltyInterval: 5;
  allowInventorySave: true;
  hasPoints: true;
  hasGrade: true;
}

export interface UlanganSettings {
  totalQuizMinutes: number;
  powerUpsEnabled: false;
  allowSkipQuestion: boolean;
  allowDoubtfulMark: boolean;
  allowStudentViewGradeAfterFinish: boolean;
  hasPoints: false;
  hasGrade: true;
}

export interface CreatedQuizRecord {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel: string;
  mode: QuizMode;
  authorUsername: string;
  authorName: string;
  authorRole: 'Teacher' | 'Student';
  questions: QuizQuestion[];
  latihanSettings?: LatihanSettings;
  ulanganSettings?: UlanganSettings;
  createdAt: string;
}