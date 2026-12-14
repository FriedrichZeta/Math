/** The site's languages. English is the default and the source of structure. */
export const LANGS = ['en', 'id'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';

/** Each language's name, written in that language (so anyone can find their own). */
export const LANG_NAMES: Record<Lang, string> = { en: 'English', id: 'Bahasa Indonesia' };

export function isLang(value: string | undefined): value is Lang {
  return (LANGS as readonly string[]).includes(value ?? '');
}
