import { describe, expect, it } from 'vitest';
import { CALLOUT_TYPES, calloutConfig } from '../../src/lib/callout';

describe('calloutConfig', () => {
  it('supports tip, note and warning', () => {
    expect(CALLOUT_TYPES).toEqual(['tip', 'note', 'warning']);
  });

  it('gives each type a readable default label', () => {
    expect(calloutConfig('tip').label).toBe('Tip');
    expect(calloutConfig('note').label).toBe('Note');
    expect(calloutConfig('warning').label).toBe('Watch out');
  });

  it('rejects an unknown type with a message listing the allowed types', () => {
    expect(() => calloutConfig('tipp')).toThrow(
      'Unknown callout type "tipp". Use one of: tip, note, warning.',
    );
  });
});
