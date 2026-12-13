/** Linear mapping between data values and pixels (and back, for hover). */
export function createScale(
  domain: [number, number],
  range: [number, number],
): { map(value: number): number; invert(px: number): number } {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const ratio = (r1 - r0) / (d1 - d0);
  return {
    map: (value) => r0 + (value - d0) * ratio,
    invert: (px) => d0 + (px - r0) / ratio,
  };
}
