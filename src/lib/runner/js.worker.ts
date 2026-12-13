/// <reference lib="webworker" />
/**
 * Runs a student's JavaScript in a Web Worker, so an infinite loop can never freeze
 * the page (the worker is simply terminated). console.* output is captured.
 */
import { capOutput } from './check-output';
import { formatConsoleArgs } from './format';

const MAX_LINES = 1000;
// Lets students use `await` at the top level of their code.
const AsyncFunction = Object.getPrototypeOf(async () => {}).constructor as new (
  ...args: string[]
) => (...args: unknown[]) => Promise<unknown>;

self.onmessage = async (event: MessageEvent<{ code: string }>) => {
  const lines: string[] = [];
  const log = (...args: unknown[]) => {
    // Keep one extra line so capOutput can tell that output was cut.
    if (lines.length <= MAX_LINES) lines.push(formatConsoleArgs(args));
  };
  const studentConsole = { log, info: log, warn: log, error: log, debug: log, table: log };

  let error: string | undefined;
  self.postMessage({ type: 'started' });
  try {
    const program = new AsyncFunction('console', event.data.code);
    await program(studentConsole);
  } catch (err) {
    error = formatConsoleArgs([err]);
  }
  self.postMessage({ type: 'done', output: capOutput(lines, MAX_LINES).join('\n'), error });
};
