/**
 * Learning progress, saved in localStorage (no login).
 *
 * Pure functions describe how progress changes; `createProgressStore` adds saving,
 * loading and change notifications. Storage failures (private mode, blocked storage,
 * full quota) never break the page: progress is then kept in memory for the visit.
 */

export const PROGRESS_KEY = 'learn:progress:v1';

export type LessonStatus = 'not-started' | 'in-progress' | 'completed';

export interface LessonProgress {
  status: Exclude<LessonStatus, 'not-started'>;
  /** Best quiz score so far, from 0 to 1. */
  bestScore?: number;
  updatedAt: string;
}

export interface ProgressData {
  lessons: Record<string, LessonProgress>;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const emptyProgress = (): ProgressData => ({ lessons: {} });

function isLessonProgress(value: unknown): value is LessonProgress {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.status === 'in-progress' || v.status === 'completed') &&
    typeof v.updatedAt === 'string' &&
    (v.bestScore === undefined || typeof v.bestScore === 'number')
  );
}

/** Reads saved progress, ignoring anything corrupt or of an unknown shape. */
export function parseProgress(raw: string | null): ProgressData {
  if (!raw) return emptyProgress();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return emptyProgress();
  }
  const lessons = (parsed as { lessons?: unknown } | null)?.lessons;
  if (typeof lessons !== 'object' || lessons === null || Array.isArray(lessons)) {
    return emptyProgress();
  }
  const result = emptyProgress();
  for (const [id, record] of Object.entries(lessons)) {
    if (isLessonProgress(record)) result.lessons[id] = record;
  }
  return result;
}

function withLesson(data: ProgressData, id: string, record: LessonProgress): ProgressData {
  return { ...data, lessons: { ...data.lessons, [id]: record } };
}

export function getStatus(data: ProgressData, id: string): LessonStatus {
  return data.lessons[id]?.status ?? 'not-started';
}

/** Opening a lesson marks it in progress, but never downgrades a completed lesson. */
export function markOpened(data: ProgressData, id: string, now: Date): ProgressData {
  const current = data.lessons[id];
  if (current?.status === 'completed') return data;
  return withLesson(data, id, { ...current, status: 'in-progress', updatedAt: now.toISOString() });
}

export function markCompleted(data: ProgressData, id: string, now: Date): ProgressData {
  return withLesson(data, id, { ...data.lessons[id], status: 'completed', updatedAt: now.toISOString() });
}

/** Records a quiz attempt. Passing completes the lesson; the best score is kept. */
export function recordQuizResult(
  data: ProgressData,
  id: string,
  score: number,
  passScore: number,
  now: Date,
): ProgressData {
  const current = data.lessons[id];
  const passed = score >= passScore || current?.status === 'completed';
  return withLesson(data, id, {
    status: passed ? 'completed' : 'in-progress',
    bestScore: Math.max(score, current?.bestScore ?? 0),
    updatedAt: now.toISOString(),
  });
}

export function countCompleted(data: ProgressData, ids: string[]): number {
  return ids.filter((id) => getStatus(data, id) === 'completed').length;
}

export interface ProgressStore {
  get(): ProgressData;
  update(fn: (data: ProgressData) => ProgressData): void;
  reset(): void;
  /** Re-reads storage (e.g. after another tab changed it) and notifies if needed. */
  reload(): void;
  subscribe(listener: () => void): () => void;
}

export function createProgressStore(storage: StorageLike | null): ProgressStore {
  const listeners = new Set<() => void>();

  const read = (): ProgressData => {
    try {
      return parseProgress(storage?.getItem(PROGRESS_KEY) ?? null);
    } catch {
      return emptyProgress();
    }
  };

  let current = read();

  const set = (next: ProgressData) => {
    current = next;
    listeners.forEach((listener) => listener());
  };

  return {
    get: () => current,
    update(fn) {
      const next = fn(current);
      try {
        storage?.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Storage unavailable: keep progress in memory for this visit.
      }
      set(next);
    },
    reset() {
      try {
        storage?.removeItem(PROGRESS_KEY);
      } catch {
        // Ignore: nothing we can do, memory is cleared below.
      }
      set(emptyProgress());
    },
    reload() {
      set(read());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function browserStorage(): StorageLike | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // Accessing localStorage itself can throw when storage is blocked.
  }
}

/** The app-wide store. Shared by all islands on a page; synced across tabs. */
export const progressStore: ProgressStore = createProgressStore(browserStorage());

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === PROGRESS_KEY || event.key === null) progressStore.reload();
  });
}
