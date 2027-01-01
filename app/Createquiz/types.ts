import type { SchoolLevel } from '@/app/lib/school-level';
export type { SchoolLevel };
export type QuizMode = 'Latihan' | 'Ulangan';
export type QuizVisibility = 'PUBLIC' | 'PRIVATE';
export type QuestionType = 'PG' | 'Esai';
export type LatihanTimeMode = 'per_question' | 'total_quiz';
export type TimeMode = LatihanTimeMode;
export type LatihanMiniGameMode = 'random_pool' | 'per_question' | (string & {});
export type KeywordMatchMode = 'any' | 'all' | 'proportional';

export interface MiniGameDefinition {
  id: string;
  name: string;
  targetType: QuestionType;
  badgeText: string;
  description: string;
}

export interface PowerUpDefinition {
  id: string;
  name: string;
  category: 'buff' | 'instant';
  badgeText: string;
  description: string;
  durationSeconds?: number;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  imageUrl?: string | null;
  options: [string, string, string, string];
  correctOptionIndex: number;
  referenceKeywords: string[];
  keywordMatchMode: KeywordMatchMode;
  essaySampleAnswer?: string;
  timeLimitSeconds: number;
  basePoints?: number;
  miniGameId?: string;
}

export interface LatihanSettings {
  timeMode: LatihanTimeMode;
  defaultQuestionSeconds?: number;
  totalQuizMinutes: number;
  powerUpsEnabled: boolean;
  bannedPowerUpIds: string[];
  correctStreakInterval?: number;
  wrongPenaltyInterval?: number;
  allowInventorySave?: boolean;
  hasPoints?: boolean;
  hasGrade?: boolean;
  miniGamesEnabled?: boolean;
  miniGameMode?: LatihanMiniGameMode;
  disabledMiniGameIds?: string[];
}

export interface UlanganSettings {
  totalQuizMinutes: number;
  powerUpsEnabled?: boolean;
  allowSkipQuestion: boolean;
  allowDoubtfulMark: boolean;
  allowStudentViewGradeAfterFinish: boolean;
  hasPoints?: boolean;
  hasGrade?: boolean;
}

export interface CreatedQuizRecord {
  id: string;
  gameCode: string;
  title: string;
  subject: string;
  schoolLevel: SchoolLevel;
  mode: QuizMode;
  visibility?: QuizVisibility;
  banner?: string | null;
  authorUsername: string;
  authorName: string;
  authorRole?: 'Teacher' | 'Student' | 'Admin';
  createdAt: string;
  questions: QuizQuestion[];
  latihanSettings?: LatihanSettings;
  ulanganSettings?: UlanganSettings;
}

export const ALL_MINIGAMES: MiniGameDefinition[] = [
  // 9 MINI-GAMES PILIHAN GANDA (PG)
  {
    id: 'maze_pg',
    name: 'Maze Runner Labirin',
    targetType: 'PG',
    badgeText: 'PG • Labirin 7x7',
    description:
      'Gerakkan karakter menembus labirin 7x7 menuju gerbang jawaban A, B, C, atau D.',
  },
  {
    id: 'cut_wire_pg',
    name: 'Defuse Cut-Wire Bom',
    targetType: 'PG',
    badgeText: 'PG • Jinakkan Bom',
    description:
      'Jinakkan bom waktu dengan memotong kabel berwarna yang terhubung ke jawaban benar.',
  },
  {
    id: 'puzzle_pg',
    name: 'Crystal Seal Breaker',
    targetType: 'PG',
    badgeText: 'PG • Segel Kristal',
    description:
      'Ketuk kartu jawaban 3 kali untuk memecahkan 3 segel kristal pelindung.',
  },
  {
    id: 'meteor_shoot_pg',
    name: 'Space Laser Turret',
    targetType: 'PG',
    badgeText: 'PG • Space Shooter',
    description:
      'Bidik dan tembak asteroid melayang bertuliskan jawaban benar dengan meriam laser.',
  },
  {
    id: 'card_flip_pg',
    name: 'Memory Flip Arena',
    targetType: 'PG',
    badgeText: 'PG • Kartu Memori',
    description:
      'Hafalkan posisi 4 kartu opsi sebelum tertutup lalu balik kartu jawaban yang tepat.',
  },
  {
    id: 'safe_dial_pg',
    name: 'Cyber Safe Dial',
    targetType: 'PG',
    badgeText: 'PG • Brankas Dial',
    description:
      'Putar kunci brankas digital ke sektor A, B, C, atau D lalu tekan Unlock.',
  },
  {
    id: 'potion_mix_pg',
    name: 'Alchemist Potion Lab',
    targetType: 'PG',
    badgeText: 'PG • Lab Alkimia',
    description:
      'Pilih ramuan elemen yang tepat untuk dituangkan ke dalam kuali alkimia.',
  },
  {
    id: 'rhythm_catch_pg',
    name: 'Cyber Gate Catcher',
    targetType: 'PG',
    badgeText: 'PG • Tangkap Energi',
    description:
      'Tangkap kapsul energi pada jalur A, B, C, atau D yang berisi jawaban benar.',
  },
  {
    id: 'archery_target_pg',
    name: 'Neon Archery Range',
    targetType: 'PG',
    badgeText: 'PG • Panahan Neon',
    description:
      'Bidik papan target panahan dan lepaskan panah cahaya ke jawaban benar.',
  },

  // 4 MINI-GAMES ESAI
  {
    id: 'cipher_lock_esai',
    name: 'Vault Cracker Brankas',
    targetType: 'Esai',
    badgeText: 'Esai • Kode Brankas',
    description:
      'Susun kepingan huruf acak atau ketik kode kata kunci untuk membuka brankas.',
  },
  {
    id: 'bridge_builder_esai',
    name: 'Hologram Bridge Builder',
    targetType: 'Esai',
    badgeText: 'Esai • Jembatan Energi',
    description:
      'Ketik kata kunci jawaban untuk menyalakan segmen jembatan energi menuju portal.',
  },
  {
    id: 'word_forge_esai',
    name: 'Cyber Word Forge',
    targetType: 'Esai',
    badgeText: 'Esai • Tempa Kata',
    description:
      'Tempa jawaban dari potongan suku kata kunci di atas paron digital.',
  },
  {
    id: 'rocket_launch_esai',
    name: 'Rocket Fuel Ignition',
    targetType: 'Esai',
    badgeText: 'Esai • Roket Bahan Bakar',
    description:
      'Isi bahan bakar roket dengan mengetikkan kata kunci tepat lalu luncurkan roket.',
  },
];

