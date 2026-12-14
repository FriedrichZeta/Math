/**
 * The `proportion-grapher` preset: direct proportion y = kx and inverse proportion y = k/x,
 * with a trace point whose readout shows that y ÷ x (direct) or x × y (inverse) equals k.
 */
import type { Lang } from '../../../i18n/locales';
import { simplify } from '../number-line';
import { formatNumber } from './format';
import type { GrapherPreset, Param, Values } from './types';

type Relationship = 'direct' | 'inverse';

/**
 * Sentences of this preset. TEMPORARY: phase 2 moves them to the i18n
 * `grapher.proportion` section with the Designer's final wording.
 */
const WORDS: Record<
  Lang,
  { caption: Record<Relationship, string>; description: Record<Relationship, (formula: string, point: string) => string> }
> = {
  en: {
    caption: {
      direct: 'Direct proportion: y ÷ x is the same at every point.',
      inverse: 'Inverse proportion: x × y is the same at every point.',
    },
    description: {
      direct: (formula, point) =>
        `Graph of ${formula} for x from 0 to 10: a straight line through the origin. The point is at ${point}.`,
      inverse: (formula, point) =>
        `Graph of ${formula} for x from 0 to 10: a curve that falls steeply and then levels off, never touching the axes. The point is at ${point}.`,
    },
  },
  id: {
    caption: {
      direct: 'Perbandingan senilai: y ÷ x sama di setiap titik.',
      inverse: 'Perbandingan berbalik nilai: x × y sama di setiap titik.',
    },
    description: {
      direct: (formula, point) =>
        `Grafik ${formula} untuk x dari 0 sampai 10: garis lurus melalui titik asal. Titiknya di ${point}.`,
      inverse: (formula, point) =>
        `Grafik ${formula} untuk x dari 0 sampai 10: kurva yang turun tajam lalu melandai, tanpa pernah menyentuh sumbu. Titiknya di ${point}.`,
    },
  },
};

const K_DIRECT = { kind: 'slider', id: 'kDirect', min: 0.5, max: 2.5, step: 0.5, default: 2 } as const;
const K_INVERSE = { kind: 'slider', id: 'kInverse', min: 1, max: 25, step: 1, default: 12 } as const;
const RELATIONSHIP = { kind: 'choice', id: 'relationship', options: ['direct', 'inverse'], default: 'direct' } as const;
const TRACE = { kind: 'slider', id: 'x', min: 1, max: 10, step: 1, default: 4 } as const;
const TABLE_XS = [1, 2, 3, 4, 5, 6];

const ticks = (values: number[]) => values.map((value) => ({ value, label: String(value) }));

/** The current relationship and its own k (each relationship remembers its k). */
function state(values: Values): { relationship: Relationship; k: number; x: number } {
  const relationship: Relationship = values.relationship === 'inverse' ? 'inverse' : 'direct';
  const k = Number(relationship === 'direct' ? values.kDirect : values.kInverse);
  return { relationship, k, x: Number(values.x) };
}

const yAt = (relationship: Relationship, k: number, x: number) => (relationship === 'direct' ? k * x : k / x);

/**
 * y for the readout: the exact decimal when it has at most 2 places; otherwise the
 * simplest fraction, alone (`short`) or with its rounded value (`long`, `12/7 ≈ 1.71`).
 */
function yText(relationship: Relationship, k: number, x: number, lang: Lang): { short: string; long: string } {
  const y = formatNumber(yAt(relationship, k, x), lang);
  if (y.exact) return { short: y.text, long: y.text };
  const [top, bottom] = simplify(k, x);
  const fraction = `${top}/${bottom}`;
  return { short: fraction, long: `${fraction} ≈ ${y.text}` };
}

/** A point `(x, y)`; Indonesian separates the coordinates with `; ` because of the decimal comma. */
const point = (x: string, y: string, lang: Lang) => `(${x}${lang === 'id' ? ';' : ','} ${y})`;

function formula(relationship: Relationship, k: number, lang: Lang): string {
  const kText = formatNumber(k, lang).text;
  if (relationship === 'inverse') return `y = ${kText}/x`;
  return k === 1 ? 'y = x' : `y = ${kText}x`;
}

export const proportion: GrapherPreset = {
  x: { min: 0, max: 10, ticks: ticks([0, 2, 4, 6, 8, 10]) },
  y: { min: 0, max: 25, ticks: ticks([0, 5, 10, 15, 20, 25]) },
  defaults: { relationship: 'direct', kDirect: K_DIRECT.default, kInverse: K_INVERSE.default, x: TRACE.default },
  trace: TRACE,

  params(values): Param[] {
    return [RELATIONSHIP, state(values).relationship === 'direct' ? K_DIRECT : K_INVERSE];
  },

  curves(values) {
    const { relationship, k } = state(values);
    return [{ id: relationship, f: (x: number) => yAt(relationship, k, x), domain: [0, 10], role: 'primary' }];
  },

  readout(values, lang) {
    const { relationship, k, x } = state(values);
    const xText = formatNumber(x, lang).text;
    const kText = formatNumber(k, lang).text;
    const y = yText(relationship, k, x, lang);
    return {
      formula: formula(relationship, k, lang),
      trace: point(xText, y.long, lang),
      invariant:
        relationship === 'direct' ? `y ÷ x = ${y.short} ÷ ${xText} = ${kText}` : `x × y = ${xText} × ${y.short} = ${kText}`,
      caption: WORDS[lang].caption[relationship],
    };
  },

  table(values, lang) {
    const { relationship, k } = state(values);
    return {
      xs: TABLE_XS,
      ys: TABLE_XS.map((x) => {
        const y = formatNumber(yAt(relationship, k, x), lang);
        return y.exact ? y.text : `≈ ${y.text}`;
      }),
    };
  },

  description(values, lang) {
    const { relationship } = state(values);
    const readout = proportion.readout(values, lang);
    return WORDS[lang].description[relationship](readout.formula, readout.trace);
  },
};
