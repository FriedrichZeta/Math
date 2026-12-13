import { describe, expect, it } from 'vitest';
import { parseCodeMeta } from '../../src/lib/runner/code-meta';

describe('parseCodeMeta', () => {
  it('ignores ordinary code blocks', () => {
    expect(parseCodeMeta('js', null)).toBeNull();
    expect(parseCodeMeta('python', 'title="x"')).toBeNull();
    expect(parseCodeMeta(null, null)).toBeNull();
  });

  it('recognises runnable blocks and normalises the language', () => {
    expect(parseCodeMeta('js', 'run')).toEqual({ language: 'javascript', mode: 'run' });
    expect(parseCodeMeta('javascript', 'run')).toEqual({ language: 'javascript', mode: 'run' });
    expect(parseCodeMeta('py', 'run')).toEqual({ language: 'python', mode: 'run' });
    expect(parseCodeMeta('python', 'run')).toEqual({ language: 'python', mode: 'run' });
  });

  it('reads the expected output and hint of an exercise', () => {
    expect(parseCodeMeta('python', 'exercise expected="Hello, Ada!" hint="Change the name."')).toEqual({
      language: 'python',
      mode: 'exercise',
      expected: 'Hello, Ada!',
      hint: 'Change the name.',
    });
  });

  it('supports \\n and \\" escapes in quoted values', () => {
    expect(parseCodeMeta('js', 'exercise expected="1\\n2" hint="Say \\"hi\\""')).toEqual({
      language: 'javascript',
      mode: 'exercise',
      expected: '1\n2',
      hint: 'Say "hi"',
    });
  });

  it('rejects an exercise without expected output', () => {
    expect(() => parseCodeMeta('js', 'exercise')).toThrow(/expected="/);
  });

  it('rejects run/exercise on languages that cannot run in the browser', () => {
    expect(() => parseCodeMeta('java', 'run')).toThrow(
      'Code blocks marked "run" or "exercise" must be js or python, not "java".',
    );
  });
});
