/**
 * Pieces every simulation card shares: the card itself (header, controls, actions), the
 * figure-size hook, the hydration flag, the segmented radio control and the common classes.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import type { Lang } from '../../i18n/locales';

export const AXIS = 'stroke-slate-500 dark:stroke-slate-400';
export const BRAND_STROKE = 'stroke-brand-600 dark:stroke-brand-500';
export const POINT = 'fill-brand-600 stroke-white dark:fill-brand-500 dark:stroke-slate-950';
export const SECONDARY_BUTTON =
  'rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800';
export const READOUT = 'font-mono text-sm text-slate-800 tabular-nums sm:text-base dark:text-slate-100';
export const CAPTION = 'mt-1 text-sm text-slate-600 dark:text-slate-300';

/** Drawing size before the figure has been measured (server render, first client render). */
const DEFAULT_SIZE = { width: 640, height: 320 };
const MIN_WIDTH = 280;

export interface FigureSize {
  width: number;
  height: number;
}

/**
 * Size of the figure in CSS pixels, so an SVG is drawn 1:1 and stays crisp at any width.
 * The figure's height must come from CSS (fixed or from its content), so measuring it
 * never moves the page. Figures with a content height may ignore `height`.
 */
export function useFigureSize(): [RefObject<HTMLDivElement | null>, FigureSize] {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<FigureSize>(DEFAULT_SIZE);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.max(MIN_WIDTH, Math.round(entry.contentRect.width));
      const height = Math.round(entry.contentRect.height) || DEFAULT_SIZE.height;
      setSize((old) => (old.width === width && old.height === height ? old : { width, height }));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

/** False on the server and in the first client render; true once hydrated. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** The card: root with `data-simulation` and `lang`, header, controls grid and actions. */
export function SimCard(props: {
  name: string;
  lang: Lang;
  title: string;
  instructions: string;
  gridClass: string;
  controls: ReactNode;
  actions: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-simulation={props.name}
      lang={props.lang}
      className="not-prose my-8 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-800"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-slate-900 dark:text-white">{props.title}</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">{props.instructions}</p>
      </div>
      <div className={`mt-4 grid gap-4 ${props.gridClass}`}>{props.controls}</div>
      <div className="mt-4 flex gap-2">{props.actions}</div>
      {props.children}
    </div>
  );
}

/** The secondary Reset button, usable once hydrated. */
export function ResetButton({ label, mounted, onReset }: { label: string; mounted: boolean; onReset: () => void }) {
  return (
    <button type="button" disabled={!mounted} onClick={onReset} className={SECONDARY_BUTTON}>
      {label}
    </button>
  );
}

/**
 * A native radio group drawn as joined segments: one Tab stop, arrows move and select.
 * Each segment's visible text is its accessible name, so speech input can say what it sees.
 */
export function SegmentedControl<T extends string>(props: {
  legend: string;
  name: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <fieldset className={`m-0 min-w-0 border-0 p-0 ${props.className ?? ''}`}>
      <legend className="p-0 text-sm font-medium text-slate-700 dark:text-slate-200">{props.legend}</legend>
      <div className="mt-2 inline-flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
        {props.options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name={props.name}
              value={option.value}
              checked={props.value === option.value}
              onChange={() => props.onChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex h-11 items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-slate-700 peer-checked:bg-brand-600 peer-checked:text-white peer-checked:hover:bg-brand-600 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600 hover:bg-slate-50 dark:text-slate-200 dark:peer-checked:bg-brand-500 dark:peer-checked:text-slate-950 dark:peer-checked:hover:bg-brand-500 dark:peer-focus-visible:outline-brand-400 dark:hover:bg-slate-800">
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
