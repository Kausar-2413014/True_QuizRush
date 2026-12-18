const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface AvatarPreset {
  id: string;
  label: string;
  url: string;
}

export const DEFAULT_AVATAR_PRESETS: AvatarPreset[] = [
  { id: 'ice-cream', label: 'Es Krim', url: '/avatars/ice-cream.svg' },
  { id: 'dino', label: 'Dino Hijau', url: '/avatars/dino.svg' },
  { id: 'pumpkin', label: 'Labu Ceria', url: '/avatars/pumpkin.svg' },
  { id: 'shark', label: 'Hiu Pantai', url: '/avatars/shark.svg' },
  { id: 'lava', label: 'Roh Api', url: '/avatars/lava.svg' },
  { id: 'wizard', label: 'Penyihir', url: '/avatars/wizard.svg' },
  { id: 'beanie', label: 'Beanie Punk', url: '/avatars/beanie.svg' },
  { id: 'cyclops', label: 'Kosmik', url: '/avatars/cyclops.svg' },
  { id: 'cactus', label: 'Kaktus', url: '/avatars/cactus.svg' },
  { id: 'pirate', label: 'Bajak Laut', url: '/avatars/pirate.svg' },
  { id: 'yeti', label: 'Yeti Es', url: '/avatars/yeti.svg' },
  { id: 'alien', label: 'Astronot', url: '/avatars/alien.svg' },
];

export function resolveMediaUrl(mediaUrl?: string | null): string | null {
  if (!mediaUrl) return null;
  const trimmed = mediaUrl.trim();
  if (!trimmed) return null;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/')) {
    return `${API_URL}${trimmed}`;
  }
  return trimmed;
}

export function resolveAvatarUrl(avatarUrl?: string | null): string | null {
  return resolveMediaUrl(avatarUrl);
}
