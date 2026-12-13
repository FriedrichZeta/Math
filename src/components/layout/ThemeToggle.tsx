import { useEffect, useState } from 'react';
import {
  applyTheme,
  nextPreference,
  readPreference,
  watchSystemTheme,
  type ThemePreference,
} from '../../lib/theme';

const LABELS: Record<ThemePreference, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

/** Square icon button cycling Light → Dark → System. */
export default function ThemeToggle() {
  // Unknown until mounted (the server cannot read localStorage).
  const [preference, setPreference] = useState<ThemePreference | null>(null);

  useEffect(() => {
    const saved = readPreference(safeLocalStorage());
    setPreference(saved);
  }, []);

  useEffect(() => {
    if (preference !== 'system') return;
    return watchSystemTheme(() => applyTheme('system'));
  }, [preference]);

  const current = preference ?? 'system';
  const next = nextPreference(current);
  const label = `Theme: ${LABELS[current]}. Switch to ${LABELS[next]}.`;

  return (
    <button
      type="button"
      onClick={() => {
        setPreference(next);
        applyTheme(next);
      }}
      aria-label={label}
      title={label}
      data-theme-preference={preference ?? undefined}
      className="inline-flex size-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
    >
      <span className={preference ? '' : 'invisible'}>
        <ThemeIcon preference={current} />
      </span>
    </button>
  );
}

function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function ThemeIcon({ preference }: { preference: ThemePreference }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  if (preference === 'light') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </svg>
    );
  }
  if (preference === 'dark') {
    return (
      <svg {...common}>
        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}
