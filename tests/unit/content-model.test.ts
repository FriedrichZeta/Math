import { describe, expect, it } from 'vitest';
import {
  buildSubjectTree,
  findNeighbors,
  orderedLessons,
  validateContent,
  type ChapterInfo,
  type LessonInfo,
  type SubjectInfo,
} from '../../src/lib/content-model';
import { lessonSchema } from '../../src/lib/content-schema';

const subject: SubjectInfo = {
  id: 'math',
  title: 'Mathematics',
  description: 'Numbers',
  icon: 'sigma',
  order: 2,
};

function chapter(slug: string, order: number, subjectId = 'math'): ChapterInfo {
  return {
    id: `${subjectId}/${slug}`,
    subject: subjectId,
    slug,
    title: slug,
    description: '',
    order,
  };
}

function lesson(chapterSlug: string, slug: string, order: number, subjectId = 'math'): LessonInfo {
  return {
    id: `${subjectId}/${chapterSlug}/${slug}`,
    subject: subjectId,
    chapter: chapterSlug,
    slug,
    title: slug,
    description: '',
    order,
    duration: 10,
    level: 'basic',
    href: `/${subjectId}/${chapterSlug}/${slug}/`,
  };
}

// Two chapters, given out of order, each with lessons given out of order.
const chapters = [chapter('geometry', 2), chapter('algebra', 1), chapter('other', 1, 'physics')];
const lessons = [
  lesson('geometry', 'angles', 1),
  lesson('algebra', 'quadratics', 2),
  lesson('algebra', 'linear', 1),
  lesson('other', 'motion', 1, 'physics'),
];

describe('buildSubjectTree', () => {
  it('keeps only the subject’s chapters and sorts chapters and lessons by order', () => {
    const tree = buildSubjectTree(subject, chapters, lessons);
    expect(tree.chapters.map((c) => c.chapter.slug)).toEqual(['algebra', 'geometry']);
    expect(tree.chapters[0].lessons.map((l) => l.slug)).toEqual(['linear', 'quadratics']);
    expect(tree.chapters[1].lessons.map((l) => l.slug)).toEqual(['angles']);
  });

  it('breaks order ties alphabetically by title', () => {
    const tied = [lesson('algebra', 'b-lesson', 1), lesson('algebra', 'a-lesson', 1)];
    const tree = buildSubjectTree(subject, [chapter('algebra', 1)], tied);
    expect(tree.chapters[0].lessons.map((l) => l.slug)).toEqual(['a-lesson', 'b-lesson']);
  });
});

describe('orderedLessons', () => {
  it('lists lessons across chapters in chapter order', () => {
    const tree = buildSubjectTree(subject, chapters, lessons);
    expect(orderedLessons(tree).map((l) => l.slug)).toEqual(['linear', 'quadratics', 'angles']);
  });
});

describe('findNeighbors', () => {
  const tree = buildSubjectTree(subject, chapters, lessons);

  it('has no previous lesson for the first lesson of a subject', () => {
    const n = findNeighbors(tree, 'math/algebra/linear');
    expect(n.prev).toBeUndefined();
    expect(n.next?.slug).toBe('quadratics');
  });

  it('crosses chapter boundaries within a subject', () => {
    const n = findNeighbors(tree, 'math/algebra/quadratics');
    expect(n.prev?.slug).toBe('linear');
    expect(n.next?.slug).toBe('angles');
  });

  it('has no next lesson for the last lesson of a subject (never jumps subjects)', () => {
    const n = findNeighbors(tree, 'math/geometry/angles');
    expect(n.prev?.slug).toBe('quadratics');
    expect(n.next).toBeUndefined();
  });

  it('returns no neighbours for an unknown lesson', () => {
    expect(findNeighbors(tree, 'math/nope/nope')).toEqual({});
  });
});

describe('validateContent', () => {
  it('accepts consistent content', () => {
    expect(() => validateContent([subject], [chapter('algebra', 1)], [lesson('algebra', 'linear', 1)])).not.toThrow();
  });

  it('names a lesson whose chapter file is missing', () => {
    expect(() =>
      validateContent([subject], [chapter('algebra', 1)], [lesson('calculus', 'limits', 1)]),
    ).toThrow(/math\/calculus\/limits.*math\/calculus/s);
  });

  it('names a chapter whose subject file is missing', () => {
    expect(() => validateContent([subject], [chapter('kinematics', 1, 'physics')], [])).toThrow(
      /physics\/kinematics.*"physics"/s,
    );
  });

  it('reports every problem at once', () => {
    let message = '';
    try {
      validateContent([subject], [], [lesson('a', 'x', 1), lesson('b', 'y', 1)]);
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain('math/a/x');
    expect(message).toContain('math/b/y');
  });
});

describe('lessonSchema', () => {
  const base = {
    title: 'Linear Equations',
    description: 'Solve ax + b = c',
    order: 1,
    duration: 15,
    level: 'basic',
  };
  const question = {
    question: 'What is x if 2x = 6?',
    options: ['2', '3', '6'],
    answer: '3',
    explanation: 'Divide both sides by 2.',
  };

  it('accepts a lesson without a quiz and fills defaults', () => {
    const parsed = lessonSchema.parse(base);
    expect(parsed.objectives).toEqual([]);
    expect(parsed.quiz).toBeUndefined();
  });

  it('defaults the pass score to 0.7', () => {
    const parsed = lessonSchema.parse({ ...base, quiz: { questions: [question] } });
    expect(parsed.quiz?.passScore).toBe(0.7);
  });

  it('accepts numeric options and answers written without quotes in YAML', () => {
    const parsed = lessonSchema.parse({
      ...base,
      quiz: { questions: [{ ...question, options: [2, 3, 6], answer: 3 }] },
    });
    expect(parsed.quiz?.questions[0].options).toEqual(['2', '3', '6']);
    expect(parsed.quiz?.questions[0].answer).toBe('3');
  });

  it('rejects an answer that is not one of the options, naming the answer', () => {
    const result = lessonSchema.safeParse({
      ...base,
      quiz: { questions: [{ ...question, answer: '4' }] },
    });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((issue) => issue.message).join('\n');
    expect(messages).toContain('The answer "4" is not one of the options');
  });

  it('rejects fewer than 2 or more than 6 options', () => {
    const one = { ...question, options: ['3'] };
    const seven = { ...question, options: ['1', '2', '3', '4', '5', '6', '7'] };
    expect(lessonSchema.safeParse({ ...base, quiz: { questions: [one] } }).success).toBe(false);
    expect(lessonSchema.safeParse({ ...base, quiz: { questions: [seven] } }).success).toBe(false);
  });

  it('rejects a quiz with no questions', () => {
    expect(lessonSchema.safeParse({ ...base, quiz: { questions: [] } }).success).toBe(false);
  });
});
