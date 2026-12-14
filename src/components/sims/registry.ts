/**
 * Simulations lessons can embed with <Simulation name="…" />. When adding one, also
 * render it in src/components/content/Simulation.astro.
 */
export const SIMULATIONS = ['uniform-motion', 'number-line', 'fraction-line'] as const;
export type SimulationName = (typeof SIMULATIONS)[number];

export function assertSimulation(name: string): SimulationName {
  if (!(SIMULATIONS as readonly string[]).includes(name)) {
    throw new Error(`Unknown simulation "${name}". Available: ${SIMULATIONS.join(', ')}.`);
  }
  return name as SimulationName;
}
