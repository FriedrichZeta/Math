/**
 * Content queries used by pages. Reads Astro collections, converts them into the
 * plain shapes from `content-model.ts` and validates that everything fits together.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  buildSubjectTree,
  byOrder,
  validateContent,
  type ChapterInfo,
  type LessonInfo,
  type SubjectInfo,
  type SubjectTree,
} from './content-model';
import { url } from './url';

export type LessonEntry = CollectionEntry<'lessons'>;

interface ContentIndex {
  subjects: SubjectInfo[];
  chapters: ChapterInfo[];
  lessons: LessonInfo[];
  entries: Map<string, LessonEntry>;
}

let cache: Promise<ContentIndex> | undefined;

function splitId(id: string, parts: number, kind: string, folder: string): string[] {
  const segments = id.split('/');
  if (segments.length !== parts) {
    throw new Error(
      `${kind} "${id}" is in the wrong folder. Expected src/content/${folder}.`,
    );
  }
  return segments;
}

async function loadIndex(): Promise<ContentIndex> {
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
    };
  });

  validateContent(subjects, chapters, lessons);
  return { subjects, chapters, lessons, entries };
}

function index(): Promise<ContentIndex> {
  cache ??= loadIndex();
  return cache;
}

export async function getSubjects(): Promise<SubjectInfo[]> {
  return (await index()).subjects;
}

export async function getSubjectTree(subjectId: string): Promise<SubjectTree> {
  const { subjects, chapters, lessons } = await index();
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) throw new Error(`Unknown subject "${subjectId}"`);
  return buildSubjectTree(subject, chapters, lessons);
}

export async function getAllLessons(): Promise<LessonInfo[]> {
  return (await index()).lessons;
}

export async function getLessonEntry(id: string): Promise<LessonEntry> {
  const entry = (await index()).entries.get(id);
  if (!entry) throw new Error(`Unknown lesson "${id}"`);
  return entry;
}
