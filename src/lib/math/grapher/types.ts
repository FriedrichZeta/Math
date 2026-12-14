/**
 * The contract between the function grapher and its presets. A preset describes a family
 * of functions (controls, curves, axes, readout, table); the component draws any preset
 * from this description alone, so adding a preset needs no change to the component.
 */
import type { Lang } from '../../../i18n/locales';

export type SliderParam = { kind: 'slider'; id: string; min: number; max: number; step: number; default: number };
export type ChoiceParam = { kind: 'choice'; id: string; options: readonly string[]; default: string };
export type Param = SliderParam | ChoiceParam;
/** Current control values by parameter id, including the trace x. */
export type Values = Record<string, number | string>;

export interface Axis {
  min: number;
  max: number;
  /** Tick positions with their labels, so a preset can label ticks as text (e.g. `π/2`). */
  ticks: { value: number; label: string }[];
}

export interface Curve {
  id: string;
  f: (x: number) => number;
  domain: [number, number];
  role: 'primary' | 'secondary';
}

export interface Readout {
  /** `data-readout`: the formula with the current values. */
  formula: string;
  /** `data-trace`: the trace point. */
  trace: string;
  /** `data-invariant`: one preset-specific line. */
  invariant?: string;
  /** `data-caption`: an optional sentence under the readout. */
  caption?: string;
}

export interface GrapherText {
  title: string;
  instructions: string;
  labels: Record<string, string>;
}

export interface GrapherPreset {
  x: Axis;
  y: Axis;
  /** The visible controls; they may depend on a choice (a slider swapped per option). */
  params(values: Values): Param[];
  /** Starting values of every parameter, including the trace x. */
  defaults: Values;
  /** The slider that moves the trace point along the primary curve. */
  trace: SliderParam;
  curves(values: Values): Curve[];
  readout(values: Values, lang: Lang): Readout;
  table?(values: Values, lang: Lang): { xs: number[]; ys: string[] };
  /** The plot's accessible description. */
  description(values: Values, lang: Lang): string;
  /**
   * The preset's own words: card title, instructions, and a label for every control,
   * keyed by parameter id and, for a choice's options, by `${id}.${option}`.
   * Shared words (Reset, Point x, axis names) come from the i18n `grapher` section.
   */
  text(lang: Lang): GrapherText;
  // Later presets add optional fields, drawn when present:
  // references?(values): …; points?(values): …; region?(values): …; equalScale?: boolean
}
