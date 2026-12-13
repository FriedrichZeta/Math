/**
 * Builds an internal link that respects Astro's `base` setting, so the site keeps
 * working when hosted under a sub-path (for example GitHub Pages at `/Math/`).
 *
 * @param path - Site-relative path such as `/programming/` or `programming/#basics`.
 * @param base - Base path; defaults to the one Astro was configured with.
 */
export function url(path: string, base: string = import.meta.env.BASE_URL ?? '/'): string {
  const normalisedBase = base.endsWith('/') ? base : `${base}/`;
  const relative = path.replace(/^\/+/, '');
  return `${normalisedBase}${relative}`;
}
