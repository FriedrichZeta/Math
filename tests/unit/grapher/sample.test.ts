import { describe, expect, it } from 'vitest';
import { sampleSegments } from '../../../src/lib/math/grapher/sample';

function expectPoint(point: [number, number], x: number, y: number) {
  expect(point[0]).toBeCloseTo(x, 3);
  expect(point[1]).toBeCloseTo(y, 3);
}

describe('sampleSegments', () => {
  it('keeps a straight line in one segment', () => {
    const segments = sampleSegments((x) => 2 * x, [0, 10], [0, 25], 101);
    expect(segments.map((s) => s.length)).toEqual([101]);
    expectPoint(segments[0][0], 0, 0);
    expectPoint(segments[0].at(-1)!, 10, 20);
  });

  it('drops infinite and far-off values near an asymptote at the edge', () => {
    const segments = sampleSegments((x) => 12 / x, [0, 10], [0, 25], 101);
    expect(segments.map((s) => s.length)).toEqual([98]);
    expectPoint(segments[0][0], 0.3, 40);
    expectPoint(segments[0].at(-1)!, 10, 1.2);
  });

  it('splits the curve where the function is undefined', () => {
    const segments = sampleSegments((x) => 1 / (x - 5), [0, 10], [-10, 10], 101);
    expect(segments.map((s) => s.length)).toEqual([50, 50]);
    expectPoint(segments[0][0], 0, -0.2);
    expectPoint(segments[0].at(-1)!, 4.9, -10);
    expectPoint(segments[1][0], 5.1, 10);
    expectPoint(segments[1].at(-1)!, 10, 0.2);
  });

  it('splits the curve at a jump across an asymptote even with no sample on it', () => {
    const segments = sampleSegments((x) => 1 / (x - 5), [0, 10], [-10, 10], 100);
    expect(segments.map((s) => s.length)).toEqual([50, 50]);
    expectPoint(segments[0][0], 0, -0.2);
    expectPoint(segments[0].at(-1)!, 4.949495, -19.8);
    expectPoint(segments[1][0], 5.050505, 19.8);
    expectPoint(segments[1].at(-1)!, 10, 0.2);
  });

  it('extends a segment that ends inside the plot next to a dropped sample to the edge', () => {
    // y = 1/x at 375 px: 127 samples, the first kept one is (0.079, 12.6), mid-plot.
    const [segment] = sampleSegments((x) => 1 / x, [0, 10], [0, 25], 127);
    const [x0, y0] = segment[0];
    expect(Number.isFinite(y0)).toBe(true);
    expect(y0).toBeGreaterThan(25); // it leaves through the top edge
    expect(y0).toBeLessThan(26);
    expect(x0).toBeGreaterThan(0.038);
    expect(x0).toBeLessThan(0.0401);
    expect(segment[1][0]).toBeCloseTo(10 / 126, 6); // then the first regular sample
  });

  it('extends both ends of a segment that is cut off on both sides', () => {
    // Undefined outside 2…8, and the values there are inside the plot.
    const f = (x: number) => (x > 2 && x < 8 ? 1 / ((x - 2) * (8 - x)) : NaN);
    const segments = sampleSegments(f, [0, 10], [0, 1], 11);
    expect(segments).toHaveLength(1);
    const segment = segments[0];
    // Samples 3…7 are kept; 3 and 7 give 0.2, inside the plot, next to dropped samples.
    expect(segment[0][1]).toBeGreaterThan(1);
    expect(segment.at(-1)![1]).toBeGreaterThan(1);
    expect(segment[0][0]).toBeGreaterThan(2);
    expect(segment.at(-1)![0]).toBeLessThan(8);
    expect(segment).toHaveLength(7);
  });

  it('does not extend a segment whose end is at the edge of the array', () => {
    const [segment] = sampleSegments((x) => x, [0, 10], [-5, 15], 11);
    expect(segment).toHaveLength(11);
  });

  it('never returns empty segments', () => {
    expect(sampleSegments(() => NaN, [0, 10], [0, 10], 50)).toEqual([]);
    const segments = sampleSegments((x) => (x === 5 ? NaN : 1), [0, 10], [0, 10], 11);
    expect(segments.every((s) => s.length > 0)).toBe(true);
    expect(segments.map((s) => s.length)).toEqual([5, 5]);
  });
});
