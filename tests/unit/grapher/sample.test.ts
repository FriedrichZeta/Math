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

  it('never returns empty segments', () => {
    expect(sampleSegments(() => NaN, [0, 10], [0, 10], 50)).toEqual([]);
    const segments = sampleSegments((x) => (x === 5 ? NaN : 1), [0, 10], [0, 10], 11);
    expect(segments.every((s) => s.length > 0)).toBe(true);
    expect(segments.map((s) => s.length)).toEqual([5, 5]);
  });
});
