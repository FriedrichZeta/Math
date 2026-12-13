/** Uniform linear motion: x(t) = x0 + v·t on a straight track. */
import type { Lang } from '../../i18n/locales';

/** The simulated track, in metres. */
export const TRACK = { min: -50, max: 50 } as const;
/** Longest simulated time, in seconds. */
export const T_MAX = 10;

export function positionAt(x0: number, v: number, t: number): number {
  return x0 + v * t;
}

/** When the motion ends: the car reaches a track edge, or the time limit, whichever is first. */
export function endTime(
  x0: number,
  v: number,
  limits: { tMax: number; xMin: number; xMax: number } = { tMax: T_MAX, xMin: TRACK.min, xMax: TRACK.max },
): number {
  if (v === 0) return limits.tMax;
  const edge = v > 0 ? limits.xMax : limits.xMin;
  const timeToEdge = (edge - x0) / v;
  return Math.max(0, Math.min(limits.tMax, timeToEdge));
}

/**
 * Fixed-decimal number for readouts, with a real minus sign and no "-0.0".
 * Indonesian uses a decimal comma (2,0).
 */
export function formatQuantity(value: number, decimals = 1, lang: Lang = 'en'): string {
  let text = value.toFixed(decimals);
  if (Number(text) === 0) text = (0).toFixed(decimals);
  text = text.replace('-', '−');
  return lang === 'id' ? text.replace('.', ',') : text;
}
