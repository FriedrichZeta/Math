/** Every grapher preset by name. A name in names.ts without a preset fails `astro check`. */
import type { GrapherPresetName } from './names';
import { proportion } from './proportion';
import type { GrapherPreset } from './types';

export const PRESETS: Record<GrapherPresetName, GrapherPreset> = {
  'proportion-grapher': proportion,
};
