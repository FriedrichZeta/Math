import { describe, expect, it } from 'vitest';
import { url } from '../../src/lib/url';

describe('url', () => {
  it('returns the path unchanged when the site is served from the root', () => {
    expect(url('/programming/', '/')).toBe('/programming/');
  });

  it('prefixes the base path when the site is served from a sub-path', () => {
    expect(url('/programming/', '/Math/')).toBe('/Math/programming/');
  });

  it('handles a base without a trailing slash and a path without a leading slash', () => {
    expect(url('programming/basics/', '/Math')).toBe('/Math/programming/basics/');
  });

  it('returns the base for an empty path', () => {
    expect(url('', '/Math/')).toBe('/Math/');
    expect(url('/', '/')).toBe('/');
  });

  it('keeps hash fragments intact', () => {
    expect(url('/programming/#basics', '/Math/')).toBe('/Math/programming/#basics');
  });
});
