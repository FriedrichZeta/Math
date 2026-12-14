/**
 * Names of the grapher presets lessons can embed with <Simulation name="…" />. Kept apart
 * from the presets themselves so the simulation registry can import it cheaply.
 */
export const GRAPHER_PRESETS = ['proportion-grapher'] as const;
export type GrapherPresetName = (typeof GRAPHER_PRESETS)[number];
