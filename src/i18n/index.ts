/** Interface text for a language: `t(lang).quiz.correct`. */
import { en, type Dictionary } from './en';
import { id } from './id';
import type { Lang } from './locales';

const DICTIONARIES: Record<Lang, Dictionary> = { en, id };

export function t(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}

export type { Dictionary };
