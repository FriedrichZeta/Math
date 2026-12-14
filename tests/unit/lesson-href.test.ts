import { describe, expect, it } from 'vitest';
import { lessonHref } from '../../src/i18n/paths';

describe('lessonHref', () => {
  it.each([
    ['/mathematics/arithmetic/fractions/', 'en', '/', '/mathematics/arithmetic/fractions/'],
    ['/mathematics/arithmetic/fractions/', 'id', '/', '/id/mathematics/arithmetic/fractions/'],
    ['/mathematics/arithmetic/fractions/', 'en', '/Math/', '/Math/mathematics/arithmetic/fractions/'],
    ['/mathematics/arithmetic/fractions/', 'id', '/Math/', '/Math/id/mathematics/arithmetic/fractions/'],
    ['/mathematics/#arithmetic', 'id', '/', '/id/mathematics/#arithmetic'],
    ['/mathematics/arithmetic/fractions/', 'id', '/Math', '/Math/id/mathematics/arithmetic/fractions/'],
  ] as const)('localises the root-relative path %s (%s, base %s)', (raw, lang, base, expected) => {
    expect(lessonHref(raw, lang, base)).toBe(expected);
  });

  it.each([
    ['https://openstax.org/'],
    ['#worked-examples'],
    ['//example.com/x'],
    ['mailto:someone@example.com'],
    ['fractions/'],
  ])('leaves %s unchanged', (raw) => {
    expect(lessonHref(raw, 'id', '/')).toBe(raw);
    expect(lessonHref(raw, 'en', '/Math/')).toBe(raw);
  });
});
