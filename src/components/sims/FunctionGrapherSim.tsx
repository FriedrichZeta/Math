import { useId, useState, type PointerEvent } from 'react';
import { createScale } from '../../lib/chart/scale';
import { formatNumber } from '../../lib/math/grapher/format';
import type { GrapherPresetName } from '../../lib/math/grapher/names';
import { axisAt, crisp, pathData, plotBox, shownTicks, snapToStep } from '../../lib/math/grapher/plot';
import { PRESETS } from '../../lib/math/grapher/presets';
import { sampleSegments } from '../../lib/math/grapher/sample';
import type { Values } from '../../lib/math/grapher/types';
import SimSlider from './SimSlider';
import {
  AXIS,
  BRAND_STROKE,
  CAPTION,
  POINT,
  READOUT,
  ResetButton,
  SegmentedControl,
  SimCard,
  useFigureSize,
  useMounted,
} from './shared';
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';

/**
 * The function grapher (docs/curriculum/batch-2-function-grapher-ui-spec.md). It draws any
 * preset from the preset's description alone (src/lib/math/grapher/types.ts): controls,
 * curves, axes, trace point, readout and table. Adding a preset needs no change here.
 * The prop is the preset's name, not the preset, because island props must be serialisable.
 */
export default function FunctionGrapherSim({ lang, preset: name }: { lang: Lang; preset: GrapherPresetName }) {
  const preset = PRESETS[name];
  const shared = t(lang).grapher;
  const text = preset.text(lang);
  const mounted = useMounted();
  const [values, setValues] = useState<Values>(preset.defaults);
  const [figureRef, { width: W, height: H }] = useFigureSize();
  const baseId = useId();
  // useId may contain characters that are not safe inside `url(#…)`.
  const clipId = `grapher-clip-${baseId.replace(/[^\w-]/g, '')}`;

  const set = (id: string, value: number | string) => setValues((old) => ({ ...old, [id]: value }));
  const number = (value: number) => formatNumber(value, lang).text;

  const params = preset.params(values);
  const readout = preset.readout(values, lang);
  const table = preset.table?.(values, lang);
  const traceX = Number(values[preset.trace.id]);

  // Scales and axes (section 4).
  const box = plotBox(W, H);
  const xs = createScale([preset.x.min, preset.x.max], [box.left, box.right]);
  const ys = createScale([preset.y.min, preset.y.max], [box.bottom, box.top]);
  const axisX = Math.round(xs.map(axisAt(preset.x.min, preset.x.max)));
  const axisY = Math.round(ys.map(axisAt(preset.y.min, preset.y.max)));
  const atOrigin = axisAt(preset.x.min, preset.x.max) === 0 && axisAt(preset.y.min, preset.y.max) === 0;
  const xLabelsInside = axisY < box.bottom;
  const yLabelsInside = axisX > box.left;
  const xLabels = shownTicks(preset.x.ticks, xs.map, (label) => 7 * label.length).filter(
    (tick) => !(atOrigin && tick.value === 0),
  );
  const yLabels = shownTicks(preset.y.ticks, ys.map, () => 12).filter((tick) => !(atOrigin && tick.value === 0));

  // Curves: one path per sampled segment, about one sample per 2 px.
  const samples = Math.max(2, Math.round(box.width / 2) + 1);
  const curves = preset.curves(values).map((curve) => ({
    curve,
    paths: sampleSegments(curve.f, curve.domain, [preset.y.min, preset.y.max], samples).map((segment) =>
      pathData(segment.map(([x, y]) => [xs.map(x), ys.map(y)])),
    ),
  }));

  // The trace point on the primary curve.
  const primary = curves.find(({ curve }) => curve.role === 'primary')?.curve;
  const traceY = primary?.f(traceX);
  const trace = traceY !== undefined && Number.isFinite(traceY) ? { x: xs.map(traceX), y: ys.map(traceY) } : null;

  // Pointer: press or drag on the plot to move the trace (section 3).
  const moveTrace = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) * W) / rect.width;
    set(preset.trace.id, snapToStep(xs.invert(px), preset.trace));
  };
  const release = (event: PointerEvent<SVGSVGElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const tickLabel = (inside: boolean) =>
    `text-xs fill-slate-500 dark:fill-slate-400 ${inside ? 'stroke-white dark:stroke-slate-950 [paint-order:stroke]' : ''}`;
  const halo = (inside: boolean) => (inside ? { strokeWidth: 3, strokeLinejoin: 'round' as const } : {});

  return (
    <SimCard
      name={name}
      lang={lang}
      title={text.title}
      instructions={text.instructions}
      gridClass={params.length >= 2 && params.length <= 4 ? 'sm:grid-cols-2' : ''}
      controls={params.map((param) =>
        param.kind === 'choice' ? (
          <SegmentedControl
            key={param.id}
            legend={text.labels[param.id]}
            name={`${baseId}-${param.id}`}
            options={param.options.map((option) => ({ value: option, label: text.labels[`${param.id}.${option}`] }))}
            value={String(values[param.id])}
            onChange={(value) => set(param.id, value)}
          />
        ) : (
          // Keyed and identified by the param id: a slider swapped by a choice is a new element.
          <SimSlider
            key={param.id}
            id={`${baseId}-${param.id}`}
            label={text.labels[param.id]}
            min={param.min}
            max={param.max}
            step={param.step}
            value={Number(values[param.id])}
            display={number(Number(values[param.id]))}
            valueText={number(Number(values[param.id]))}
            onChange={(value) => set(param.id, value)}
          />
        ),
      )}
      actions={<ResetButton label={shared.reset} mounted={mounted} onReset={() => setValues(preset.defaults)} />}
    >
      {/* Fixed CSS height: measuring the plot never moves the page. */}
      <div ref={figureRef} className="relative mt-5 h-60 sm:h-80">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="absolute inset-0 block h-full w-full cursor-pointer touch-pan-y select-none"
          role="img"
          aria-label={preset.description(values, lang)}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            moveTrace(event);
          }}
          onPointerMove={(event) => {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) moveTrace(event);
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <defs>
            <clipPath id={clipId}>
              <rect data-plot-area x={box.left} y={box.top} width={box.width} height={box.height} />
            </clipPath>
          </defs>

          {/* 1. Gridlines */}
          <g className="stroke-slate-200 dark:stroke-slate-800" strokeWidth={1}>
            {preset.x.ticks.map((tick) => (
              <line
                key={`gx${tick.value}`}
                x1={crisp(xs.map(tick.value))}
                x2={crisp(xs.map(tick.value))}
                y1={box.top}
                y2={box.bottom}
              />
            ))}
            {preset.y.ticks.map((tick) => (
              <line
                key={`gy${tick.value}`}
                x1={box.left}
                x2={box.right}
                y1={crisp(ys.map(tick.value))}
                y2={crisp(ys.map(tick.value))}
              />
            ))}
          </g>

          {/* 4. Curves, clipped to the plot area */}
          <g data-curves clipPath={`url(#${clipId})`}>
            {curves.flatMap(({ curve, paths }) =>
              paths.map((d, i) => (
                <path
                  key={`${curve.id}-${i}`}
                  data-curve={curve.id}
                  data-role={curve.role}
                  d={d}
                  fill="none"
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={curve.role === 'primary' ? BRAND_STROKE : 'stroke-slate-700 dark:stroke-slate-300'}
                  strokeDasharray={curve.role === 'secondary' ? '8 5' : undefined}
                />
              )),
            )}
          </g>

          {/* 5. Axes, over the curves */}
          <g className={AXIS} strokeWidth={2}>
            <line x1={box.left} x2={box.right} y1={axisY} y2={axisY} />
            <line x1={axisX} x2={axisX} y1={box.top} y2={box.bottom} />
          </g>

          {/* 6. Tick labels, the origin 0 and the axis names */}
          {xLabels.map((tick) => (
            <text
              key={`lx${tick.value}`}
              x={xs.map(tick.value)}
              y={axisY + 18}
              textAnchor="middle"
              className={tickLabel(xLabelsInside)}
              {...halo(xLabelsInside)}
            >
              {tick.label}
            </text>
          ))}
          {yLabels.map((tick) => (
            <text
              key={`ly${tick.value}`}
              x={axisX - 8}
              y={ys.map(tick.value)}
              dy="0.32em"
              textAnchor="end"
              className={tickLabel(yLabelsInside)}
              {...halo(yLabelsInside)}
            >
              {tick.label}
            </text>
          ))}
          {atOrigin && (
            <text
              x={axisX - 8}
              y={axisY + 18}
              textAnchor="end"
              className={tickLabel(xLabelsInside || yLabelsInside)}
              {...halo(xLabelsInside || yLabelsInside)}
            >
              {number(0)}
            </text>
          )}
          <text
            x={box.right + 8}
            y={axisY}
            dy="0.32em"
            textAnchor="start"
            className="fill-slate-600 font-serif text-sm italic dark:fill-slate-300"
          >
            {shared.axisX}
          </text>
          <text
            x={axisX}
            y={box.top - 10}
            textAnchor="middle"
            className="fill-slate-600 font-serif text-sm italic dark:fill-slate-300"
          >
            {shared.axisY}
          </text>

          {/* 7. Trace guides and 9. trace point, not clipped */}
          {trace && (
            <>
              <g data-trace-guides className={AXIS} strokeWidth={1} strokeDasharray="3 3">
                <line x1={trace.x} x2={trace.x} y1={trace.y} y2={axisY} />
                <line x1={trace.x} x2={axisX} y1={trace.y} y2={trace.y} />
              </g>
              <circle data-trace-point cx={trace.x} cy={trace.y} r={5} strokeWidth={2} className={POINT} />
            </>
          )}
        </svg>
      </div>

      <div className="mt-3">
        <SimSlider
          id={`${baseId}-trace`}
          label={shared.traceLabel}
          min={preset.trace.min}
          max={preset.trace.max}
          step={preset.trace.step}
          value={traceX}
          display={number(traceX)}
          valueText={number(traceX)}
          onChange={(value) => set(preset.trace.id, value)}
        />
      </div>

      <div aria-live="polite" className="mt-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900">
        <p data-readout className={READOUT}>
          {readout.formula}
        </p>
        <p className={`mt-1 ${READOUT}`}>
          <span>{shared.tracePrefix}</span> <span data-trace>{readout.trace}</span>
        </p>
        {readout.invariant && (
          <p data-invariant className={`mt-1 ${READOUT}`}>
            {readout.invariant}
          </p>
        )}
        {readout.caption && (
          <p data-caption className={CAPTION}>
            {readout.caption}
          </p>
        )}
      </div>

      {/* Not in the live region: reading every cell on each step would drown the readout. */}
      {table && (
        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <table data-table className="w-full table-fixed border-collapse text-sm tabular-nums">
            <caption className="caption-top px-3 pt-2 pb-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200">
              {shared.tableCaption(readout.formula)}
            </caption>
            <tbody>
              {(
                [
                  ['x', shared.axisX, table.xs.map(number), 'bg-slate-50 dark:bg-slate-900'],
                  ['y', shared.axisY, table.ys, ''],
                ] as const
              ).map(([row, header, cells, background]) => (
                <tr
                  key={row}
                  data-row={row}
                  className={`border-t border-slate-200 dark:border-slate-800 ${background}`}
                >
                  <th
                    scope="row"
                    className="w-6 py-2 text-center font-serif font-normal text-slate-700 italic dark:text-slate-200"
                  >
                    {header}
                  </th>
                  {cells.map((cell, i) => {
                    const isCurrent = table.xs[i] === traceX;
                    return (
                      <td
                        key={i}
                        data-current={isCurrent ? '' : undefined}
                        className={`px-0 py-2 text-center ${
                          isCurrent
                            ? 'bg-brand-50 font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {cell}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SimCard>
  );
}
