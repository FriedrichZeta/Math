/**
 * Samples y = f(x) into drawable polyline segments. Samples that are not finite or lie far
 * outside the plot are dropped and end the current segment, and a jump of more than the
 * plot's height between neighbouring samples starts a new one, so nothing is drawn across
 * a gap or an asymptote. Clipping to the plot itself is left to the SVG (a clipPath).
 */
export function sampleSegments(
  f: (x: number) => number,
  [xMin, xMax]: [number, number],
  [yMin, yMax]: [number, number],
  n: number,
): [number, number][][] {
  const span = yMax - yMin;
  const segments: [number, number][][] = [];
  let current: [number, number][] = [];
  const close = () => {
    if (current.length > 0) segments.push(current);
    current = [];
  };
  for (let i = 0; i < n; i++) {
    const x = xMin + (i * (xMax - xMin)) / (n - 1);
    const y = f(x);
    if (!Number.isFinite(y) || y < yMin - span || y > yMax + span) {
      close();
      continue;
    }
    const previous = current.at(-1);
    if (previous && Math.abs(y - previous[1]) > span) close();
    current.push([x, y]);
  }
  close();
  return segments;
}
