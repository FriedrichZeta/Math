/**
 * Reads the "meta" text after a code fence's language, e.g.
 *   ```python exercise expected="Hello, Ada!" hint="Change the name."
 */

export type RunnableLanguage = 'javascript' | 'python';

export interface RunnableCodeMeta {
  language: RunnableLanguage;
  mode: 'run' | 'exercise';
  expected?: string;
  hint?: string;
}

const LANGUAGES: Record<string, RunnableLanguage> = {
  js: 'javascript',
  javascript: 'javascript',
  py: 'python',
  python: 'python',
};

/** Splits meta into flags (`run`) and quoted values (`expected="…"`), handling \n and \" escapes. */
function tokenize(meta: string): { flags: Set<string>; values: Map<string, string> } {
  const flags = new Set<string>();
  const values = new Map<string, string>();
  for (const match of meta.matchAll(/([\w-]+)(?:="((?:[^"\\]|\\.)*)")?/g)) {
    const [, key, raw] = match;
    if (raw === undefined) flags.add(key);
    else values.set(key, raw.replace(/\\(.)/g, (_, c: string) => (c === 'n' ? '\n' : c)));
  }
  return { flags, values };
}

export function parseCodeMeta(lang: string | null, meta: string | null): RunnableCodeMeta | null {
  const { flags, values } = tokenize(meta ?? '');
  const mode = flags.has('exercise') ? 'exercise' : flags.has('run') ? 'run' : null;
  if (!mode) return null;

  const language = LANGUAGES[(lang ?? '').toLowerCase()];
  if (!language) {
    throw new Error(
      `Code blocks marked "run" or "exercise" must be js or python, not "${lang ?? 'no language'}".`,
    );
  }

  const result: RunnableCodeMeta = { language, mode };
  const expected = values.get('expected');
  if (mode === 'exercise') {
    if (expected === undefined) {
      throw new Error(
        'An exercise code block needs the output to check, e.g. ```python exercise expected="Hello"',
      );
    }
    result.expected = expected;
  }
  const hint = values.get('hint');
  if (hint !== undefined) result.hint = hint;
  return result;
}
