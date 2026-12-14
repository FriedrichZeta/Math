/**
 * Pure drawing rules of the function grapher (docs/curriculum/batch-2-function-grapher-ui-spec.md,
 * section 4): margins, axis positions, crisp gridlines, tick-label thinning, the pointer snap
 * and SVG path data. The component only puts their results on screen.
 */
import type { Axis, SliderParam } from './types';

const MARGIN = { top: 24, right: 20, bottom: 28, left: 36 };

/** The plot area inside an SVG of `width × height` pixels. */
export function plotBox(width: number, height: number) {
  const left = MARGIN.left;
  const right = width - MARGIN.right;
  const top = MARGIN.top;
  const bottom = height - MARGIN.bottom;
  return { left, right, top, bottom, width: right - left, height: bottom - top };
}

/** Clamps a value to a slider's range and snaps it to the slider's step. */
export function snapToStep(value: number, { min, max, step }: Pick<SliderParam, 'min' | 'max' | 'step'>): number {
  const clamped = Math.min(max, Math.max(min, value));
  const snapped = min + Math.round((clamped - min) / step) * step;
  return Number(Math.min(max, snapped).toFixed(10));
}

/** A 1 px line's coordinate on a half pixel, so it covers one device row and stays sharp. */
export const crisp = (px: number) => Math.round(px) + 0.5;

/** Where an axis crosses the other: at 0 when 0 is in range, otherwise at the low edge. */
export const axisAt = (min: number, max: number) => (min <= 0 && 0 <= max ? 0 : min);

/**
 * The ticks whose labels are drawn. When two neighbouring labels would be closer than
 * their size plus 8 px, only every second label is drawn, keeping 0 and both ends.
 * Gridlines stay at every tick.
 */
export function shownTicks(
  ticks: Axis['ticks'],
  toPx: (value: number) => number,
  size: (label: string) => number,
): Axis['ticks'] {
  const crowded = ticks.some((tick, i) => {
    if (i === 0) return false;
    const previous = ticks[i - 1];
    const gap = Math.abs(toPx(tick.value) - toPx(previous.value));
    return gap < (size(tick.label) + size(previous.label)) / 2 + 8;
  });
  if (!crowded) return ticks;
  const zero = ticks.findIndex((tick) => tick.value === 0);
  const parity = zero >= 0 ? zero % 2 : 0;
  return ticks.filter((_, i) => i % 2 === parity || i === 0 || i === ticks.length - 1);
}

/** SVG path data for a polyline, rounded to 0.01 px. */
export function pathData(points: [number, number][]): string {
  const r = (v: number) => Math.round(v * 100) / 100;
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${r(x)} ${r(y)}`).join('');
}
