/**
 * Pure functions describing how subjects, chapters and lessons fit together.
 * No Astro imports here, so everything is unit-testable.
 */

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
