import { useEffect, useState } from 'react';
import type { RunnableLanguage } from '../../lib/runner/code-meta';
import { checkOutput } from '../../lib/runner/check-output';
import { runCode, type RunResult, type RunStatus } from '../../lib/runner/run-code';
import CodeEditor from './CodeEditor';

interface Props {
  language: RunnableLanguage;
  code: string;
  mode: 'run' | 'exercise';
  expected?: string;
  hint?: string;
}

const LANGUAGE_NAMES: Record<RunnableLanguage, string> = { javascript: 'JavaScript', python: 'Python' };

/** Editable, runnable code block. In exercise mode the output is checked. */
export default function CodeRunner({ language, code, mode, expected, hint }: Props) {
  const [mounted, setMounted] = useState(false);
  const [source, setSource] = useState(code);
  const [resetKey, setResetKey] = useState(0);
  const [status, setStatus] = useState<RunStatus | 'idle'>('idle');
  const [result, setResult] = useState<RunResult | null>(null);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => setMounted(true), []);

  const busy = status !== 'idle';
  const languageName = LANGUAGE_NAMES[language];

  const run = async () => {
    if (busy) return;
    setStatus('running');
    const outcome = await runCode(language, source, { onStatus: setStatus });
    setResult(outcome);
    setStatus('idle');
  };

  const reset = () => {
    setSource(code);
    setResetKey((k) => k + 1);
    setResult(null);
  };

  const passed = result && !result.error && expected !== undefined && checkOutput(result.output, expected);

  return (
    <div
      data-code-runner={mode}
      data-language={language}
      className="not-prose my-6 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
    >
      <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {languageName}
        </span>
        {mode === 'exercise' && (
          <span className="rounded-full bg-brand-100 px-2 py-0.5 text-xs font-medium text-brand-800 dark:bg-brand-950 dark:text-brand-200">
            Exercise
          </span>
        )}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={reset}
            disabled={!mounted || busy}
            title="Put back the original code"
            className="rounded-md px-2.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={run}
            disabled={!mounted || busy}
            title="Run (Ctrl/⌘ + Enter)"
            className="inline-flex items-center gap-1.5 rounded-md bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60 dark:bg-brand-500 dark:text-slate-950 dark:hover:bg-brand-400"
          >
            <svg className="size-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M7 4.5v15l12-7.5-12-7.5Z" />
            </svg>
            Run
          </button>
        </div>
      </div>

      {mounted ? (
        <CodeEditor
          value={code}
          resetKey={resetKey}
          language={language}
          label={`${languageName} code editor`}
          onChange={setSource}
          onRun={run}
        />
      ) : (
        <pre className="overflow-x-auto bg-white p-3 pl-4 font-mono text-sm leading-relaxed dark:bg-slate-950">
          <code>{code}</code>
        </pre>
      )}

      <div className="border-t border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Output
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline dark:text-slate-500">
            Ctrl/⌘ + Enter to run · Esc then Tab to leave the editor
          </span>
        </div>
        <div aria-live="polite" className="mt-2 min-h-6">
          {status === 'loading-python' && (
            <p className="text-sm text-slate-500 dark:text-slate-400">Loading Python… (first time only, this can take a few seconds)</p>
          )}
          {status === 'running' && <p className="text-sm text-slate-500 dark:text-slate-400">Running…</p>}
          {status === 'idle' && !result && (
            <p className="text-sm text-slate-400 dark:text-slate-500">Press Run to see what this code does.</p>
          )}
          {status === 'idle' && result && (
            <>
              {result.output && (
                <pre data-output className="overflow-x-auto font-mono text-sm whitespace-pre text-slate-800 dark:text-slate-100">{result.output}</pre>
              )}
              {result.error && (
                <pre data-output-error className="mt-1 overflow-x-auto font-mono text-sm whitespace-pre-wrap text-red-700 dark:text-red-400">{result.error}</pre>
              )}
              {!result.output && !result.error && (
                <p className="text-sm text-slate-500 dark:text-slate-400">(no output)</p>
              )}
            </>
          )}
        </div>

        {mode === 'exercise' && status === 'idle' && result && (
          <div
            data-result={passed ? 'correct' : 'wrong'}
            className={`mt-3 rounded-lg px-3 py-2 text-sm ${
              passed
                ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200'
            }`}
          >
            {passed ? (
              <p className="font-semibold">✓ Correct! Your output matches.</p>
            ) : result.error ? (
              <p>
                <span className="font-semibold">Not yet.</span> Fix the error above, then run again.
              </p>
            ) : (
              <>
                <p className="font-semibold">Not yet. Compare your output with the expected output:</p>
                <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
                  <dt>Expected</dt>
                  <dd><pre data-expected className="overflow-x-auto font-mono whitespace-pre">{expected}</pre></dd>
                  <dt>Yours</dt>
                  <dd><pre data-actual className="overflow-x-auto font-mono whitespace-pre">{result.output || '(no output)'}</pre></dd>
                </dl>
              </>
            )}
          </div>
        )}

        {hint && (
          <div className="mt-3 text-sm">
            {showHint ? (
              <p className="text-slate-700 dark:text-slate-300">
                <span className="font-semibold">Hint:</span> {hint}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="font-medium text-brand-700 hover:underline dark:text-brand-300"
              >
                Show hint
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
