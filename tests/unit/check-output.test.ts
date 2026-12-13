import { describe, expect, it } from 'vitest';
import { capOutput, checkOutput } from '../../src/lib/runner/check-output';

describe('checkOutput', () => {
  it('accepts identical output', () => {
    expect(checkOutput('Ada is 16 years old', 'Ada is 16 years old')).toBe(true);
  });

  it('ignores a trailing newline, trailing spaces and Windows line endings', () => {
    expect(checkOutput('1  \r\n2\r\n\r\n', '1\n2')).toBe(true);
  });

  it('rejects different text, including case and leading spaces', () => {
    expect(checkOutput('ada is 16 years old', 'Ada is 16 years old')).toBe(false);
    expect(checkOutput('  Ada', 'Ada')).toBe(false);
    expect(checkOutput('1\n2', '1\n3')).toBe(false);
  });
});

describe('capOutput', () => {
  it('keeps short output unchanged', () => {
    expect(capOutput(['a', 'b'], 3)).toEqual(['a', 'b']);
  });

  it('cuts long output and says so', () => {
    expect(capOutput(['1', '2', '3', '4'], 2)).toEqual(['1', '2', '… output truncated after 2 lines']);
  });
});
