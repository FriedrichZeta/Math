import { describe, expect, it } from 'vitest';
import { axisAt, crisp, pathData, plotBox, shownTicks, snapToStep } from '../../../src/lib/math/grapher/plot';

const TRACE = { kind: 'slider', id: 'x', min: 1, max: 10, step: 1, default: 4 } as const;
const HALF = { kind: 'slider', id: 'k', min: 0.5, max: 2.5, step: 0.5, default: 2 } as const;
const ticks = (values: number[]) => values.map((value) => ({ value, label: String(value).replace('-', '−') }));
const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

describe('plotBox', () => {
  it('keeps the margins top 24, right 20, bottom 28, left 36', () => {
    expect(plotBox(309, 240)).toEqual({ left: 36, right: 289, top: 24, bottom: 212, width: 253, height: 188 });
    expect(plotBox(662, 320)).toMatchObject({ width: 606, height: 268 });
  });
});

describe('snapToStep', () => {
  it('clamps to the range and snaps to the step', () => {
    expect(snapToStep(7.9, TRACE)).toBe(8);
    expect(snapToStep(7.4, TRACE)).toBe(7);
    expect(snapToStep(0.2, TRACE)).toBe(1);
    expect(snapToStep(-3, TRACE)).toBe(1);
    expect(snapToStep(12, TRACE)).toBe(10);
    expect(snapToStep(1.3, HALF)).toBe(1.5);
    expect(snapToStep(2.2, HALF)).toBe(2);
  });
});

describe('crisp', () => {
  it('puts a 1 px line on a half pixel', () => {
    expect(crisp(10.2)).toBe(10.5);
    expect(crisp(10.7)).toBe(11.5);
  });
});

describe('axisAt', () => {
  it('is at 0 when 0 is in the range, otherwise at the low end (the plot edge)', () => {
    expect(axisAt(0, 25)).toBe(0);
    expect(axisAt(-10, 10)).toBe(0);
    expect(axisAt(2, 8)).toBe(2);
    expect(axisAt(-8, -2)).toBe(-8);
  });
});

describe('shownTicks', () => {
  const x = (from: number, to: number, px: number) => (v: number) => ((v - from) / (to - from)) * px;
  const width = (label: string) => 7 * label.length;

  it('shows every label when they have room', () => {
    const all = ticks([0, 2, 4, 6, 8, 10]);
    expect(shownTicks(all, x(0, 10, 253), width)).toEqual(all);
  });

  it('shows every second label when crowded, keeping 0 and both ends', () => {
    const shown = shownTicks(ticks(range(-10, 10)), x(-10, 10, 253), width).map((t) => t.value);
    expect(shown).toEqual([-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10]);
    const odd = shownTicks(ticks(range(-5, 5)), x(-5, 5, 60), width).map((t) => t.value);
    expect(odd).toEqual([-5, -4, -2, 0, 2, 4, 5]);
  });
});

describe('pathData', () => {
  it('writes an SVG polyline rounded to 0.01 px', () => {
    expect(
      pathData([
        [1, 2],
        [3.14159, 4.5],
      ]),
    ).toBe('M1 2L3.14 4.5');
  });
});
