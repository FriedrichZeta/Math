/**
 * Samples y = f(x) into drawable polyline segments. Samples that are not finite or lie far
 * outside the plot are dropped and end the current segment, and a jump of more than the
 * plot's height between neighbouring samples starts a new one, so nothing is drawn across
 * a gap or an asymptote. Clipping to the plot itself is left to the SVG (a clipPath).
 *
 * Edge refinement: when a segment ends strictly inside the plot next to a dropped sample
 * (y = 1/x just right of 0), the end is moved by bisection to a point just outside the
 * plot, so the curve visibly leaves through the edge instead of stopping in mid-air.
 */
export function sampleSegments(
  f: (x: number) => number,
  [xMin, xMax]: [number, number],
  [yMin, yMax]: [number, number],
  n: number,
): [number, number][][] {
  const span = yMax - yMin;
  const xAt = (i: number) => xMin + (i * (xMax - xMin)) / (n - 1);
  const inside = (y: number) => y > yMin && y < yMax;

  /** A finite point outside [yMin, yMax] between a dropped x and a kept x, if there is one. */
  const edgePoint = (droppedX: number, keptX: number): [number, number] | null => {
    let bad = droppedX;
    let good = keptX;
    let best: [number, number] | null = null;
    for (let step = 0; step < 30; step++) {
      const mid = (bad + good) / 2;
      const y = f(mid);
      if (Number.isFinite(y) && y >= yMin && y <= yMax) {
        good = mid;
      } else {
        bad = mid;
        if (Number.isFinite(y)) best = [mid, y];
      }
    }
    return best;
  };

  type Segment = { points: [number, number][]; first: number; last: number; droppedBefore: boolean; droppedAfter: boolean };
  const segments: Segment[] = [];
  let current: Segment | null = null;
  let previousDropped = false;

  for (let i = 0; i < n; i++) {
    const x = xAt(i);
    const y = f(x);
    if (!Number.isFinite(y) || y < yMin - span || y > yMax + span) {
      if (current) current.droppedAfter = true;
      current = null;
      previousDropped = true;
      continue;
    }
    const previous = current?.points.at(-1);
    if (current && previous && Math.abs(y - previous[1]) > span) current = null;
    if (!current) {
      current = { points: [], first: i, last: i, droppedBefore: previousDropped, droppedAfter: false };
      segments.push(current);
    }
    current.points.push([x, y]);
    current.last = i;
    previousDropped = false;
  }

  return segments.map(({ points, first, last, droppedBefore, droppedAfter }) => {
    const refined = [...points];
    if (droppedBefore && inside(points[0][1])) {
      const edge = edgePoint(xAt(first - 1), points[0][0]);
      if (edge) refined.unshift(edge);
    }
    if (droppedAfter && inside(points.at(-1)![1])) {
      const edge = edgePoint(xAt(last + 1), points.at(-1)![0]);
      if (edge) refined.push(edge);
    }
    return refined;
  });
}
