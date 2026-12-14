import { describe, expect, it } from 'vitest';
import { formatNumber } from '../../../src/lib/math/grapher/format';

describe('formatNumber', () => {
  it.each([
    [2.4, 'en', '2.4', true],
    [20, 'en', '20', true],
    [2.5, 'id', '2,5', true],
    [-0.5, 'en', '−0.5', true],
    [0.1 + 0.2, 'en', '0.3', true],
    [12 / 7, 'en', '1.71', false],
    [4 / 3, 'id', '1,33', false],
    [-0.001, 'en', '0', false],
    [-0, 'en', '0', true],
    [8.25, 'en', '8.25', true],
    [25 / 3, 'en', '8.33', false],
  ] as const)('formats %d (%s) as %s', (value, lang, text, exact) => {
    expect(formatNumber(value, lang)).toEqual({ text, exact });
  });
});
