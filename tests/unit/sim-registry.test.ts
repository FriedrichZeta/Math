import { describe, expect, it } from 'vitest';
import { SIMULATIONS, assertSimulation } from '../../src/components/sims/registry';

describe('simulation registry', () => {
  it('knows the uniform motion simulation', () => {
    expect(SIMULATIONS).toContain('uniform-motion');
    expect(assertSimulation('uniform-motion')).toBe('uniform-motion');
  });

  it('rejects unknown names with the list of available simulations', () => {
    expect(() => assertSimulation('nope')).toThrow('Unknown simulation "nope". Available: uniform-motion.');
  });
});
