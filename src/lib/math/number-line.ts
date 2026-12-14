/**
 * Pure logic for the number-line simulation: integer jumps (`number-line`) and
 * fractions (`fraction-line`). No DOM, so it is unit-tested directly. The wording comes
 * from the `numberLine` section of the dictionaries (docs/curriculum/batch-1-number-line-ui-spec.md).
 */
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';

export type Operation = '+' | '-';
export type Direction = 'right' | 'left' | 'none';

/** The real minus sign (U+2212), which reads better than a hyphen. */
const MINUS = '−';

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

/** An integer with a real minus sign, never `−0`. */
export function formatInteger(value: number): string {
  return value < 0 ? `${MINUS}${Math.abs(value)}` : String(Math.abs(value));
}

/**
 * The equation readout, e.g. `−3 + 5 = 2` or `3 − (−4) = 7`. A negative second number
 * goes in brackets. Integers look the same in every language, so `lang` is unused.
 */
export function formatEquation(a: number, op: Operation, b: number, result: number, _lang: Lang): string {
  const second = b < 0 ? `(${formatInteger(b)})` : formatInteger(b);
  const operator = op === '+' ? '+' : MINUS;
  return `${formatInteger(a)} ${operator} ${second} = ${formatInteger(result)}`;
}

/** The sentence under the equation, e.g. "Adding 5 means moving 5 to the right." */
export function explainMove(op: Operation, b: number, lang: Lang): string {
  const text = t(lang).numberLine;
  const value = formatInteger(b);
  const size = String(Math.abs(b));
  if (b === 0) return op === '+' ? text.explainAddZero : text.explainSubtractZero;
  if (op === '+') return b > 0 ? text.explainAddPositive(value) : text.explainAddNegative(value, size);
  return b > 0 ? text.explainSubtractPositive(value) : text.explainSubtractNegative(value, size);
}

/** The label over the jump arrow: "5 right →", "← 4 left" or "no move". */
export function jumpLabel(op: Operation, b: number, lang: Lang): string {
  const text = t(lang).numberLine;
  const size = String(Math.abs(b));
  const direction = moveDirection(op, b);
  if (direction === 'right') return text.moveRight(size);
  if (direction === 'left') return text.moveLeft(size);
  return text.noMove;
}

/** The SVG's accessible name in the integer mode. */
export function integerDescription(a: number, op: Operation, b: number, lang: Lang): string {
  const text = t(lang).numberLine;
  const size = String(Math.abs(b));
  const direction = moveDirection(op, b);
  const move =
    direction === 'right' ? text.describeRight(size) : direction === 'left' ? text.describeLeft(size) : text.describeStay;
  return text.integerDescription(formatInteger(a), move, formatInteger(applyMove(a, op, b)));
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

/** The value of n/d as text: the whole number, the exact decimal, or the decimal rounded to 3 places. */
function decimalOf(n: number, d: number, lang: Lang): { text: string; exact: boolean } {
  const [top, bottom] = simplify(n, d);
  if (bottom === 1) return { text: String(top), exact: true };
  if (terminates(top, bottom)) {
    // 1/(2^a·5^b) has exactly max(a, b) decimal places.
    const places = Math.max(countFactor(bottom, 2), countFactor(bottom, 5));
    return { text: localDecimal((top / bottom).toFixed(places), lang), exact: true };
  }
  return { text: localDecimal((top / bottom).toFixed(3), lang), exact: false };
}

/**
 * The fraction readout in parts, so it can wrap only between them:
 * 1. `n/d`;
 * 2. `= n'/d'` if it simplifies and the simplest denominator is not 1;
 * 3. `= k` if n is a multiple of d, and stop;
 * 4. `= w r/d'` (a mixed number) if the simplest fraction is more than 1;
 * 5. the decimal: exact if it terminates, else `≈`, 3 decimal places and "(recurring)".
 */
export function fractionReadoutParts(n: number, d: number, lang: Lang): string[] {
  const parts = [`${n}/${d}`];
  const [top, bottom] = simplify(n, d);
  if (bottom !== 1 && top !== n) parts.push(`= ${top}/${bottom}`);
  if (bottom === 1) return [...parts, `= ${top}`];
  if (top > bottom) parts.push(`= ${Math.floor(top / bottom)} ${top % bottom}/${bottom}`);
  const decimal = decimalOf(n, d, lang);
  parts.push(decimal.exact ? `= ${decimal.text}` : `≈ ${decimal.text} (${t(lang).numberLine.recurring})`);
  return parts;
}

/** The whole readout, e.g. `6/4 = 3/2 = 1 1/2 = 1.5` or `10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)`. */
export function fractionReadout(n: number, d: number, lang: Lang): string {
  return fractionReadoutParts(n, d, lang).join(' ');
}

/** The value of n/d inside a sentence: `2`, `0.75` or `about 0.333`. */
export function fractionValue(n: number, d: number, lang: Lang): string {
  const decimal = decimalOf(n, d, lang);
  return decimal.exact ? decimal.text : t(lang).numberLine.about(decimal.text);
}

/** The caption under the fraction readout, e.g. "3 steps of 1/4 from 0." */
export function stepsCaption(n: number, d: number, lang: Lang): string {
  const text = t(lang).numberLine;
  return n === 0 ? text.noSteps : text.steps(n, d === 1 ? '1' : `1/${d}`);
}

/** The SVG's accessible name in the fraction mode. */
export function fractionDescription(n: number, d: number, lang: Lang): string {
  const text = t(lang).numberLine;
  const value = fractionValue(n, d, lang);
  return d === 1
    ? text.fractionDescriptionWholes(String(n), value)
    : text.fractionDescription(String(d), String(n), value);
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
/** Rounds drawing coordinates so the SVG markup stays short. */
const r2 = (value: number) => Math.round(value * 100) / 100;

/**
 * The jump arrow from x = xs to x = xr (SVG pixels, axis at y = 44): a curve rising from
 * the top of the start ring and coming down onto the result, and a filled arrowhead
 * (tip first) pointing along the end of the curve.
 */
export function jump(xs: number, xr: number): { path: string; head: [number, number][] } {
  const mid = (xs + xr) / 2;
  const hp = clamp(0.4 * Math.abs(xr - xs), 8, 24);
  const tip: [number, number] = [xr, 37];
  const tx = xr - mid;
  const ty = 2 * hp;
  const length = Math.hypot(tx, ty);
  const [ux, uy] = [tx / length, ty / length];
  const base = [tip[0] - 8 * ux, tip[1] - 8 * uy];
  const corner = (side: 1 | -1): [number, number] => [r2(base[0] + side * 4 * -uy), r2(base[1] + side * 4 * ux)];
  return {
    path: `M ${r2(xs)} 36 Q ${r2(mid)} ${r2(36 - 2 * hp)} ${r2(xr)} 37`,
    head: [[r2(tip[0]), tip[1]], corner(1), corner(-1)],
  };
}

/** One hop of the fraction mode, from x0 to x1 on the axis (y = 28), `hh` px high. */
export function hopPath(x0: number, x1: number, hh: number): string {
  return `M ${r2(x0)} 28 Q ${r2((x0 + x1) / 2)} ${r2(28 - 2 * hh)} ${r2(x1)} 28`;
}
