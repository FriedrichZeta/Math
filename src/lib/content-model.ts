/**
 * Pure functions describing how subjects, chapters and lessons fit together.
 * No Astro imports here, so everything is unit-testable.
 */
import { href as localizedHref } from '../i18n/paths';
import type { Lang } from '../i18n/locales';

export type SubjectIcon = 'code' | 'sigma' | 'atom';

export interface SubjectInfo {
  id: string;
  title: string;
  description: string;
  icon: SubjectIcon;
  order: number;
}

export interface ChapterInfo {
  /** "subject/chapter" */
  id: string;
  subject: string;
  slug: string;
  title: string;
  description: string;
  order: number;
}

export interface LessonInfo {
  /** "subject/chapter/lesson" */
  id: string;
  subject: string;
  chapter: string;
  slug: string;
  title: string;
  description: string;
  order: number;
  duration: number;
  level: 'basic' | 'intermediate';
  href: string;
  /** False when this language has no translation and the English text is shown. */
  translated: boolean;
}

export interface SubjectTree {
  subject: SubjectInfo;
  chapters: { chapter: ChapterInfo; lessons: LessonInfo[] }[];
}

/** Sort by `order`, then alphabetically by title so ties are stable. */
export function byOrder<T extends { order: number; title: string }>(a: T, b: T): number {
  return a.order - b.order || a.title.localeCompare(b.title);
}

export function buildSubjectTree(
  subject: SubjectInfo,
  chapters: ChapterInfo[],
  lessons: LessonInfo[],
): SubjectTree {
  return {
    subject,
    chapters: chapters
      .filter((c) => c.subject === subject.id)
      .sort(byOrder)
      .map((chapter) => ({
        chapter,
        lessons: lessons
          .filter((l) => l.subject === subject.id && l.chapter === chapter.slug)
          .sort(byOrder),
      })),
  };
}

export function orderedLessons(tree: SubjectTree): LessonInfo[] {
  return tree.chapters.flatMap((c) => c.lessons);
}

/** Previous/next lesson within the same subject (crossing chapters, never subjects). */
export function findNeighbors(
  tree: SubjectTree,
  lessonId: string,
): { prev?: LessonInfo; next?: LessonInfo } {
  const list = orderedLessons(tree);
  const index = list.findIndex((l) => l.id === lessonId);
  if (index === -1) return {};
  const result: { prev?: LessonInfo; next?: LessonInfo } = {};
  if (index > 0) result.prev = list[index - 1];
  if (index < list.length - 1) result.next = list[index + 1];
  return result;
}

/**
 * Checks that every chapter has a subject file and every lesson has a subject and
 * chapter file. Throws one error listing all problems, so the build fails with a
 * message an author can act on.
 */
export function validateContent(
  subjects: SubjectInfo[],
  chapters: ChapterInfo[],
  lessons: LessonInfo[],
): void {
  const subjectIds = new Set(subjects.map((s) => s.id));
  const chapterIds = new Set(chapters.map((c) => c.id));
  const problems: string[] = [];

  for (const c of chapters) {
    if (!subjectIds.has(c.subject)) {
      problems.push(
        `Chapter "${c.id}" belongs to subject "${c.subject}", but src/content/subjects/${c.subject}.yaml does not exist.`,
      );
    }
  }
  for (const l of lessons) {
    if (!subjectIds.has(l.subject)) {
      problems.push(
        `Lesson "${l.id}" belongs to subject "${l.subject}", but src/content/subjects/${l.subject}.yaml does not exist.`,
      );
    }
    const chapterId = `${l.subject}/${l.chapter}`;
    if (!chapterIds.has(chapterId)) {
      problems.push(
        `Lesson "${l.id}" belongs to chapter "${chapterId}", but src/content/chapters/${chapterId}.yaml does not exist.`,
      );
    }
  }

  if (problems.length > 0) {
    throw new Error(`Content problems found:\n- ${problems.join('\n- ')}`);
  }
}

/** The translated text of a subject or chapter. */
export interface Translation {
  title: string;
  description: string;
}

/** The translated text of a lesson (its body is rendered separately). */
export interface LessonTranslation extends Translation {
  objectives: string[];
  hasQuiz: boolean;
}

export interface ContentSet {
  subjects: SubjectInfo[];
  chapters: ChapterInfo[];
  lessons: LessonInfo[];
}

export interface Translations {
  subjects: Map<string, Translation>;
  chapters: Map<string, Translation>;
  lessons: Map<string, LessonTranslation>;
}

/**
 * The English content seen in another language: structure (which items exist, their
 * order, icon, duration and level) stays English; title and description are replaced
 * where a translation exists, and lesson links point to that language's pages.
 */
export function applyTranslations(base: ContentSet, tr: Translations, lang: Lang): ContentSet {
  const text = <T extends Translation>(item: T, translation?: Translation): T =>
    translation ? { ...item, title: translation.title, description: translation.description } : item;
  return {
    subjects: base.subjects.map((s) => text(s, tr.subjects.get(s.id))),
    chapters: base.chapters.map((c) => text(c, tr.chapters.get(c.id))),
    lessons: base.lessons.map((l) => {
      const translation = tr.lessons.get(l.id);
      return {
        ...text(l, translation),
        translated: translation !== undefined,
        href: localizedHref(`/${l.subject}/${l.chapter}/${l.slug}/`, lang),
      };
    }),
  };
}

/**
 * Checks translations against the English content: every translated file must have an
 * English original, and a lesson has a quiz in both languages or in neither.
 */
export function validateTranslations(
  base: ContentSet,
  tr: Translations,
  englishHasQuiz: Map<string, boolean>,
): void {
  const problems: string[] = [];
  const orphans = (translated: Map<string, unknown>, items: { id: string }[]) => {
    const ids = new Set(items.map((i) => i.id));
    for (const id of translated.keys()) {
      if (!ids.has(id)) problems.push(`Indonesian file "${id}" has no English original.`);
    }
  };
  orphans(tr.subjects, base.subjects);
  orphans(tr.chapters, base.chapters);
  orphans(tr.lessons, base.lessons);

  for (const [id, translation] of tr.lessons) {
    if (englishHasQuiz.has(id) && englishHasQuiz.get(id) !== translation.hasQuiz) {
      problems.push(`Lesson "${id}": the English and Indonesian versions must both have a quiz, or both have none.`);
    }
  }

  if (problems.length > 0) {
    throw new Error(`Content problems found:\n- ${problems.join('\n- ')}`);
  }
}
