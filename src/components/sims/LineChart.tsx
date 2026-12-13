import { useState, type PointerEvent } from 'react';
import { createScale } from '../../lib/chart/scale';

interface Props {
  /** Accessible description of what the line shows. */
  description: string;
  xLabel: string;
  yLabel: string;
  xDomain: [number, number];
  yDomain: [number, number];
  xTicks: number[];
  yTicks: number[];
  /** The single series: a polyline in data coordinates. */
  points: [number, number][];
  /** Highlighted point (the current moment). */
  current: [number, number];
  /** Shade the area between the line and y = 0 from x = 0 up to this x. */
  shadeTo?: number;
  /** The series value at x, or null where there is no data (used for hover). */
  valueAt: (x: number) => number | null;
  tooltip: (x: number, y: number) => string[];
}

const W = 320;
const H = 214;
const M = { top: 26, right: 12, bottom: 36, left: 40 };

/**
 * Small single-series SVG line chart with fixed axes, a highlighted current point and a
 * hover/touch crosshair with tooltip. One series, so no legend.
 */
export default function LineChart(props: Props) {
  const { description, xLabel, yLabel, xDomain, yDomain, xTicks, yTicks, points, current, shadeTo, valueAt, tooltip } =
    props;
  const x = createScale(xDomain, [M.left, W - M.right]);
  const y = createScale(yDomain, [H - M.bottom, M.top]);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const path = points.map(([px, py], i) => `${i ? 'L' : 'M'}${x.map(px)},${y.map(py)}`).join(' ');
  const shade =
    shadeTo !== undefined && shadeTo > 0
      ? `M${x.map(0)},${y.map(0)} L${x.map(0)},${y.map(valueAt(0) ?? 0)} L${x.map(shadeTo)},${y.map(valueAt(shadeTo) ?? 0)} L${x.map(shadeTo)},${y.map(0)} Z`
      : null;

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    const value = Math.min(Math.max(x.invert(px), xDomain[0]), xDomain[1]);
    setHoverX(valueAt(value) === null ? null : Math.round(value * 10) / 10);
  };

  const hoverY = hoverX !== null ? valueAt(hoverX) : null;
  const hoverLeftPercent = hoverX !== null ? Math.min(85, Math.max(15, (x.map(hoverX) / W) * 100)) : 0;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={description}
        className="h-auto w-full touch-pan-y select-none"
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => setHoverX(null)}
      >
        {/* Recessive grid and axes */}
        {yTicks.map((t) => (
          <g key={`y${t}`}>
            <line
              x1={M.left}
              x2={W - M.right}
              y1={y.map(t)}
              y2={y.map(t)}
              className={t === 0 ? 'stroke-slate-400 dark:stroke-slate-600' : 'stroke-slate-200 dark:stroke-slate-800'}
              strokeWidth={1}
            />
            <text x={M.left - 6} y={y.map(t)} dy="0.32em" textAnchor="end" className="fill-slate-500 text-[11px] dark:fill-slate-400">
              {t < 0 ? `−${-t}` : t}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <text key={`x${t}`} x={x.map(t)} y={H - M.bottom + 15} textAnchor="middle" className="fill-slate-500 text-[11px] dark:fill-slate-400">
            {t}
          </text>
        ))}
        <text x={(M.left + W - M.right) / 2} y={H - 4} textAnchor="middle" className="fill-slate-600 text-[11px] dark:fill-slate-300">
          {xLabel}
        </text>
        <text x={4} y={10} dy="0.32em" className="fill-slate-600 text-[11px] dark:fill-slate-300">
          {yLabel}
        </text>

        {shade && <path d={shade} className="fill-brand-600/15 dark:fill-brand-500/25" />}
        <path d={path} fill="none" strokeWidth={2} strokeLinecap="round" className="stroke-brand-600 dark:stroke-brand-500" />

        {hoverX !== null && hoverY !== null && (
          <g pointerEvents="none">
            <line x1={x.map(hoverX)} x2={x.map(hoverX)} y1={M.top} y2={H - M.bottom} className="stroke-slate-400 dark:stroke-slate-500" strokeDasharray="3 3" />
            <circle cx={x.map(hoverX)} cy={y.map(hoverY)} r={4} className="fill-slate-500 stroke-white dark:fill-slate-300 dark:stroke-slate-950" strokeWidth={2} />
          </g>
        )}
        {/* Current moment: >= 8px marker with a 2px surface ring */}
        <circle
          cx={x.map(current[0])}
          cy={y.map(current[1])}
          r={5}
          strokeWidth={2}
          className="fill-brand-600 stroke-white dark:fill-brand-500 dark:stroke-slate-950"
        />
      </svg>
      {hoverX !== null && hoverY !== null && (
        <div
          data-chart-tooltip
          className="pointer-events-none absolute top-1 -translate-x-1/2 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs whitespace-nowrap text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          style={{ left: `${hoverLeftPercent}%` }}
        >
          {tooltip(hoverX, hoverY).map((line) => (
            <div key={line}>{line}</div>
          ))}
        </div>
      )}
    </div>
  );
}
