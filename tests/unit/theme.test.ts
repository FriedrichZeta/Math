import { describe, expect, it } from 'vitest';
import { THEME_KEY, nextPreference, readPreference, resolveTheme } from '../../src/lib/theme';

describe('nextPreference', () => {
  it('cycles light → dark → system → light', () => {
    expect(nextPreference('light')).toBe('dark');
    expect(nextPreference('dark')).toBe('system');
    expect(nextPreference('system')).toBe('light');
  });
});

describe('resolveTheme', () => {
  it('uses an explicit choice regardless of the system setting', () => {
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
  });

  it('follows the system setting for "system"', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});

describe('readPreference', () => {
  it('reads a saved preference', () => {
    expect(readPreference({ getItem: (k) => (k === THEME_KEY ? 'dark' : null) })).toBe('dark');
  });

  it('falls back to "system" for missing or unknown values', () => {
    expect(readPreference({ getItem: () => null })).toBe('system');
    expect(readPreference({ getItem: () => 'purple' })).toBe('system');
  });

  it('falls back to "system" when storage throws', () => {
    expect(
      readPreference({
        getItem: () => {
          throw new Error('SecurityError');
        },
      }),
    ).toBe('system');
  });

  it('falls back to "system" when there is no storage', () => {
    expect(readPreference(null)).toBe('system');
  });
});
