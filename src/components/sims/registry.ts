/**
 * Simulations lessons can embed with <Simulation name="…" />. When adding one, also
 * render it in src/components/content/Simulation.astro. Function grapher presets are
 * listed in src/lib/math/grapher/names.ts and need no change here or there.
 */
import { GRAPHER_PRESETS, type GrapherPresetName } from '../../lib/math/grapher/names';

export const SIMULATIONS = ['uniform-motion', 'number-line', 'fraction-line', ...GRAPHER_PRESETS] as const;
export type SimulationName = (typeof SIMULATIONS)[number];

export function assertSimulation(name: string): SimulationName {
  if (!(SIMULATIONS as readonly string[]).includes(name)) {
    throw new Error(`Unknown simulation "${name}". Available: ${SIMULATIONS.join(', ')}.`);
  }
  return name as SimulationName;
}

/** Whether a simulation is drawn by the function grapher. */
export function isGrapherPreset(name: string): name is GrapherPresetName {
  return (GRAPHER_PRESETS as readonly string[]).includes(name);
}
