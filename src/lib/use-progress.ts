import { useSyncExternalStore } from 'react';
import { progressStore, type ProgressData } from './progress';

const serverSnapshot: ProgressData = { lessons: {} };

/**
 * React hook returning the current progress and re-rendering on every change.
 * During server rendering (and the first client render) progress is empty, so
 * components must reserve space for status UI to avoid layout shift.
 */
export function useProgress(): ProgressData {
  return useSyncExternalStore(progressStore.subscribe, progressStore.get, () => serverSnapshot);
}
