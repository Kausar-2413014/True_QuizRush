'use client';

import confetti, { type Options as ConfettiOptions } from 'canvas-confetti';

const DEFAULT_ARCADE_COLORS = [
  '#F59E0B',
  '#F97316',
  '#3B82F6',
  '#10B981',
  '#8B5CF6',
];

export function fireConfettiBurst(
  originEl?: HTMLElement | null,
  overrides?: ConfettiOptions,
): void {
  if (typeof window === 'undefined') return;

  let origin = { x: 0.75, y: 0.4 };
  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    origin = {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    };
  }

  void confetti({
    particleCount: 42,
    spread: 60,
    startVelocity: 28,
    ticks: 95,
    scalar: 0.85,
    colors: DEFAULT_ARCADE_COLORS,
    disableForReducedMotion: true,
    origin,
    ...overrides,
  });
}
