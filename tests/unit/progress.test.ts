import { describe, expect, it, vi } from 'vitest';
import {
  PROGRESS_KEY,
  countCompleted,
  createProgressStore,
  getStatus,
  markCompleted,
  markOpened,
  parseProgress,
  recordQuizResult,
  type ProgressData,
} from '../../src/lib/progress';

const T1 = new Date('2026-12-13T10:00:00Z');
const T2 = new Date('2026-12-13T11:00:00Z');
const ID = 'programming/basics/variables-and-data-types';
const empty: ProgressData = { lessons: {} };

/** In-memory Storage stand-in. */
function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
    data,
  };
}

/** Storage that throws on every call, like Safari private mode or blocked storage. */
const brokenStorage = {
  getItem: () => {
    throw new Error('SecurityError');
  },
  setItem: () => {
    throw new Error('QuotaExceededError');
  },
  removeItem: () => {
    throw new Error('SecurityError');
  },
};

describe('parseProgress', () => {
  it('returns empty progress for missing data', () => {
    expect(parseProgress(null)).toEqual(empty);
  });

  it('returns empty progress for corrupt JSON', () => {
    expect(parseProgress('{not json')).toEqual(empty);
  });

  it('returns empty progress for JSON of the wrong shape', () => {
    expect(parseProgress('[1,2,3]')).toEqual(empty);
    expect(parseProgress('{"lessons": "nope"}')).toEqual(empty);
  });

  it('drops individual lesson records that are invalid and keeps valid ones', () => {
    const raw = JSON.stringify({
      lessons: {
        good: { status: 'completed', bestScore: 0.9, updatedAt: T1.toISOString() },
        bad: { status: 'finished' },
      },
    });
    expect(parseProgress(raw)).toEqual({
      lessons: { good: { status: 'completed', bestScore: 0.9, updatedAt: T1.toISOString() } },
    });
  });
});

describe('progress transitions', () => {
  it('marks a lesson in progress when opened', () => {
    const d = markOpened(empty, ID, T1);
    expect(getStatus(d, ID)).toBe('in-progress');
    expect(d.lessons[ID].updatedAt).toBe(T1.toISOString());
  });

  it('never downgrades a completed lesson when it is opened again', () => {
    const done = markCompleted(empty, ID, T1);
    expect(getStatus(markOpened(done, ID, T2), ID)).toBe('completed');
  });

  it('keeps a failed quiz attempt in progress and records the score', () => {
    const d = recordQuizResult(empty, ID, 0.6, 0.7, T1);
    expect(d.lessons[ID]).toEqual({ status: 'in-progress', bestScore: 0.6, updatedAt: T1.toISOString() });
  });

  it('completes the lesson when the score reaches the pass score', () => {
    expect(getStatus(recordQuizResult(empty, ID, 0.7, 0.7, T1), ID)).toBe('completed');
    expect(getStatus(recordQuizResult(empty, ID, 0.8, 0.7, T1), ID)).toBe('completed');
  });

  it('keeps completion and the best score after a worse retry', () => {
    const passed = recordQuizResult(empty, ID, 0.8, 0.7, T1);
    const retried = recordQuizResult(passed, ID, 0.5, 0.7, T2);
    expect(retried.lessons[ID]).toEqual({ status: 'completed', bestScore: 0.8, updatedAt: T2.toISOString() });
  });

  it('does not mutate the input', () => {
    const before = markOpened(empty, ID, T1);
    const snapshot = structuredClone(before);
    recordQuizResult(before, ID, 1, 0.7, T2);
    expect(before).toEqual(snapshot);
  });

  it('reports not-started for unknown lessons', () => {
    expect(getStatus(empty, 'x/y/z')).toBe('not-started');
  });

  it('counts completed lessons among the given ids only', () => {
    let d = markCompleted(empty, 'a', T1);
    d = markCompleted(d, 'b', T1);
    d = markOpened(d, 'c', T1);
    expect(countCompleted(d, ['a', 'c', 'z'])).toBe(1);
  });
});

describe('createProgressStore', () => {
  it('loads saved progress and persists updates', () => {
    const storage = memoryStorage({ [PROGRESS_KEY]: JSON.stringify(markOpened(empty, ID, T1)) });
    const store = createProgressStore(storage);
    expect(getStatus(store.get(), ID)).toBe('in-progress');
    store.update((d) => markCompleted(d, ID, T2));
    expect(getStatus(parseProgress(storage.data.get(PROGRESS_KEY) ?? null), ID)).toBe('completed');
  });

  it('notifies subscribers on update and stops after unsubscribe', () => {
    const store = createProgressStore(memoryStorage());
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.update((d) => markOpened(d, ID, T1));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.update((d) => markCompleted(d, ID, T1));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('keeps working in memory when storage throws', () => {
    const store = createProgressStore(brokenStorage);
    const listener = vi.fn();
    store.subscribe(listener);
    expect(store.get()).toEqual(empty);
    store.update((d) => markOpened(d, ID, T1));
    expect(getStatus(store.get(), ID)).toBe('in-progress');
    expect(listener).toHaveBeenCalledTimes(1);
    store.reset();
    expect(store.get()).toEqual(empty);
  });

  it('works with no storage at all (server rendering)', () => {
    const store = createProgressStore(null);
    store.update((d) => markOpened(d, ID, T1));
    expect(getStatus(store.get(), ID)).toBe('in-progress');
  });

  it('reset clears saved progress and notifies', () => {
    const storage = memoryStorage();
    const store = createProgressStore(storage);
    store.update((d) => markOpened(d, ID, T1));
    const listener = vi.fn();
    store.subscribe(listener);
    store.reset();
    expect(store.get()).toEqual(empty);
    expect(storage.data.has(PROGRESS_KEY)).toBe(false);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('reloads from storage when another tab changes it', () => {
    const storage = memoryStorage();
    const store = createProgressStore(storage);
    const listener = vi.fn();
    store.subscribe(listener);
    storage.data.set(PROGRESS_KEY, JSON.stringify(markCompleted(empty, ID, T1)));
    store.reload();
    expect(getStatus(store.get(), ID)).toBe('completed');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('returns the same snapshot object between changes (needed by useSyncExternalStore)', () => {
    const store = createProgressStore(memoryStorage());
    expect(store.get()).toBe(store.get());
  });
});
