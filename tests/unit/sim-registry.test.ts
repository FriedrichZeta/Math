import { describe, expect, it } from 'vitest';
import { SIMULATIONS, assertSimulation, isGrapherPreset } from '../../src/components/sims/registry';
import { GRAPHER_PRESETS } from '../../src/lib/math/grapher/names';

describe('simulation registry', () => {
  it('knows the uniform motion simulation', () => {
    expect(SIMULATIONS).toContain('uniform-motion');
    expect(assertSimulation('uniform-motion')).toBe('uniform-motion');
  });

  it('knows both modes of the number line', () => {
    expect(assertSimulation('number-line')).toBe('number-line');
    expect(assertSimulation('fraction-line')).toBe('fraction-line');
  });

  it('knows every function grapher preset', () => {
    expect(SIMULATIONS).toEqual(['uniform-motion', 'number-line', 'fraction-line', ...GRAPHER_PRESETS]);
    expect(assertSimulation('proportion-grapher')).toBe('proportion-grapher');
    expect(isGrapherPreset('proportion-grapher')).toBe(true);
    expect(isGrapherPreset('number-line')).toBe(false);
  });

  it('rejects unknown names with the list of available simulations', () => {
    expect(() => assertSimulation('nope')).toThrow(
      'Unknown simulation "nope". Available: uniform-motion, number-line, fraction-line, proportion-grapher.',
    );
  });
});
