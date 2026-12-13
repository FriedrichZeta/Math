import { useEffect, useId, useRef, useState } from 'react';
import { t } from '../../i18n';
import { LANGS, LANG_NAMES, type Lang } from '../../i18n/locales';
import { href } from '../../i18n/paths';
import { applyTheme, readPreference, watchSystemTheme, type ThemePreference } from '../../lib/theme';

interface Props {
  lang: Lang;
  /** The current page's English path, so a language link opens the same page. */
  path: string;
}

const THEMES: ThemePreference[] = ['light', 'dark', 'system'];

/**
 * Gear button in the header opening a small panel: language (links to this page in
 * each language) and theme (light, dark or follow the system).
 */
export default function SettingsMenu({ lang, path }: Props) {
  const text = t(lang).settings;
  const panelId = useId();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [preference, setPreference] = useState<ThemePreference>('system');
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setPreference(readPreference(safeLocalStorage()));
    setMounted(true);
  }, []);

  // While following the system, react to the operating system switching themes.
  useEffect(() => {
    if (preference !== 'system') return;
    return watchSystemTheme(() => applyTheme('system'));
  }, [preference]);

  // Escape or a click outside closes the panel.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const chooseTheme = (next: ThemePreference) => {
    setPreference(next);
    applyTheme(next);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        disabled={!mounted}
        aria-label={text.button}
        title={text.button}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <GearIcon />
      </button>

      {open && (
        <div
          id={panelId}
          data-settings-panel
          className="absolute right-0 z-40 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <p id={`${panelId}-language`} className="px-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            {text.language}
          </p>
          <ul aria-labelledby={`${panelId}-language`} className="mt-1 space-y-0.5">
            {LANGS.map((l) => (
              <li key={l}>
                <a
                  href={href(path, l)}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === lang ? 'true' : undefined}
                  className={`flex items-center justify-between rounded-lg px-2 py-2 text-sm ${
                    l === lang
                      ? 'bg-brand-50 font-medium text-brand-800 dark:bg-brand-950 dark:text-brand-200'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  {LANG_NAMES[l]}
                  {l === lang && <CheckIcon />}
                </a>
              </li>
            ))}
          </ul>

          <fieldset className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
            <legend className="px-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              {text.theme}
            </legend>
            <div className="mt-1 grid grid-cols-3 gap-1">
              {THEMES.map((theme) => (
                <label
                  key={theme}
                  className="relative flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 px-2 py-2 text-sm text-slate-700 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 has-[:checked]:font-medium has-[:checked]:text-brand-800 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 dark:border-slate-700 dark:text-slate-200 dark:has-[:checked]:bg-brand-950 dark:has-[:checked]:text-brand-200"
                >
                  <input
                    type="radio"
                    name={`${panelId}-theme`}
                    value={theme}
                    checked={preference === theme}
                    onChange={() => chooseTheme(theme)}
                    // Invisible but covering the whole option, so the option itself is the hit target.
                    className="absolute inset-0 cursor-pointer appearance-none rounded-lg opacity-0"
                  />
                  {text[theme]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
}

function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}
