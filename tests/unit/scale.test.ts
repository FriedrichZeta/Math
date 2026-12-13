import { describe, expect, it } from 'vitest';
import { createScale } from '../../src/lib/chart/scale';

describe('createScale', () => {
  it('maps a domain onto a pixel range', () => {
    const s = createScale([0, 10], [0, 200]);
    expect(s.map(5)).toBe(100);
    expect(s.map(0)).toBe(0);
  });

  it('supports an inverted range (SVG y grows downwards)', () => {
    const y = createScale([-50, 50], [100, 0]);
    expect(y.map(50)).toBe(0);
    expect(y.map(-50)).toBe(100);
    expect(y.map(0)).toBe(50);
  });

  it('inverts pixels back to values', () => {
    const s = createScale([0, 10], [20, 220]);
    expect(s.invert(120)).toBe(5);
  });
});
