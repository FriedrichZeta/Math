/**
 * Pure logic for the number-line simulation: integer jumps (`number-line`) and
 * fractions (`fraction-line`). No DOM, so it is unit-tested directly.
 */
import type { Lang } from '../../i18n/locales';

export type Operation = '+' | '-';
export type Direction = 'right' | 'left' | 'none';

/** The real minus sign (U+2212), which reads better than a hyphen. */
const MINUS = '−';

/** The word shown after a rounded recurring decimal. The Designer's spec may change it. */
const RECURRING: Record<Lang, string> = { en: 'recurring', id: 'berulang' };

/** The result of starting at `a` and adding or subtracting `b`. */
export function applyMove(a: number, op: Operation, b: number): number {
  return op === '+' ? a + b : a - b;
}

/** Which way the jump goes on the line: adding a positive amount moves right. */
export function moveDirection(op: Operation, b: number): Direction {
  const step = op === '+' ? b : -b;
  if (step > 0) return 'right';
  if (step < 0) return 'left';
  return 'none';
}

/** An integer with a real minus sign. */
function signed(value: number): string {
  return value < 0 ? `${MINUS}${Math.abs(value)}` : String(Math.abs(value));
}

/**
 * The equation readout, e.g. `−3 + 5 = 2` or `3 − (−4) = 7`. A negative second number
 * goes in brackets. Integers look the same in every language, so `lang` is unused for now.
 */
export function formatEquation(a: number, op: Operation, b: number, result: number, _lang: Lang): string {
  const second = b < 0 ? `(${signed(b)})` : signed(b);
  const operator = op === '+' ? '+' : MINUS;
  return `${signed(a)} ${operator} ${second} = ${signed(result)}`;
}

/** Highest common factor of two whole numbers; gcd(0, n) is n. */
export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

/** The fraction n/d in simplest form, as [top, bottom]. Zero is [0, 1]. */
export function simplify(n: number, d: number): [number, number] {
  const g = gcd(n, d);
  return [n / g, d / g];
}

/** How many times `factor` divides `value`. */
function countFactor(value: number, factor: number): number {
  let count = 0;
  while (value % factor === 0) {
    value /= factor;
    count++;
  }
  return count;
}

/** True when n/d is a terminating decimal: its simplest denominator has only the prime factors 2 and 5. */
export function terminates(n: number, d: number): boolean {
  const [, bottom] = simplify(n, d);
  return bottom / 2 ** countFactor(bottom, 2) / 5 ** countFactor(bottom, 5) === 1;
}

/** A decimal in the language's style: a point in English, a comma in Indonesian. */
function localDecimal(text: string, lang: Lang): string {
  return lang === 'id' ? text.replace('.', ',') : text;
}

/**
 * The fraction readout, built in this order:
 * 1. `n/d`;
 * 2. `= n'/d'` if it simplifies and the simplest denominator is not 1;
 * 3. `= k` if n is a multiple of d, and stop;
 * 4. `= w r/d'` (a mixed number) if the simplest fraction is more than 1;
 * 5. the decimal: exact if it terminates, else `≈` and 3 decimal places plus "recurring".
 *
 * Examples: `3/4 = 0.75`, `6/4 = 3/2 = 1 1/2 = 1.5`, `10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)`.
 */
export function fractionReadout(n: number, d: number, lang: Lang): string {
  const parts = [`${n}/${d}`];
  const [top, bottom] = simplify(n, d);
  if (bottom !== 1 && top !== n) parts.push(`= ${top}/${bottom}`);
  if (bottom === 1) {
    parts.push(`= ${top}`);
    return parts.join(' ');
  }
  if (top > bottom) parts.push(`= ${Math.floor(top / bottom)} ${top % bottom}/${bottom}`);

  if (terminates(top, bottom)) {
    // 1/(2^a·5^b) has exactly max(a, b) decimal places.
    const places = Math.max(countFactor(bottom, 2), countFactor(bottom, 5));
    parts.push(`= ${localDecimal((top / bottom).toFixed(places), lang)}`);
  } else {
    parts.push(`≈ ${localDecimal((top / bottom).toFixed(3), lang)} (${RECURRING[lang]})`);
  }
  return parts.join(' ');
}
