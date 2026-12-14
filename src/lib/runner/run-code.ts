/**
 * Runs student code in a Web Worker with a time limit. JavaScript gets a fresh worker
 * per run; Python reuses one worker so Pyodide only loads once per page.
 */
import { url } from '../url';
import type { RunnableLanguage } from './code-meta';

/** Why a run failed: our own limits (shown in the page's language) or the student's code. */
export type RunErrorKind = 'timeout' | 'python-load' | 'runtime';

export interface RunResult {
  output: string;
  /** The language's own error text (runtime errors only; may be empty). */
  error?: string;
  errorKind?: RunErrorKind;
  timedOut: boolean;
}

export type RunStatus = 'loading-python' | 'running';

type WorkerMessage =
  | { type: 'loading' }
  | { type: 'started' }
  | { type: 'load-error' }
  | { type: 'done'; output: string; error?: string };

function createWorker(language: RunnableLanguage): Worker {
  return language === 'javascript'
    ? new Worker(new URL('./js.worker.ts', import.meta.url), { type: 'module' })
    : new Worker(new URL('./py.worker.ts', import.meta.url), { type: 'module' });
}

let pythonWorker: Worker | null = null;
// Python runs one at a time (they share a worker), in the order they were requested.
let pythonQueue: Promise<unknown> = Promise.resolve();

function execute(
  language: RunnableLanguage,
  code: string,
  timeoutMs: number,
  onStatus?: (status: RunStatus) => void,
): Promise<RunResult> {
  return new Promise((resolve) => {
    const isPython = language === 'python';
    const worker = isPython ? (pythonWorker ??= createWorker('python')) : createWorker('javascript');
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (result: RunResult, discardWorker: boolean) => {
      clearTimeout(timer);
      worker.onmessage = null;
      worker.onerror = null;
      if (discardWorker || !isPython) {
        worker.terminate();
        if (isPython) pythonWorker = null;
      }
      resolve(result);
    };

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;
      if (message.type === 'loading') onStatus?.('loading-python');
      if (message.type === 'started') {
        onStatus?.('running');
        // The time limit covers running the code, not downloading Python.
        timer = setTimeout(() => finish({ output: '', errorKind: 'timeout', timedOut: true }, true), timeoutMs);
      }
      if (message.type === 'load-error') finish({ output: '', errorKind: 'python-load', timedOut: false }, true);
      if (message.type === 'done') {
        const failed = message.error !== undefined;
        finish({ output: message.output, error: message.error, errorKind: failed ? 'runtime' : undefined, timedOut: false }, false);
      }
    };
    worker.onerror = (event) => {
      event.preventDefault();
      if (isPython) finish({ output: '', errorKind: 'python-load', timedOut: false }, true);
      else finish({ output: '', error: event.message, errorKind: 'runtime', timedOut: false }, true);
    };

    const indexURL = new URL(url('/pyodide/'), location.href).href;
    worker.postMessage({ code, indexURL });
  });
}

export function runCode(
  language: RunnableLanguage,
  code: string,
  options: { timeoutMs?: number; onStatus?: (status: RunStatus) => void } = {},
): Promise<RunResult> {
  const { timeoutMs = 5000, onStatus } = options;
  if (language === 'javascript') return execute(language, code, timeoutMs, onStatus);
  const result = pythonQueue.then(() => execute(language, code, timeoutMs, onStatus));
  pythonQueue = result.catch(() => undefined);
  return result;
}
