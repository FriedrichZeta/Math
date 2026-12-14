/** Number formatting for the function grapher's readouts and tables. */
import type { Lang } from '../../../i18n/locales';

/**
 * A number with at most 2 decimal places, trimmed (`2.4`, `20`), with a real minus sign,
 * never `−0`, and a decimal comma in Indonesian. `exact` is false when the value had to be
 * rounded (more than 2 decimal places, allowing for floating-point noise of 1e-9).
 */
export function formatNumber(value: number, lang: Lang): { text: string; exact: boolean } {
  const rounded = Math.round(value * 100) / 100;
  const exact = Math.abs(value - rounded) < 1e-9;
  let text = rounded.toFixed(2).replace(/\.?0+$/, '');
  if (Number(text) === 0) text = '0';
  text = text.replace('-', '−');
  return { text: lang === 'id' ? text.replace('.', ',') : text, exact };
}
