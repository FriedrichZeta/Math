/** Turning program values and errors into readable text for the output panel. */

function formatValue(value: unknown, nested: boolean, seen: WeakSet<object>): string {
  if (typeof value === 'string') return nested ? `'${value}'` : value;
  if (value === null || value === undefined || typeof value !== 'object') {
    if (typeof value === 'function') return `[Function${value.name ? `: ${value.name}` : ''}]`;
    if (typeof value === 'bigint') return `${value}n`;
    return String(value);
  }
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  if (Array.isArray(value)) {
    return `[${value.map((v) => formatValue(v, true, seen)).join(', ')}]`;
  }
  const entries = Object.entries(value);
  if (entries.length === 0) return '{}';
  return `{ ${entries.map(([k, v]) => `${k}: ${formatValue(v, true, seen)}`).join(', ')} }`;
}

/** Formats console.log arguments roughly the way a browser console shows them. */
export function formatConsoleArgs(args: unknown[]): string {
  return args.map((a) => formatValue(a, false, new WeakSet())).join(' ');
}

/**
 * Removes Pyodide's internal frames from a Python traceback, keeping the header,
 * the frames from the student's code (File "<exec>") and the error itself.
 */
export function trimPythonTraceback(text: string): string {
  const lines = text.replace(/\s+$/, '').split('\n');
  const out: string[] = [];
  let keepingFrame = false;
  for (const line of lines) {
    if (line.startsWith('Traceback')) {
      out.push(line);
    } else if (/^\s+File "/.test(line)) {
      keepingFrame = line.includes('File "<exec>"');
      if (keepingFrame) out.push(line);
    } else if (/^\s/.test(line)) {
      if (keepingFrame) out.push(line);
    } else {
      keepingFrame = false;
      out.push(line);
    }
  }
  return out.join('\n');
}
