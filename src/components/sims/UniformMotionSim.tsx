import { useEffect, useRef, useState } from 'react';
import { createScale } from '../../lib/chart/scale';
import { TRACK, T_MAX, endTime, formatQuantity, positionAt } from '../../lib/physics/uniform-motion';
import LineChart from './LineChart';
import SimSlider from './SimSlider';

const DEFAULTS = { x0: 0, v: 2 };
const TRACK_W = 400;
const TRACK_PAD = 24;
/** Horizontal SVG coordinate on the track as a CSS percentage. */
const pct = (svgX: number) => `${(svgX / TRACK_W) * 100}%`;

/**
 * A car moving along a straight track at constant velocity, with the position formula
 * filled in live and position–time / velocity–time graphs. Nothing moves until the
 * student presses Play; the time slider scrubs through the motion.
 */
export default function UniformMotionSim() {
  const [mounted, setMounted] = useState(false);
  const [x0, setX0] = useState(DEFAULTS.x0);
  const [v, setV] = useState(DEFAULTS.v);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);

  const tEnd = endTime(x0, v);
  const time = Math.min(t, tEnd);
  const x = positionAt(x0, v, time);
  const reachedEdge = tEnd < T_MAX && time >= tEnd - 1e-9;

  useEffect(() => setMounted(true), []);

  // Real-time animation while playing; stops at the end of the motion. The ref holds the
  // latest time and end so the frame loop never reads stale state.
  const live = useRef({ time, tEnd });
  live.current = { time, tEnd };
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const next = Math.min(live.current.time + (now - last) / 1000, live.current.tEnd);
      last = now;
      live.current.time = next;
      setT(next);
      if (next >= live.current.tEnd) setPlaying(false);
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const play = () => {
    if (time >= tEnd) setT(0); // at the end: start again
    live.current.time = time >= tEnd ? 0 : time;
    setPlaying(true);
  };
  const reset = () => {
    setPlaying(false);
    setX0(DEFAULTS.x0);
    setV(DEFAULTS.v);
    setT(0);
  };
  // Changing a setting keeps the current time, clamped to the new end of the motion.
  const changeX0 = (value: number) => {
    setX0(value);
    setT(Math.min(time, endTime(value, v)));
  };
  const changeV = (value: number) => {
    setV(value);
    setT(Math.min(time, endTime(x0, value)));
  };

  const q = formatQuantity;
  const vText = v < 0 ? `(${q(v)})` : q(v);
  const track = createScale([TRACK.min, TRACK.max], [TRACK_PAD, TRACK_W - TRACK_PAD]);
  const carX = track.map(x);

  return (
    <div data-simulation="uniform-motion" className="not-prose my-8 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-800">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-slate-900 dark:text-white">Simulation: uniform motion</p>
        <p className="text-sm text-slate-500 dark:text-slate-400">Change the values, then press Play.</p>
      </div>

      {/* Controls */}
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <SimSlider
          id="um-x0"
          label="Starting position x₀"
          min={-20}
          max={20}
          step={1}
          value={x0}
          display={`${q(x0, 0)} m`}
          valueText={`${q(x0, 0)} metres`}
          onChange={changeX0}
        />
        <SimSlider
          id="um-v"
          label="Velocity v"
          min={-10}
          max={10}
          step={0.5}
          value={v}
          display={`${q(v)} m/s`}
          valueText={`${q(v)} metres per second`}
          onChange={changeV}
        />
        <SimSlider
          id="um-t"
          label="Time t"
          min={0}
          max={Math.max(tEnd, 0.1)}
          step={0.1}
          value={time}
          display={`${q(time)} s`}
          valueText={`${q(time)} seconds`}
          onChange={(value) => {
            setPlaying(false);
            setT(Math.min(value, tEnd));
          }}
          disabled={tEnd === 0}
        />
      </div>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          disabled={!mounted || tEnd === 0}
          onClick={() => (playing ? setPlaying(false) : play())}
          className="inline-flex min-w-24 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60 dark:bg-brand-500 dark:text-slate-950 dark:hover:bg-brand-400"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          disabled={!mounted}
          onClick={reset}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Reset
        </button>
      </div>

      {/* Track. Labels are HTML so they keep a readable size at any width. */}
      <div className="relative mt-5">
        <span
          className="absolute top-0 -translate-x-1/2 text-xs text-slate-500 dark:text-slate-400"
          style={{ left: pct(track.map(x0)) }}
          aria-hidden="true"
        >
          start
        </span>
        <svg viewBox={`0 0 ${TRACK_W} 70`} className="h-auto w-full" role="img" aria-label={`Track from −50 m to 50 m. The car starts at ${q(x0, 0)} m and is now at ${q(x)} m.`}>
          <line x1={TRACK_PAD} x2={TRACK_W - TRACK_PAD} y1={56} y2={56} className="stroke-slate-400 dark:stroke-slate-600" strokeWidth={2} />
          {Array.from({ length: 11 }, (_, i) => TRACK.min + i * 10).map((m) => (
            <line key={m} x1={track.map(m)} x2={track.map(m)} y1={52} y2={m === 0 ? 64 : 60} className="stroke-slate-400 dark:stroke-slate-600" />
          ))}
          {/* Start marker */}
          <line x1={track.map(x0)} x2={track.map(x0)} y1={18} y2={56} strokeDasharray="3 3" className="stroke-slate-400 dark:stroke-slate-500" />
          {/* Car */}
          <g data-car transform={`translate(${carX} 0)`}>
            <rect x={-14} y={36} width={28} height={12} rx={4} className="fill-brand-600 dark:fill-brand-500" />
            <rect x={-8} y={29} width={14} height={9} rx={3} className="fill-brand-600 dark:fill-brand-500" />
            <circle cx={-8} cy={50} r={4} className="fill-slate-700 stroke-white dark:fill-slate-200 dark:stroke-slate-950" strokeWidth={1.5} />
            <circle cx={8} cy={50} r={4} className="fill-slate-700 stroke-white dark:fill-slate-200 dark:stroke-slate-950" strokeWidth={1.5} />
          </g>
        </svg>
        <div className="relative h-5" aria-hidden="true">
          {[-50, -25, 0, 25, 50].map((m) => (
            <span
              key={m}
              className="absolute top-0 -translate-x-1/2 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400"
              style={{ left: pct(track.map(m)) }}
            >
              {m < 0 ? `−${-m}` : m} m
            </span>
          ))}
        </div>
      </div>

      {/* Formula readout */}
      {/* Announced when the student changes a value, but not on every animation frame. */}
      <div className="mt-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900" aria-live={playing ? 'off' : 'polite'}>
        <p data-readout className="font-mono text-sm text-slate-800 tabular-nums sm:text-base dark:text-slate-100">
          x = x₀ + v·t = {q(x0, 0)} + {vText} · {q(time)} = {q(x)} m
        </p>
        <p className="mt-1 font-mono text-sm text-slate-600 tabular-nums dark:text-slate-300">
          Δx = v·t = {vText} · {q(time)} = {q(v * time)} m
        </p>
        {reachedEdge && <p className="mt-2 text-sm text-amber-800 dark:text-amber-300">The car reached the end of the track.</p>}
      </div>

      {/* Graphs */}
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <figure>
          <figcaption className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            Position–time graph <span className="font-normal text-slate-500 dark:text-slate-400">· slope = velocity</span>
          </figcaption>
          <LineChart
            description={`Position–time graph: a straight line starting at ${q(x0, 0)} m with slope ${q(v)} m/s, until t = ${q(tEnd)} s.`}
            xLabel="t (s)"
            yLabel="x (m)"
            xDomain={[0, T_MAX]}
            yDomain={[TRACK.min, TRACK.max]}
            xTicks={[0, 2, 4, 6, 8, 10]}
            yTicks={[-50, -25, 0, 25, 50]}
            points={[
              [0, x0],
              [tEnd, positionAt(x0, v, tEnd)],
            ]}
            current={[time, x]}
            valueAt={(s) => (s <= tEnd ? positionAt(x0, v, s) : null)}
            tooltip={(s, value) => [`t = ${q(s)} s`, `x = ${q(value)} m`]}
          />
        </figure>
        <figure>
          <figcaption className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            Velocity–time graph <span className="font-normal text-slate-500 dark:text-slate-400">· shaded area = Δx</span>
          </figcaption>
          <LineChart
            description={`Velocity–time graph: a horizontal line at ${q(v)} m/s until t = ${q(tEnd)} s. The shaded area up to t = ${q(time)} s is the displacement, ${q(v * time)} m.`}
            xLabel="t (s)"
            yLabel="v (m/s)"
            xDomain={[0, T_MAX]}
            yDomain={[-10, 10]}
            xTicks={[0, 2, 4, 6, 8, 10]}
            yTicks={[-10, -5, 0, 5, 10]}
            points={[
              [0, v],
              [tEnd, v],
            ]}
            current={[time, v]}
            shadeTo={time}
            valueAt={(s) => (s <= tEnd ? v : null)}
            tooltip={(s, value) => [`t = ${q(s)} s`, `v = ${q(value)} m/s`]}
          />
        </figure>
      </div>
    </div>
  );
}
