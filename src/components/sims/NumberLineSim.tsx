import { Fragment, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createScale } from '../../lib/chart/scale';
import {
  applyMove,
  explainMove,
  formatEquation,
  formatInteger,
  fractionDescription,
  fractionReadoutParts,
  hopPath,
  integerDescription,
  jump,
  jumpLabel,
  stepsCaption,
  type Operation,
} from '../../lib/math/number-line';
import SimSlider from './SimSlider';
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';

/**
 * The number line, in two modes (docs/curriculum/batch-1-number-line-ui-spec.md):
 * - `integers` (`number-line`): a jump from a start number, adding or subtracting b;
 * - `fractions` (`fraction-line`): n steps of 1/d from 0.
 * Nothing animates: the picture redraws as the values change.
 */
export default function NumberLineSim({ lang, mode }: { lang: Lang; mode: 'integers' | 'fractions' }) {
  return mode === 'integers' ? <IntegerLine lang={lang} /> : <FractionLine lang={lang} />;
}

const INTEGER_DEFAULTS = { a: -3, op: '+' as Operation, b: 5 };
const FRACTION_DEFAULTS = { d: 4, n: 3 };
/** Space between the axis ends and the SVG edges, in pixels. */
const PAD = 16;
/** Drawing width before the figure has been measured (server render, first client render). */
const DEFAULT_WIDTH = 640;
const MIN_WIDTH = 280;

const AXIS = 'stroke-slate-500 dark:stroke-slate-400';
const BRAND_STROKE = 'stroke-brand-600 dark:stroke-brand-500';
const POINT = 'fill-brand-600 stroke-white dark:fill-brand-500 dark:stroke-slate-950';
const TICK_LABEL = 'absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs leading-5 text-slate-500 dark:text-slate-400';
const SECONDARY_BUTTON =
  'rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800';
const READOUT = 'font-mono text-sm text-slate-800 tabular-nums sm:text-base dark:text-slate-100';
const CAPTION = 'mt-1 text-sm text-slate-600 dark:text-slate-300';

/**
 * Width of the figure in CSS pixels, so the SVG is drawn 1:1 and ticks stay crisp at
 * any width. The SVG height is fixed, so measuring causes no layout shift.
 */
