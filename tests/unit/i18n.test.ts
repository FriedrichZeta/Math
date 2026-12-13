import { describe, expect, it } from 'vitest';
import { LANGS, LANG_NAMES, isLang } from '../../src/i18n/locales';
import { langFromPath, localizePath } from '../../src/i18n/paths';
import { t } from '../../src/i18n';

describe('localizePath', () => {
  it('puts Indonesian pages under /id/', () => {
    expect(localizePath('/', 'id')).toBe('/id/');
    expect(localizePath('/physics/kinematics/uniform-linear-motion/', 'id')).toBe(
      '/id/physics/kinematics/uniform-linear-motion/',
    );
    expect(localizePath('/mathematics/#algebra', 'id')).toBe('/id/mathematics/#algebra');
  });

  it('leaves English paths unchanged', () => {
    expect(localizePath('/physics/', 'en')).toBe('/physics/');
    expect(localizePath('/', 'en')).toBe('/');
  });
});

describe('langFromPath', () => {
  it('reads the language from the address, after the base', () => {
    expect(langFromPath('/id/physics/', '/')).toBe('id');
    expect(langFromPath('/id/', '/')).toBe('id');
    expect(langFromPath('/Math/id/', '/Math/')).toBe('id');
    expect(langFromPath('/Math/id/physics/', '/Math')).toBe('id');
  });

  it('is English otherwise', () => {
    expect(langFromPath('/', '/')).toBe('en');
    expect(langFromPath('/identity/', '/')).toBe('en');
    expect(langFromPath('/Math/physics/', '/Math/')).toBe('en');
  });
});

describe('languages', () => {
  it('lists English and Indonesian with their own names', () => {
    expect(LANGS).toEqual(['en', 'id']);
    expect(LANG_NAMES).toEqual({ en: 'English', id: 'Bahasa Indonesia' });
  });

  it('recognises language codes', () => {
    expect(isLang('id')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('fr')).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });
});

/** Every leaf of a dictionary as [path, text], calling functions with sample numbers. */
function leaves(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value === 'function') return [[path, String(value(1, 2, 3))]];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => leaves(v, path ? `${path}.${k}` : k));
}

describe('dictionaries', () => {
  it('Indonesian has every English string, none empty', () => {
    const en = leaves(t('en'));
    const id = new Map(leaves(t('id')));
    for (const [key] of en) {
      expect(id.has(key), `missing Indonesian "${key}"`).toBe(true);
      expect(id.get(key)!.trim(), `empty Indonesian "${key}"`).not.toBe('');
    }
    expect(id.size).toBe(en.length);
  });

  it('formats sentences with numbers per language', () => {
    expect(t('en').quiz.result(3, 5, 60)).toBe('You got 3 of 5 right (60%)');
    expect(t('id').quiz.result(3, 5, 60)).toBe('Kamu menjawab benar 3 dari 5 soal (60%)');
    expect(t('en').progress.completedCount(0, 1)).toBe('0 of 1 lesson completed');
    expect(t('en').progress.completedCount(2, 5)).toBe('2 of 5 lessons completed');
    expect(t('id').progress.completedCount(2, 5)).toBe('2 dari 5 pelajaran selesai');
    expect(t('en').subject.summary(1, 2, 30)).toBe('1 chapter · 2 lessons · about 30 min');
    expect(t('id').subject.summary(1, 2, 30)).toBe('1 bab · 2 pelajaran · sekitar 30 menit');
  });
});
