/// <reference lib="webworker" />
/**
 * Runs a student's Python with Pyodide (Python compiled to WebAssembly), loaded from
 * this site's own /pyodide/ folder the first time Python is needed.
 */
import { capOutput } from './check-output';
import { trimPythonTraceback } from './format';

const MAX_LINES = 1000;

interface Pyodide {
  setStdout(options: { batched: (text: string) => void }): void;
  setStderr(options: { batched: (text: string) => void }): void;
  setStdin(options: { error: boolean }): void;
  runPythonAsync(code: string, options: { globals: unknown }): Promise<unknown>;
  globals: { get(name: string): () => { destroy(): void } };
}

let pyodide: Pyodide | null = null;

async function load(indexURL: string): Promise<Pyodide> {
  self.postMessage({ type: 'loading' });
  const module = await import(/* @vite-ignore */ `${indexURL}pyodide.mjs`);
  return (await module.loadPyodide({ indexURL })) as Pyodide;
}

self.onmessage = async (event: MessageEvent<{ code: string; indexURL: string }>) => {
  const { code, indexURL } = event.data;
  try {
    pyodide ??= await load(indexURL);
  } catch {
    self.postMessage({ type: 'load-error' });
    return;
  }

  const lines: string[] = [];
  const push = (text: string) => {
    if (lines.length <= MAX_LINES) lines.push(text);
  };
  pyodide.setStdout({ batched: push });
  pyodide.setStderr({ batched: push });
  pyodide.setStdin({ error: true }); // input() isn't supported in lessons

  // A fresh namespace per run, so variables from an earlier run don't leak in.
  const globals = pyodide.globals.get('dict')();
  let error: string | undefined;
  self.postMessage({ type: 'started' });
  try {
    await pyodide.runPythonAsync(code, { globals });
  } catch (err) {
    error = trimPythonTraceback(err instanceof Error ? err.message : String(err));
  } finally {
    globals.destroy();
  }
  self.postMessage({ type: 'done', output: capOutput(lines, MAX_LINES).join('\n'), error });
};
