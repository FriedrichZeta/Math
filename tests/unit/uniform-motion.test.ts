import { describe, expect, it } from 'vitest';
import { T_MAX, TRACK, endTime, formatQuantity, positionAt } from '../../src/lib/physics/uniform-motion';

describe('positionAt', () => {
  it('applies x = x0 + v·t', () => {
    expect(positionAt(5, 2, 3)).toBe(11);
    expect(positionAt(8, -2, 4)).toBe(0);
    expect(positionAt(-3, 0, 7)).toBe(-3);
  });
});

describe('endTime', () => {
  it('uses the full 10 s when the car stays on the track', () => {
    expect(T_MAX).toBe(10);
    expect(endTime(0, 2)).toBe(10);
  });

  it('stops when the car reaches the right edge', () => {
    expect(TRACK.max).toBe(50);
    expect(endTime(20, 10)).toBeCloseTo(3);
  });

  it('stops when the car reaches the left edge', () => {
    expect(TRACK.min).toBe(-50);
    expect(endTime(-20, -6)).toBeCloseTo(5);
  });

  it('runs the full time when the car does not move', () => {
    expect(endTime(50, 0)).toBe(10);
  });

  it('is 0 when the car starts at an edge moving outwards', () => {
    expect(endTime(50, 1)).toBe(0);
    expect(endTime(-50, -1)).toBe(0);
  });
});

describe('formatQuantity', () => {
  it('uses one decimal by default and a real minus sign', () => {
    expect(formatQuantity(11)).toBe('11.0');
    expect(formatQuantity(-2.5)).toBe('−2.5');
  });

  it('never shows negative zero', () => {
    expect(formatQuantity(-0.04)).toBe('0.0');
    expect(formatQuantity(-0)).toBe('0.0');
  });

  it('supports other precisions', () => {
    expect(formatQuantity(2, 0)).toBe('2');
    expect(formatQuantity(1.25, 2)).toBe('1.25');
  });
});

describe('formatQuantity in Indonesian', () => {
  it('uses a decimal comma', () => {
    expect(formatQuantity(2, 1, 'id')).toBe('2,0');
    expect(formatQuantity(-10, 1, 'id')).toBe('−10,0');
    expect(formatQuantity(20, 0, 'id')).toBe('20');
  });

  it('never shows minus zero', () => {
    expect(formatQuantity(-0.04, 1, 'id')).toBe('0,0');
  });
});
