/**
 * Content queries used by pages. Reads Astro collections, converts them into the
 * plain shapes from `content-model.ts` and validates that everything fits together.
 * English is the source of structure; other languages overlay their translations
 * and fall back to English where a file is missing.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  applyTranslations,
  buildSubjectTree,
  byOrder,
  validateContent,
  validateTranslations,
  type ChapterInfo,
  type ContentSet,
  type LessonInfo,
  type SubjectInfo,
  type SubjectTree,
  type Translations,
} from './content-model';
import type { Lang } from '../i18n/locales';
import { url } from './url';

/** A lesson file: English, or a translation (which has the same body fields). */
export type LessonEntry = CollectionEntry<'lessons'> | CollectionEntry<'lessonsId'>;

interface ContentIndex extends ContentSet {
  /** The file to render for each lesson id (translation, or English as fallback). */
  entries: Map<string, LessonEntry>;
}

const cache = new Map<Lang, Promise<ContentIndex>>();

function splitId(id: string, parts: number, kind: string, folder: string): string[] {
  const segments = id.split('/');
  if (segments.length !== parts) {
    throw new Error(
      `${kind} "${id}" is in the wrong folder. Expected src/content/${folder}.`,
    );
  }
  return segments;
}

async function loadEnglish(): Promise<ContentIndex> {
  const [subjectEntries, chapterEntries, lessonEntries] = await Promise.all([
    getCollection('subjects'),
    getCollection('chapters'),
    getCollection('lessons'),
  ]);

  const subjects: SubjectInfo[] = subjectEntries
    .map((e) => ({ id: e.id, ...e.data }))
    .sort(byOrder);

  const chapters: ChapterInfo[] = chapterEntries.map((e) => {
    const [subject, slug] = splitId(e.id, 2, 'Chapter', 'chapters/{subject}/{chapter}.yaml');
    return { id: e.id, subject, slug, ...e.data };
  });

  const entries = new Map<string, LessonEntry>();
  const lessons: LessonInfo[] = lessonEntries.map((e) => {
    const [subject, chapter, slug] = splitId(
      e.id,
      3,
      'Lesson',
      'lessons/{subject}/{chapter}/{lesson}.mdx',
    );
    entries.set(e.id, e);
    return {
      id: e.id,
      subject,
      chapter,
      slug,
      title: e.data.title,
      description: e.data.description,
      order: e.data.order,
      duration: e.data.duration,
      level: e.data.level,
      href: url(`/${subject}/${chapter}/${slug}/`),
      translated: true,
    };
  });

  validateContent(subjects, chapters, lessons);
  return { subjects, chapters, lessons, entries };
}

async function loadIndonesian(): Promise<ContentIndex> {
  const english = await index('en');
  const [subjectEntries, chapterEntries, lessonEntries] = await Promise.all([
    getCollection('subjectsId'),
    getCollection('chaptersId'),
    getCollection('lessonsId'),
  ]);

  const tr: Translations = {
    subjects: new Map(subjectEntries.map((e) => [e.id, e.data])),
    chapters: new Map(chapterEntries.map((e) => [e.id, e.data])),
    lessons: new Map(
      lessonEntries.map((e) => [
        e.id,
        { ...e.data, objectives: e.data.objectives, hasQuiz: e.data.quiz !== undefined },
      ]),
    ),
  };
  const englishHasQuiz = new Map(
    [...english.entries].map(([id, entry]) => [id, entry.data.quiz !== undefined]),
  );
  validateTranslations(english, tr, englishHasQuiz);

  const entries = new Map<string, LessonEntry>(english.entries);
  for (const e of lessonEntries) entries.set(e.id, e);
  return { ...applyTranslations(english, tr, 'id'), entries };
}

function index(lang: Lang): Promise<ContentIndex> {
  let result = cache.get(lang);
  if (!result) {
    result = lang === 'en' ? loadEnglish() : loadIndonesian();
    cache.set(lang, result);
  }
  return result;
}

export async function getSubjects(lang: Lang = 'en'): Promise<SubjectInfo[]> {
  return (await index(lang)).subjects;
}

export async function getSubjectTree(subjectId: string, lang: Lang = 'en'): Promise<SubjectTree> {
  const { subjects, chapters, lessons } = await index(lang);
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) throw new Error(`Unknown subject "${subjectId}"`);
  return buildSubjectTree(subject, chapters, lessons);
}

export async function getAllLessons(lang: Lang = 'en'): Promise<LessonInfo[]> {
  return (await index(lang)).lessons;
}

/** The file to render for a lesson, and whether it is in the requested language. */
export async function getLessonEntry(
  id: string,
  lang: Lang = 'en',
): Promise<{ entry: LessonEntry; translated: boolean }> {
  const { entries, lessons } = await index(lang);
  const entry = entries.get(id);
  const lesson = lessons.find((l) => l.id === id);
  if (!entry || !lesson) throw new Error(`Unknown lesson "${id}"`);
  return { entry, translated: lesson.translated };
}
