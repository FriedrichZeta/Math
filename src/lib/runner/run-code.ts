/**
 * Runs student code in a Web Worker with a time limit. JavaScript gets a fresh worker
 * per run; Python reuses one worker so Pyodide only loads once per page.
 */
import { url } from '../url';
import type { RunnableLanguage } from './code-meta';

export interface RunResult {
  output: string;
  error?: string;
  timedOut: boolean;
}

export type RunStatus = 'loading-python' | 'running';

export const TIMEOUT_MESSAGE = 'Your code took too long — is there an infinite loop?';
export const PYTHON_LOAD_ERROR =
  "Python couldn't be loaded. Check your connection and press Run to try again.";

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
        timer = setTimeout(() => finish({ output: '', error: TIMEOUT_MESSAGE, timedOut: true }, true), timeoutMs);
      }
      if (message.type === 'load-error') finish({ output: '', error: PYTHON_LOAD_ERROR, timedOut: false }, true);
      if (message.type === 'done') finish({ output: message.output, error: message.error, timedOut: false }, false);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      const error = isPython ? PYTHON_LOAD_ERROR : event.message || 'Something went wrong while running your code.';
      finish({ output: '', error, timedOut: false }, true);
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
