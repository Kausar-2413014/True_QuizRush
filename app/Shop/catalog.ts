export type ShopCategory =
  | 'answer_assists'
  | 'time_flow'
  | 'score_boosters'
  | 'defense_recovery'
  | 'arcade_special';

export type ShopIconKey =
  | 'scissors'
  | 'lightbulb'
  | 'filter'
  | 'key'
  | 'users'
  | 'spellcheck'
  | 'clock_plus'
  | 'snowflake'
  | 'skip_forward'
  | 'shuffle'
  | 'hourglass'
  | 'coins'
  | 'zap'
  | 'trending_up'
  | 'flame'
  | 'rocket'
  | 'gauge'
  | 'shield'
  | 'rotate_ccw'
  | 'shield_check'
  | 'heart'
  | 'gamepad'
  | 'sparkles'
  | 'crown';

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  category: ShopCategory;
  cost: number;
  accent: 'cyan' | 'purple';
  iconKey: ShopIconKey;
  isRare?: boolean;
}

export const RARE_SHOP_ITEM_IDS = new Set<string>([
  'assist_eliminate_one',
  'assist_audience_poll',
  'assist_typo_autofix',
  'time_extra_30s',
  'flow_reroll',
  'time_slow_mo',
  'boost_double_coins',
  'boost_final_score_10',
  'boost_overdrive_streak',
  'boost_speed_rush',
  'def_point_shield',
  'def_anti_penalty',
  'def_extra_heart',
  'special_minigame_bypass',
  'special_lucky_spin',
  'special_mega_combo',
]);

export function isRareShopItem(itemId: string): boolean {
  return RARE_SHOP_ITEM_IDS.has(itemId);
}

export interface ShopTransaction {
  id: string;
  itemId: string;
  itemName: string;
  category: ShopCategory;
  cost: number;
  purchasedAt: string;
}

export const SHOP_CATEGORIES: {
  id: ShopCategory;
  title: string;
  shortLabel: string;
  accent: 'cyan' | 'purple';
}[] = [
  {
    id: 'answer_assists',
    title: 'Bantuan Menjawab Soal',
    shortLabel: 'Answer Assists',
    accent: 'cyan',
  },
  {
    id: 'time_flow',
    title: 'Manipulasi Waktu & Alur',
    shortLabel: 'Time & Flow',
    accent: 'purple',
  },
  {
    id: 'score_boosters',
    title: 'Pengganda Skor & Poin',
    shortLabel: 'Score Boosters',
    accent: 'cyan',
  },
  {
    id: 'defense_recovery',
    title: 'Pertahanan & Kesempatan Kedua',
    shortLabel: 'Defense',
    accent: 'purple',
  },
  {
    id: 'arcade_special',
    title: 'Spesial Arena & Mini-Game',
    shortLabel: 'Arena & Mini-Game',
    accent: 'cyan',
  },
];

