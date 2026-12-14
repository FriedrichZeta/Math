/**
 * Addresses per language. Pages are identified by their English ("unlocalized")
 * path, e.g. `/physics/`; other languages add a prefix: `/id/physics/`.
 */
import { url } from '../lib/url';
import { DEFAULT_LANG, isLang, type Lang } from './locales';

/** The path of a page in a language, without the site base. */
export function localizePath(path: string, lang: Lang): string {
  if (lang === DEFAULT_LANG) return path;
  return `/${lang}/${path.replace(/^\/+/, '')}`;
}

/** A ready-to-use link to a page in a language (respects the site base). */
export function href(path: string, lang: Lang): string {
  return url(localizePath(path, lang));
}

/** Which language a page address belongs to. */
export function langFromPath(pathname: string, base: string = import.meta.env.BASE_URL ?? '/'): Lang {
  const prefix = base.endsWith('/') ? base : `${base}/`;
  const rest = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname.replace(/^\/+/, '');
  const first = rest.split('/')[0];
  return isLang(first) ? first : DEFAULT_LANG;
}

/**
 * A link written in lesson text, ready for the current page. Root-relative paths
 * (`/mathematics/arithmetic/fractions/`) get the language prefix and the site base;
 * anything else (other sites, `#anchors`, `//host` links, relative paths) is unchanged.
 */
export function lessonHref(raw: string, lang: Lang, base: string = import.meta.env.BASE_URL ?? '/'): string {
  if (!raw.startsWith('/') || raw.startsWith('//')) return raw;
  return url(localizePath(raw, lang), base);
}
