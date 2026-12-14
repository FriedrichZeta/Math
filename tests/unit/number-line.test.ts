import { describe, expect, it } from 'vitest';
import {
  applyMove,
  formatEquation,
  fractionReadout,
  gcd,
  moveDirection,
  simplify,
  terminates,
} from '../../src/lib/math/number-line';

describe('applyMove', () => {
  it('adds or subtracts the second number', () => {
    expect(applyMove(-3, '+', 5)).toBe(2);
    expect(applyMove(3, '-', -4)).toBe(7);
    expect(applyMove(4, '+', -9)).toBe(-5);
  });

  it('reaches both ends of the axis', () => {
    expect(applyMove(-10, '-', 10)).toBe(-20);
    expect(applyMove(10, '+', 10)).toBe(20);
  });
});

describe('moveDirection', () => {
  it('is right when the move adds a positive amount', () => {
    expect(moveDirection('+', 5)).toBe('right');
    expect(moveDirection('-', -4)).toBe('right');
  });

  it('is left when the move adds a negative amount', () => {
    expect(moveDirection('+', -4)).toBe('left');
    expect(moveDirection('-', 5)).toBe('left');
  });

  it('is none for a move of zero', () => {
    expect(moveDirection('+', 0)).toBe('none');
    expect(moveDirection('-', 0)).toBe('none');
  });
});

describe('formatEquation', () => {
  it('uses a real minus sign (U+2212) for signs and for subtracting', () => {
    expect(formatEquation(-3, '+', 5, 2, 'en')).toBe('−3 + 5 = 2');
    expect(formatEquation(-10, '-', 10, -20, 'en')).toBe('−10 − 10 = −20');
    expect(formatEquation(-3, '+', 5, 2, 'en')).not.toContain('-');
  });

  it('puts a negative second number in brackets', () => {
    expect(formatEquation(3, '-', -4, 7, 'en')).toBe('3 − (−4) = 7');
    expect(formatEquation(4, '+', -9, -5, 'en')).toBe('4 + (−9) = −5');
  });

  it('writes zero without a sign', () => {
    expect(formatEquation(3, '-', 0, 3, 'en')).toBe('3 − 0 = 3');
    expect(formatEquation(-2, '+', 2, 0, 'en')).toBe('−2 + 2 = 0');
  });

  it('is the same in Indonesian, as integers have no decimal separator', () => {
    expect(formatEquation(3, '-', -4, 7, 'id')).toBe('3 − (−4) = 7');
  });
});

describe('gcd', () => {
  it('finds the highest common factor', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(84, 360)).toBe(12);
    expect(gcd(7, 12)).toBe(1);
  });

  it('treats zero as divisible by everything', () => {
    expect(gcd(0, 5)).toBe(5);
    expect(gcd(5, 0)).toBe(5);
  });
});

describe('simplify', () => {
  it('divides the top and the bottom by their HCF', () => {
    expect(simplify(6, 4)).toEqual([3, 2]);
    expect(simplify(18, 24)).toEqual([3, 4]);
    expect(simplify(8, 4)).toEqual([2, 1]);
  });

  it('leaves a fraction in simplest form unchanged', () => {
    expect(simplify(3, 4)).toEqual([3, 4]);
  });

  it('writes zero as 0/1', () => {
    expect(simplify(0, 5)).toEqual([0, 1]);
  });
});

describe('terminates', () => {
  it('is true when the simplest denominator has only the prime factors 2 and 5', () => {
    expect(terminates(7, 40)).toBe(true);
    expect(terminates(3, 8)).toBe(true);
    expect(terminates(0, 7)).toBe(true);
  });

  it('is false when the simplest denominator has another prime factor', () => {
    expect(terminates(5, 12)).toBe(false);
    expect(terminates(1, 3)).toBe(false);
  });

  it('simplifies first', () => {
    expect(terminates(6, 3)).toBe(true);
    expect(terminates(3, 12)).toBe(true);
  });
});

describe('fractionReadout', () => {
  it.each([
    [3, 4, '3/4 = 0.75'],
    [6, 4, '6/4 = 3/2 = 1 1/2 = 1.5'],
    [8, 4, '8/4 = 2'],
    [0, 5, '0/5 = 0'],
    [1, 3, '1/3 ≈ 0.333 (recurring)'],
    [10, 6, '10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)'],
    [3, 8, '3/8 = 0.375'],
    [7, 12, '7/12 ≈ 0.583 (recurring)'],
  ])('reads %i/%i in English', (n, d, expected) => {
    expect(fractionReadout(n, d, 'en')).toBe(expected);
  });

  it.each([
    [6, 4, '6/4 = 3/2 = 1 1/2 = 1,5'],
    [1, 3, '1/3 ≈ 0,333 (berulang)'],
    [3, 4, '3/4 = 0,75'],
    [8, 4, '8/4 = 2'],
  ])('reads %i/%i in Indonesian, with a decimal comma', (n, d, expected) => {
    expect(fractionReadout(n, d, 'id')).toBe(expected);
  });

  it('handles every fraction the simulation can show', () => {
    for (let d = 1; d <= 12; d++) {
      for (let n = 0; n <= 3 * d; n++) {
        const text = fractionReadout(n, d, 'en');
        expect(text.startsWith(`${n}/${d} `)).toBe(true);
        const last = text.split(/ [=≈] /).pop()!.replace(' (recurring)', '');
        // The final value is the decimal (or the whole number), close to n/d.
        expect(Math.abs(Number(last) - n / d)).toBeLessThan(0.0005);
        // An exact decimal never needs more than 3 places when d ≤ 12.
        if (!text.includes('≈')) expect(last.split('.')[1]?.length ?? 0).toBeLessThanOrEqual(3);
      }
    }
  });
});
