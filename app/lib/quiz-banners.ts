import { resolveMediaUrl } from './avatars';

export interface QuizBannerPreset {
  id: string;
  label: string;
  subtitle: string;
  url: string;
  accentHex: string;
}

export const QUIZ_BANNER_PRESETS: QuizBannerPreset[] = [
  {
    id: 'math-geometry',
    label: 'Matematika & Geometri',
    subtitle: 'Blueprint, kurva, & kubus vektor',
    url: '/images/quiz-banners/math-geometry.svg',
    accentHex: '#2563EB',
  },
  {
    id: 'science-lab',
    label: 'Sains & Laboratorium',
    subtitle: 'Lab kimia, molekul, & orbit atom',
    url: '/images/quiz-banners/science-lab.svg',
    accentHex: '#059669',
  },
  {
    id: 'history-civilization',
    label: 'Sejarah & Peradaban',
    subtitle: 'Pilar klasik, piramida, & kompas',
    url: '/images/quiz-banners/history-civilization.svg',
    accentHex: '#D97706',
  },
  {
    id: 'language-literature',
    label: 'Bahasa & Literatur',
    subtitle: 'Buku terbuka, pena, & kutipan',
    url: '/images/quiz-banners/language-literature.svg',
    accentHex: '#E11D48',
  },
  {
    id: 'tech-coding',
    label: 'Teknologi & Coding',
    subtitle: 'Editor kode, sirkuit, & logika',
    url: '/images/quiz-banners/tech-coding.svg',
    accentHex: '#0284C7',
  },
  {
    id: 'geography-nature',
    label: 'Geografi & Alam',
    subtitle: 'Pegunungan, kontur, & meridian',
    url: '/images/quiz-banners/geography-nature.svg',
    accentHex: '#0D9488',
  },
  {
    id: 'art-design',
    label: 'Seni & Desain',
    subtitle: 'Palet warna & komposisi geometris',
    url: '/images/quiz-banners/art-design.svg',
    accentHex: '#EA580C',
  },
  {
    id: 'astronomy-space',
    label: 'Astronomi & Antariksa',
    subtitle: 'Planet bercincin & konstelasi',
    url: '/images/quiz-banners/astronomy-space.svg',
    accentHex: '#4F46E5',
  },
  {
    id: 'sports-competition',
    label: 'Olahraga & Kompetisi',
    subtitle: 'Lintasan arena, piala, & stopwatch',
    url: '/images/quiz-banners/sports-competition.svg',
    accentHex: '#F97316',
  },
  {
    id: 'logic-arcade',
    label: 'Logika & Puzzle Arcade',
    subtitle: 'Blok puzzle, papan catur, & D-pad',
    url: '/images/quiz-banners/logic-arcade.svg',
    accentHex: '#7C3AED',
  },
];

export function getQuizBannerPreset(
  bannerId?: string | null,
): QuizBannerPreset | undefined {
  if (!bannerId) return undefined;
  const normalized = bannerId.trim();
  return QUIZ_BANNER_PRESETS.find((preset) => preset.id === normalized);
}

export function isDefaultQuizBannerId(banner?: string | null): boolean {
  return Boolean(getQuizBannerPreset(banner));
}

export function resolveQuizBannerUrl(banner?: string | null): string | null {
  if (!banner) return null;
  const trimmed = banner.trim();
  if (!trimmed) return null;

  const preset = getQuizBannerPreset(trimmed);
  if (preset) {
    return preset.url;
  }

  return resolveMediaUrl(trimmed);
}