export const ALL_POWERUPS: PowerUpDefinition[] = [
  {
    id: 'fifty_fifty',
    name: '50:50 Pangkas',
    category: 'instant',
    badgeText: 'Instan • Pangkas',
    description:
      'Menghilangkan 2 pilihan jawaban salah pada soal Pilihan Ganda.',
  },
  {
    id: 'second_chance',
    name: 'Second Chance',
    category: 'instant',
    badgeText: 'Instan • Coba Lagi',
    description:
      'Memberikan 1 kesempatan memilih ulang jika jawaban pertamamu salah.',
  },
  {
    id: 'freeze_time',
    name: 'Freeze Time',
    category: 'buff',
    badgeText: 'Buff • 15 Detik',
    description: 'Membekukan waktu hitung mundur selama 15 detik.',
    durationSeconds: 15,
  },
  {
    id: 'extra_time',
    name: 'Extra Time +15s',
    category: 'buff',
    badgeText: 'Buff • +15 Detik',
    description: 'Menambahkan 15 detik ekstra pada timer soal saat ini.',
  },
  {
    id: 'double_points',
    name: 'Double Points 2x',
    category: 'buff',
    badgeText: 'Buff • 2x Poin',
    description: 'Menggandakan perolehan poin menjadi 2x selama 30 detik.',
    durationSeconds: 30,
  },
  {
    id: 'triple_points',
    name: 'Triple Points 3x',
    category: 'buff',
    badgeText: 'Buff • 3x Poin',
    description: 'Melipatgandakan perolehan poin menjadi 3x selama 20 detik.',
    durationSeconds: 20,
  },
  {
    id: 'streak_shield',
    name: 'Streak Shield',
    category: 'buff',
    badgeText: 'Buff • Pelindung',
    description:
      'Melindungi Streak beruntun agar tidak ter-reset saat menjawab salah.',
  },
  {
    id: 'smart_hint',
    name: 'Smart Hint',
    category: 'instant',
    badgeText: 'Instan • Petunjuk',
    description:
      'Menampilkan petunjuk huruf awal jawaban benar pada soal aktif.',
  },
  {
    id: 'auto_solve',
    name: 'Auto Solve',
    category: 'instant',
    badgeText: 'Instan • Auto Jawab',
    description:
      'Langsung menjawab soal aktif secara otomatis dengan hasil benar.',
  },
  {
    id: 'skip_question',
    name: 'Tactical Skip',
    category: 'instant',
    badgeText: 'Instan • Lewati',
    description: 'Melewati soal sulit ke soal berikutnya tanpa memutus Streak.',
  },
  {
    id: 'bonus_points',
    name: 'Bonus +250 Poin',
    category: 'buff',
    badgeText: 'Buff • +250 Poin',
    description: 'Langsung menambahkan +250 Poin instan ke total skormu.',
  },
  {
    id: 'streak_boost',
    name: 'Streak & Time +',
    category: 'buff',
    badgeText: 'Buff • +Streak',
    description: 'Langsung menambah +1 Streak beruntun dan +10 detik waktu.',
  },
];