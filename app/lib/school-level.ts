export type SchoolLevel =
  | 'SD'
  | 'SMP'
  | 'SMA'
  | 'PERGURUAN_TINGGI'
  | 'PUBLIC';

export interface SchoolLevelOption {
  value: SchoolLevel;
  label: string;
  shortLabel: string;
  description: string;
  searchAliases: string;
}

export const SCHOOL_LEVEL_OPTIONS: SchoolLevelOption[] = [
  {
    value: 'SD',
    label: 'SD',
    shortLabel: 'SD',
    description: 'SD (Sekolah Dasar)',
    searchAliases: 'sd sekolah dasar',
  },
  {
    value: 'SMP',
    label: 'SMP',
    shortLabel: 'SMP',
    description: 'SMP (Sekolah Menengah Pertama)',
    searchAliases: 'smp sekolah menengah pertama',
  },
  {
    value: 'SMA',
    label: 'SMA',
    shortLabel: 'SMA',
    description: 'SMA (Sekolah Menengah Atas)',
    searchAliases: 'sma sekolah menengah atas smk',
  },
  {
    value: 'PERGURUAN_TINGGI',
    label: 'Perguruan Tinggi',
    shortLabel: 'Perguruan Tinggi',
    description: 'Perguruan Tinggi (Universitas / Kuliah)',
    searchAliases: 'perguruan tinggi kuliah universitas mahasiswa kampus pt',
  },
  {
    value: 'PUBLIC',
    label: 'Public',
    shortLabel: 'Public',
    description: 'Public (Umum / Semua Kalangan)',
    searchAliases: 'public publik umum semua kalangan',
  },
];

export function formatSchoolLevel(level?: string | null): string {
  if (!level) return '-';
  const upper = String(level).toUpperCase();
  const found = SCHOOL_LEVEL_OPTIONS.find((opt) => opt.value === upper);
  return found ? found.label : level;
}

export function getSchoolLevelSearchKeywords(level?: string | null): string {
  if (!level) return '';
  const upper = String(level).toUpperCase();
  const found = SCHOOL_LEVEL_OPTIONS.find((opt) => opt.value === upper);
  return found ? `${found.value} ${found.label} ${found.searchAliases}` : level;
}