function useFigureWidth(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(DEFAULT_WIDTH);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.max(MIN_WIDTH, Math.round(entry.contentRect.width)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/** Card, header, controls, Reset, figure and readout: the layout both modes share. */
function Card(props: {
  name: 'number-line' | 'fraction-line';
  lang: Lang;
  title: string;
  instructions: string;
  gridClass: string;
  controls: ReactNode;
  resetLabel: string;
  onReset: () => void;
  mounted: boolean;
  figure: ReactNode;
  readout: ReactNode;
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
      <div className="mt-4 flex gap-2">
        <button type="button" disabled={!props.mounted} onClick={props.onReset} className={SECONDARY_BUTTON}>
          {props.resetLabel}
        </button>
      </div>
      {props.figure}
      <div aria-live="polite" className="mt-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900">
        {props.readout}
      </div>
    </div>
  );
}

/** Horizontal position of an SVG x coordinate as a CSS percentage of the figure. */
const percent = (x: number, width: number) => `${(x / width) * 100}%`;

function IntegerLine({ lang }: { lang: Lang }) {
  const text = t(lang).numberLine;
  const mounted = useMounted();
  const ids = { a: useId(), b: useId(), group: useId() };
  const [a, setA] = useState(INTEGER_DEFAULTS.a);
  const [op, setOp] = useState<Operation>(INTEGER_DEFAULTS.op);
  const [b, setB] = useState(INTEGER_DEFAULTS.b);
  const [figureRef, width] = useFigureWidth();

  const reset = () => {
    setA(INTEGER_DEFAULTS.a);
    setOp(INTEGER_DEFAULTS.op);
    setB(INTEGER_DEFAULTS.b);
  };

  const result = applyMove(a, op, b);
  const H = 56;
  const x = createScale([-20, 20], [PAD, width - PAD]).map;
  const xs = x(a);
  const xr = x(result);
  const arrow = b !== 0 ? jump(xs, xr) : null;
  const pct = (value: number) => percent(value, width);
  const ticks = Array.from({ length: 41 }, (_, i) => i - 20);

  const options: { value: Operation; label: string }[] = [
    { value: '+', label: `+ ${text.add}` },
    { value: '-', label: `− ${text.subtract}` },
  ];

  return (
    <Card
      name="number-line"
      lang={lang}
      title={text.integersTitle}
      instructions={text.integersInstructions}
      gridClass="sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      mounted={mounted}
      resetLabel={text.reset}
      onReset={reset}
      controls={
        <>
          <SimSlider
            id={ids.a}
            label={text.startNumber}
            min={-10}
            max={10}
            step={1}
            value={a}
            display={formatInteger(a)}
            valueText={formatInteger(a)}
            onChange={setA}
          />
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="p-0 text-sm font-medium text-slate-700 dark:text-slate-200">{text.operation}</legend>
            <div className="mt-2 inline-flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700">
              {options.map((option) => (
                <label key={option.value} className="cursor-pointer">
                  <input
                    type="radio"
                    name={ids.group}
                    value={option.value}
                    checked={op === option.value}
                    onChange={() => setOp(option.value)}
                    className="peer sr-only"
                  />
                  {/* The visible text is the accessible name, so speech input can say what it sees. */}
                  <span className="flex h-11 items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-slate-700 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600 hover:bg-slate-50 dark:text-slate-200 dark:peer-checked:bg-brand-500 dark:peer-checked:text-slate-950 dark:peer-focus-visible:outline-brand-400 dark:hover:bg-slate-800">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <SimSlider
            id={ids.b}
            label={text.secondNumber}
            min={-10}
            max={10}
            step={1}
            value={b}
            display={formatInteger(b)}
            valueText={formatInteger(b)}
            onChange={setB}
          />
        </>
      }
      figure={
        <div ref={figureRef} className="relative mt-5">
          {/* Row A: the jump label. HTML, so it keeps a readable size at any width. */}
          <div className="relative h-5" aria-hidden="true">
            <span
              className="absolute top-0 -translate-x-1/2 text-xs leading-5 font-medium whitespace-nowrap text-brand-700 dark:text-brand-300"
              style={{ left: `clamp(3rem, ${pct(arrow ? (xs + xr) / 2 : xs)}, calc(100% - 3rem))` }}
            >
              {jumpLabel(op, b, lang)}
            </span>
          </div>
          <svg
            viewBox={`0 0 ${width} ${H}`}
            width="100%"
            height={H}
            className="block overflow-visible"
            role="img"
            aria-label={integerDescription(a, op, b, lang)}
          >
            <line x1={x(-20)} x2={x(20)} y1={44} y2={44} className={AXIS} strokeWidth={2} />
            {ticks.map((i) => {
              const [y1, y2, w] = i === 0 ? [36, 52, 2] : i % 5 === 0 ? [38, 50, 2] : [40, 48, 1];
              return <line key={i} x1={x(i)} x2={x(i)} y1={y1} y2={y2} className={AXIS} strokeWidth={w} />;
            })}
            {arrow && (
              <g data-jump>
                <path d={arrow.path} fill="none" strokeWidth={2} strokeLinecap="butt" className={BRAND_STROKE} />
                <polygon points={arrow.head.map((p) => p.join(',')).join(' ')} className="fill-brand-600 dark:fill-brand-500" />
              </g>
            )}
            <circle
              data-start-point
              cx={xs}
              cy={44}
              r={7}
              strokeWidth={2}
              className="fill-white stroke-slate-600 dark:fill-slate-950 dark:stroke-slate-300"
            />
            <circle data-result-point cx={xr} cy={44} r={5} strokeWidth={2} className={POINT} />
          </svg>
          {/* Row B: labels at 0 and every multiple of 5. */}
          <div className="relative h-5" aria-hidden="true">
            {[-20, -15, -10, -5, 0, 5, 10, 15, 20].map((m) => (
              <span key={m} className={TICK_LABEL} style={{ left: pct(x(m)) }}>
                {formatInteger(m)}
              </span>
            ))}
          </div>
          {/* Row C: "start" under the start marker. */}
          <div className="relative h-5" aria-hidden="true">
            <span className={TICK_LABEL} style={{ left: pct(xs) }}>
              {text.start}
            </span>
          </div>
        </div>
      }
      readout={
        <>
          <p data-readout className={READOUT}>
            {formatEquation(a, op, b, result, lang)}
          </p>
          <p data-explanation className={CAPTION}>
            {explainMove(op, b, lang)}
          </p>
        </>
      }
    />
  );
}

function FractionLine({ lang }: { lang: Lang }) {
  const text = t(lang).numberLine;
  const mounted = useMounted();
  const ids = { d: useId(), n: useId() };
  const [d, setD] = useState(FRACTION_DEFAULTS.d);
  const [n, setN] = useState(FRACTION_DEFAULTS.n);
  const [figureRef, width] = useFigureWidth();

  // Keep n, clamped to the new maximum: simple to predict.
  const changeD = (value: number) => {
    setD(value);
    setN((current) => Math.min(current, 3 * value));
  };
  const reset = () => {
    setD(FRACTION_DEFAULTS.d);
    setN(FRACTION_DEFAULTS.n);
  };

  const H = 40;
  const x = createScale([0, 3], [PAD, width - PAD]).map;
  const step = (width - 2 * PAD) / (3 * d);
  const hopHeight = Math.min(12, Math.max(4, 0.5 * step));
  const pct = (value: number) => percent(value, width);
  const point = x(n / d);

  return (
    <Card
      name="fraction-line"
      lang={lang}
      title={text.fractionsTitle}
      instructions={text.fractionsInstructions}
      gridClass="sm:grid-cols-2"
      mounted={mounted}
      resetLabel={text.reset}
      onReset={reset}
      controls={
        <>
          <SimSlider
            id={ids.d}
            label={text.partsPerWhole}
            min={1}
            max={12}
            step={1}
            value={d}
            display={String(d)}
            valueText={text.partsPerWholeValue(d)}
            onChange={changeD}
          />
          <SimSlider
            id={ids.n}
            label={text.numberOfParts}
            min={0}
            max={3 * d}
            step={1}
            value={n}
            display={String(n)}
            valueText={text.partsValue(n)}
            onChange={setN}
          />
        </>
      }
      figure={
        <div ref={figureRef} className="relative mt-5">
          {/* Row A: the fraction n/d over the point, as set (not simplified). */}
          <div className="relative h-10" aria-hidden="true">
            <span
              className="absolute top-0 inline-flex -translate-x-1/2 flex-col items-center px-0.5 font-mono text-sm leading-4 font-medium text-brand-700 tabular-nums dark:text-brand-300"
              style={{ left: `clamp(1rem, ${pct(point)}, calc(100% - 1rem))` }}
            >
              <span>{n}</span>
              <span className="my-0.5 h-px w-full bg-current" />
              <span>{d}</span>
            </span>
          </div>
          <svg
            viewBox={`0 0 ${width} ${H}`}
            width="100%"
            height={H}
            className="block overflow-visible"
            role="img"
            aria-label={fractionDescription(n, d, lang)}
          >
            <line x1={x(0)} x2={x(3)} y1={28} y2={28} className={AXIS} strokeWidth={2} />
            {Array.from({ length: 3 * d + 1 }, (_, k) => (
              <line key={`minor-${k}`} x1={x(k / d)} x2={x(k / d)} y1={24} y2={32} className={AXIS} strokeWidth={1} />
            ))}
            {[0, 1, 2, 3].map((w) => (
              <line key={`whole-${w}`} x1={x(w)} x2={x(w)} y1={22} y2={34} className={AXIS} strokeWidth={2} />
            ))}
            <g data-steps-marks>
              {Array.from({ length: n }, (_, k) => (
                <path
                  key={k}
                  d={hopPath(x(k / d), x((k + 1) / d), hopHeight)}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                  className={BRAND_STROKE}
                />
              ))}
            </g>
            <circle data-point cx={point} cy={28} r={5} strokeWidth={2} className={POINT} />
          </svg>
          {/* Row B: the whole numbers only. */}
          <div className="relative h-5" aria-hidden="true">
            {[0, 1, 2, 3].map((w) => (
              <span key={w} className={TICK_LABEL} style={{ left: pct(x(w)) }}>
                {w}
              </span>
            ))}
          </div>
        </div>
      }
      readout={
        <>
          {/* Each part on its own unbreakable span: lines break only before = or ≈. */}
          <p data-readout className={READOUT}>
            {fractionReadoutParts(n, d, lang).map((part, i) => (
              <Fragment key={i}>
                {i > 0 && ' '}
                <span className="whitespace-nowrap">{part}</span>
              </Fragment>
            ))}
          </p>
          <p data-steps className={CAPTION}>
            {stepsCaption(n, d, lang)}
          </p>
        </>
      }
    />
  );
}
