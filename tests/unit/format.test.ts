import { describe, expect, it } from 'vitest';
import { formatConsoleArgs, trimPythonTraceback } from '../../src/lib/runner/format';

describe('formatConsoleArgs', () => {
  it('prints strings without quotes and joins arguments with spaces', () => {
    expect(formatConsoleArgs(['Hello,', 'Ada', 16])).toBe('Hello, Ada 16');
  });

  it('prints primitive values as written', () => {
    expect(formatConsoleArgs([true, null, undefined, 3.5])).toBe('true null undefined 3.5');
  });

  it('prints arrays and objects compactly', () => {
    expect(formatConsoleArgs([[1, 'a', [2]]])).toBe("[1, 'a', [2]]");
    expect(formatConsoleArgs([{ name: 'Ada', age: 16 }])).toBe("{ name: 'Ada', age: 16 }");
    expect(formatConsoleArgs([{}])).toBe('{}');
  });

  it('prints errors as Name: message', () => {
    expect(formatConsoleArgs([new TypeError('bad')])).toBe('TypeError: bad');
  });
});

describe('trimPythonTraceback', () => {
  const pyodideTrace = [
    'Traceback (most recent call last):',
    '  File "/lib/python314.zip/_pyodide/_base.py", line 597, in eval_code_async',
    '    await CodeRunner(',
    '  File "/lib/python314.zip/_pyodide/_base.py", line 411, in run_async',
    '    coroutine = eval(self.code, globals, locals)',
    '  File "<exec>", line 3, in <module>',
    '    print(1 / 0)',
    'ZeroDivisionError: division by zero',
  ].join('\n');

  it('keeps only the frames from the student’s code and the error line', () => {
    expect(trimPythonTraceback(pyodideTrace)).toBe(
      [
        'Traceback (most recent call last):',
        '  File "<exec>", line 3, in <module>',
        '    print(1 / 0)',
        'ZeroDivisionError: division by zero',
      ].join('\n'),
    );
  });

  it('keeps a syntax error report intact', () => {
    const syntax = '  File "<exec>", line 1\n    print("hi"\n         ^\nSyntaxError: \'(\' was never closed';
    expect(trimPythonTraceback(syntax)).toBe(syntax);
  });
});
