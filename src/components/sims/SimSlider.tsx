interface Props {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Visible value with unit, e.g. "2.0 m/s". */
  display: string;
  /** Spoken value, e.g. "2.0 metres per second". */
  valueText: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}

/** Labelled native range input: keyboard (arrows, Home/End) and touch work out of the box. */
export default function SimSlider({ id, label, min, max, step, value, display, valueText, onChange, disabled }: Props) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
        <span className="font-mono text-sm text-slate-600 tabular-nums dark:text-slate-300" aria-hidden="true">
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={valueText}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-6 w-full cursor-pointer accent-brand-600 disabled:cursor-not-allowed disabled:opacity-50 dark:accent-brand-400"
      />
    </div>
  );
}
