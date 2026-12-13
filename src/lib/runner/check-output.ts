/** Compares a program's output with the expected output of an exercise. */

function normalise(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n+$/, '');
}

/** True when outputs match, ignoring trailing spaces, trailing blank lines and line-ending style. */
export function checkOutput(actual: string, expected: string): boolean {
  return normalise(actual) === normalise(expected);
}

/** Limits very long output (e.g. printing in a loop) so the page stays responsive. */
export function capOutput(lines: string[], max = 1000): string[] {
  if (lines.length <= max) return lines;
  return [...lines.slice(0, max), `… output truncated after ${max} lines`];
}
