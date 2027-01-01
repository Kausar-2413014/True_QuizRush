/**
 * Helper keamanan animasi untuk mencegah error WAAPI:
 * `Failed to construct 'KeyframeEffect': duration must be non-negative or auto`
 * pada `motion@15.1.0` (`framer-motion@15.1.0`).
 */

/**
 * Memastikan nilai `duration` (detik atau ms) selalu finite dan non-negatif (`>= 0`).
 */
export function safeDuration(raw: unknown, fallback = 0): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (Number.isFinite(num) && num >= 0) {
    return num;
  }
  return Number.isFinite(fallback) && fallback >= 0 ? fallback : 0;
}

/**
 * Memastikan nilai `delay` selalu finite (bukan NaN / Infinity / undefined).
 */
export function safeDelay(raw: unknown, fallback = 0): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (Number.isFinite(num)) {
    return num;
  }
  return Number.isFinite(fallback) ? fallback : 0;
}

/**
 * Memastikan angka progress/timer (detik / persen) tidak pernah negatif atau NaN.
 */
export function safeNonNegative(raw: unknown, fallback = 0): number {
  const num = typeof raw === 'number' ? raw : Number(raw);
  if (Number.isFinite(num) && num >= 0) {
    return num;
  }
  return Number.isFinite(fallback) && fallback >= 0 ? fallback : 0;
}

/**
 * Template transform identitas untuk `<motion.*>` HTMLElement.
 * Mempertahankan 100% animasi transform identik sambil melewati jalur bug
 * WAAPI Transform Composition (`sample()` → `end - now < 0` → `new KeyframeEffect`)
 * pada `framer-motion@15.1.0`.
 */
export function safeTransformTemplate(
  _latest: unknown,
  generated: string,
): string {
  return generated || 'none';
}
