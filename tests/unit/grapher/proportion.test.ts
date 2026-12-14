import { describe, expect, it } from 'vitest';
import { GRAPHER_PRESETS } from '../../../src/lib/math/grapher/names';
import { PRESETS } from '../../../src/lib/math/grapher/presets';
import { proportion } from '../../../src/lib/math/grapher/proportion';
import type { Values } from '../../../src/lib/math/grapher/types';

const direct = (k: number, x = 4): Values => ({ relationship: 'direct', kDirect: k, kInverse: 12, x });
const inverse = (k: number, x = 4): Values => ({ relationship: 'inverse', kDirect: 2, kInverse: k, x });

describe('preset names', () => {
  it('lists the proportion grapher and maps it to its preset', () => {
    expect(GRAPHER_PRESETS).toEqual(['proportion-grapher']);
    expect(PRESETS['proportion-grapher']).toBe(proportion);
  });
});

describe('proportion preset', () => {
  it('has the agreed axes and defaults', () => {
    expect(proportion.x.min).toBe(0);
    expect(proportion.x.max).toBe(10);
    expect(proportion.x.ticks.map((t) => t.value)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(proportion.y.min).toBe(0);
    expect(proportion.y.max).toBe(25);
    expect(proportion.y.ticks.map((t) => t.label)).toEqual(['0', '5', '10', '15', '20', '25']);
    expect(proportion.defaults).toEqual({ relationship: 'direct', kDirect: 2, kInverse: 12, x: 4 });
    expect(proportion.trace).toMatchObject({ kind: 'slider', id: 'x', min: 1, max: 10, step: 1, default: 4 });
  });

  it('shows the k slider of the chosen relationship', () => {
    expect(proportion.params(direct(2)).map((p) => p.id)).toEqual(['relationship', 'kDirect']);
    expect(proportion.params(inverse(12)).map((p) => p.id)).toEqual(['relationship', 'kInverse']);
    expect(proportion.params(direct(2))[0]).toMatchObject({ kind: 'choice', options: ['direct', 'inverse'], default: 'direct' });
    expect(proportion.params(direct(2))[1]).toMatchObject({ kind: 'slider', min: 0.5, max: 2.5, step: 0.5, default: 2 });
    expect(proportion.params(inverse(12))[1]).toMatchObject({ kind: 'slider', min: 1, max: 25, step: 1, default: 12 });
  });

  it.each([
    [direct(2), 'en', 'y = 2x'],
    [direct(1), 'en', 'y = x'],
    [direct(2.5), 'id', 'y = 2,5x'],
    [direct(0.5), 'en', 'y = 0.5x'],
    [inverse(12), 'en', 'y = 12/x'],
  ] as const)('writes the formula %#', (values, lang, formula) => {
    expect(proportion.readout(values, lang).formula).toBe(formula);
  });

  it.each([
    [direct(2, 4), 'en', '(4, 8)', 'y ÷ x = 8 ÷ 4 = 2'],
    [direct(1, 4), 'en', '(4, 4)', 'y ÷ x = 4 ÷ 4 = 1'],
    [direct(2.5, 3), 'en', '(3, 7.5)', 'y ÷ x = 7.5 ÷ 3 = 2.5'],
    [inverse(12, 4), 'en', '(4, 3)', 'x × y = 4 × 3 = 12'],
    [inverse(12, 7), 'en', '(7, 12/7 ≈ 1.71)', 'x × y = 7 × 12/7 = 12'],
    [inverse(12, 9), 'en', '(9, 4/3 ≈ 1.33)', 'x × y = 9 × 4/3 = 12'],
    [inverse(12, 5), 'id', '(5; 2,4)', 'x × y = 5 × 2,4 = 12'],
    [direct(2.5, 3), 'id', '(3; 7,5)', 'y ÷ x = 7,5 ÷ 3 = 2,5'],
  ] as const)('reads the trace point and the invariant %#', (values, lang, trace, invariant) => {
    const readout = proportion.readout(values, lang);
    expect(readout.trace).toBe(trace);
    expect(readout.invariant).toBe(invariant);
  });

  it.each([
    [direct(2), 'en', ['2', '4', '6', '8', '10', '12']],
    [inverse(12), 'en', ['12', '6', '4', '3', '2.4', '2']],
    [inverse(12), 'id', ['12', '6', '4', '3', '2,4', '2']],
    [inverse(25), 'en', ['25', '12.5', '≈ 8.33', '6.25', '5', '≈ 4.17']],
  ] as const)('fills the table %#', (values, lang, ys) => {
    expect(proportion.table!(values, lang)).toEqual({ xs: [1, 2, 3, 4, 5, 6], ys });
  });

  it('keeps the trace point inside the axes for every k and x', () => {
    const ks = {
      direct: [0.5, 1, 1.5, 2, 2.5],
      inverse: Array.from({ length: 25 }, (_, i) => i + 1),
    };
    for (let x = 1; x <= 10; x++) {
      for (const k of ks.direct) {
        const y = proportion.curves(direct(k, x))[0].f(x);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(25);
      }
      for (const k of ks.inverse) {
        const y = proportion.curves(inverse(k, x))[0].f(x);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(25);
      }
    }
  });

  it('draws one primary curve over the whole x-axis', () => {
    const [curve] = proportion.curves(inverse(12));
    expect(curve).toMatchObject({ role: 'primary', domain: [0, 10] });
    expect(curve.f(4)).toBe(3);
    expect(proportion.curves(direct(2))[0].f(4)).toBe(8);
  });

  it('describes the graph for screen readers', () => {
    expect(proportion.description(direct(2), 'en')).toBe(
      'Graph of y = 2x for x from 0 to 10: a straight line through the origin. The point is at (4, 8).',
    );
    expect(proportion.description(direct(2), 'id')).toBe(
      'Grafik y = 2x untuk x dari 0 sampai 10: garis lurus yang melalui titik asal. Titiknya di (4; 8).',
    );
    expect(proportion.description(inverse(12, 7), 'id')).toBe(
      'Grafik y = 12/x untuk x dari 0 sampai 10: kurva yang turun tajam lalu melandai, tanpa pernah menyentuh sumbu. Titiknya di (7; 12/7 ≈ 1,71).',
    );
  });

  it('adds a caption for each relationship', () => {
    expect(proportion.readout(direct(2), 'en').caption).toBe('Direct proportion: y ÷ x is the same at every point.');
    expect(proportion.readout(inverse(12), 'en').caption).toBe('Inverse proportion: x × y is the same at every point.');
    expect(proportion.readout(direct(2), 'id').caption).toBe('Perbandingan senilai: y ÷ x sama di setiap titik.');
    expect(proportion.readout(inverse(12), 'id').caption).toBe('Perbandingan berbalik nilai: x × y sama di setiap titik.');
  });

  it('names its controls and its segments in both languages', () => {
    const en = proportion.text('en');
    expect(en.title).toBe('Simulation: direct and inverse proportion');
    expect(en.instructions).toBe('Choose a relationship and a constant, then move the point.');
    expect(en.labels).toMatchObject({
      relationship: 'Relationship',
      'relationship.direct': 'Direct: y = kx',
      'relationship.inverse': 'Inverse: y = k/x',
      kDirect: 'Constant k',
      kInverse: 'Constant k',
    });
    const id = proportion.text('id');
    expect(id.title).toBe('Simulasi: perbandingan senilai dan berbalik nilai');
    expect(id.labels).toMatchObject({
      relationship: 'Jenis perbandingan',
      'relationship.direct': 'Senilai: y = kx',
      'relationship.inverse': 'Berbalik: y = k/x',
      kDirect: 'Konstanta k',
    });
  });

  it('labels every visible control', () => {
    for (const values of [direct(2), inverse(12)]) {
      const labels = proportion.text('en').labels;
      for (const param of proportion.params(values)) {
        expect(labels[param.id]).toBeTruthy();
        if (param.kind === 'choice') for (const option of param.options) expect(labels[`${param.id}.${option}`]).toBeTruthy();
      }
    }
  });

  it('writes the remaining spec cases', () => {
    expect(proportion.readout(inverse(12, 7), 'id').trace).toBe('(7; 12/7 ≈ 1,71)');
    expect(proportion.readout(inverse(25, 3), 'en')).toMatchObject({ trace: '(3, 25/3 ≈ 8.33)', invariant: 'x × y = 3 × 25/3 = 25' });
    expect(proportion.readout(inverse(1, 4), 'en')).toMatchObject({ formula: 'y = 1/x', trace: '(4, 0.25)', invariant: 'x × y = 4 × 0.25 = 1' });
    expect(proportion.readout(direct(0.5, 4), 'en')).toMatchObject({ trace: '(4, 2)', invariant: 'y ÷ x = 2 ÷ 4 = 0.5' });
    expect(proportion.table!(inverse(1), 'en').ys).toEqual(['1', '0.5', '≈ 0.33', '0.25', '0.2', '≈ 0.17']);
  });
});