export const SHOP_CATALOG: ShopItem[] = [
  // 1. Bantuan Menjawab Soal (Answer Assists)
  {
    id: 'assist_50_50_neon',
    name: '50:50 Neon',
    description:
      'Menghapus 2 opsi jawaban salah secara otomatis pada soal pilihan ganda.',
    category: 'answer_assists',
    cost: 400,
    accent: 'cyan',
    iconKey: 'scissors',
  },
  {
    id: 'assist_hint_reveal',
    name: 'Petunjuk Cepat (Hint Reveal)',
    description:
      'Menampilkan 1 baris petunjuk atau rumus kunci tanpa langsung memberi tahu jawabannya.',
    category: 'answer_assists',
    cost: 350,
    accent: 'purple',
    iconKey: 'lightbulb',
  },
  {
    id: 'assist_eliminate_one',
    name: 'Eliminasi 1 Opsi',
    description:
      'Menghapus 1 opsi paling mengecoh dengan harga yang lebih hemat dari 50:50.',
    category: 'answer_assists',
    cost: 200,
    accent: 'cyan',
    iconKey: 'filter',
  },
  {
    id: 'assist_instant_key',
    name: 'Kunci Jawaban Instan',
    description:
      'Otomatis menjawab soal yang sedang aktif dengan benar dan tetap mendapat poin dasar.',
    category: 'answer_assists',
    cost: 900,
    accent: 'purple',
    iconKey: 'key',
  },
  {
    id: 'assist_audience_poll',
    name: 'Teropong Mayoritas (Audience Poll)',
    description:
      'Menampilkan persentase jawaban yang paling banyak dipilih oleh pemain lain pada soal tersebut.',
    category: 'answer_assists',
    cost: 450,
    accent: 'cyan',
    iconKey: 'users',
  },
  {
    id: 'assist_typo_autofix',
    name: 'Korektor Typo (Auto-Fix)',
    description:
      'Khusus soal isian singkat, sistem memaklumi kesalahan ketik hingga 2 huruf.',
    category: 'answer_assists',
    cost: 300,
    accent: 'purple',
    iconKey: 'spellcheck',
  },

  // 2. Manipulasi Waktu & Alur (Time & Flow Control)
  {
    id: 'time_extra_30s',
    name: 'Ekstra Waktu +30s',
    description:
      'Menambah 30 detik khusus untuk soal yang sedang dikerjakan saat ini.',
    category: 'time_flow',
    cost: 300,
    accent: 'cyan',
    iconKey: 'clock_plus',
  },
  {
    id: 'time_freeze',
    name: 'Bekukan Waktu (Time Freeze)',
    description:
      'Menghentikan hitung mundur waktu selama 15 detik penuh agar bisa berpikir tenang.',
    category: 'time_flow',
    cost: 450,
    accent: 'purple',
    iconKey: 'snowflake',
  },
  {
    id: 'flow_skip',
    name: 'Lompati Soal (Skip)',
    description:
      'Melewati soal sulit tanpa mengurangi streak maupun memotong nyawa/poin.',
    category: 'time_flow',
    cost: 500,
    accent: 'cyan',
    iconKey: 'skip_forward',
  },
  {
    id: 'flow_reroll',
    name: 'Tukar Soal (Reroll Question)',
    description:
      'Mengganti soal yang sedang tampil dengan soal acak lain yang tingkat kesulitannya setara.',
    category: 'time_flow',
    cost: 400,
    accent: 'purple',
    iconKey: 'shuffle',
  },
  {
    id: 'time_slow_mo',
    name: 'Mode Santai (Slow-Mo Timer)',
    description:
      'Memperlambat laju detak waktu sebesar 50% selama 2 soal berturut-turut.',
    category: 'time_flow',
    cost: 550,
    accent: 'cyan',
    iconKey: 'hourglass',
  },

  // 3. Pengganda Skor & Poin (Score & Streak Boosters)
  {
    id: 'boost_double_coins',
    name: 'Koin Ganda (2x Coins)',
    description:
      'Menggandakan koin yang didapat dari setiap jawaban benar selama 3 menit.',
    category: 'score_boosters',
    cost: 600,
    accent: 'purple',
    iconKey: 'coins',
  },
  {
    id: 'boost_double_points_1q',
    name: 'Poin Bonus 2x (1 Soal)',
    description:
      'Menggandakan total poin yang didapat khusus pada 1 soal pilihan.',
    category: 'score_boosters',
    cost: 450,
    accent: 'cyan',
    iconKey: 'zap',
  },
  {
    id: 'boost_final_score_10',
    name: 'Pengganda Skor Akhir (+10%)',
    description:
      'Menambah bonus 10% dari total skor akhir setelah kuis selesai.',
    category: 'score_boosters',
    cost: 750,
    accent: 'purple',
    iconKey: 'trending_up',
  },
  {
    id: 'boost_streak_freeze',
    name: 'Penyelamat Streak (Streak Freeze)',
    description:
      'Menjaga combo streak tetap menyala meskipun sempat 1 kali salah menjawab.',
    category: 'score_boosters',
    cost: 500,
    accent: 'cyan',
    iconKey: 'flame',
  },
  {
    id: 'boost_overdrive_streak',
    name: 'Pemicu Overdrive (Instant Streak)',
    description:
      'Langsung mengaktifkan status streak maksimal (api menyala) untuk 3 soal ke depan.',
    category: 'score_boosters',
    cost: 650,
    accent: 'purple',
    iconKey: 'rocket',
  },
  {
    id: 'boost_speed_rush',
    name: 'Bonus Kecepatan (Speed Rush)',
    description:
      'Memberikan tambahan poin ekstra jika berhasil menjawab benar di bawah 5 detik.',
    category: 'score_boosters',
    cost: 400,
    accent: 'cyan',
    iconKey: 'gauge',
  },

  // 4. Pertahanan & Kesempatan Kedua (Defense & Recovery)
  {
    id: 'def_point_shield',
    name: 'Perisai Poin (Point Shield)',
    description:
      'Melindungi skor agar tidak berkurang jika salah menjawab pada kuis bersistem minus.',
    category: 'defense_recovery',
    cost: 400,
    accent: 'purple',
    iconKey: 'shield',
  },
  {
    id: 'def_second_chance',
    name: 'Kesempatan Kedua (Second Chance)',
    description:
      'Memberi 1 kali kesempatan mengulang langsung di tempat jika jawaban pertama salah.',
    category: 'defense_recovery',
    cost: 650,
    accent: 'cyan',
    iconKey: 'rotate_ccw',
  },
  {
    id: 'def_anti_penalty',
    name: 'Penawar Racun (Anti-Penalty)',
    description:
      'Menghapus penalti pengurangan waktu akibat salah klik sebelumnya.',
    category: 'defense_recovery',
    cost: 350,
    accent: 'purple',
    iconKey: 'shield_check',
  },
  {
    id: 'def_extra_heart',
    name: 'Nyawa Ekstra (Extra Heart)',
    description:
      'Menambah 1 nyawa cadangan pada mode kuis bertahan hidup atau sudden death.',
    category: 'defense_recovery',
    cost: 700,
    accent: 'cyan',
    iconKey: 'heart',
  },

  // 5. Spesial Arena & Mini-Game (Khusus Quiz Latihan)
  {
    id: 'special_minigame_bypass',
    name: 'Mode Fokus (Lewati Mini-Game)',
    description:
      'Menonaktifkan sementara tantangan mini-game pada soal aktif ke mode 2D bersih tanpa penalti + ekstra 5 detik.',
    category: 'arcade_special',
    cost: 600,
    accent: 'purple',
    iconKey: 'gamepad',
  },
  {
    id: 'special_lucky_spin',
    name: 'Putar Roda Instan (Lucky Wheel)',
    description:
      'Langsung memicu Roda Power-Up (Spinning Wheel) sekarang juga tanpa perlu menunggu streak 3x atau milestone 5 soal.',
    category: 'arcade_special',
    cost: 550,
    accent: 'cyan',
    iconKey: 'sparkles',
  },
  {
    id: 'special_mega_combo',
    name: 'Poin Mega 3x & Kebal Penalti',
    description:
      'Mengaktifkan pengganda 3x Poin selama 30 detik penuh sekaligus kebal semua penalti mini-game selama 1 sesi kuis.',
    category: 'arcade_special',
    cost: 750,
    accent: 'purple',
    iconKey: 'crown',
  },
];
