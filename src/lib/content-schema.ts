/**
 * Zod schemas for lesson content. Kept separate from `content.config.ts` so they can
 * be unit-tested without Astro. Authors see these rules as build errors.
 */
import { z } from 'astro/zod';

/** YAML turns `3` into a number; quiz options and answers are always compared as text. */
const text = z.union([z.string(), z.number(), z.boolean()]).transform((value) => String(value));

export const quizQuestionSchema = z
  .object({
    question: z.string().min(1),
    options: z.array(text).min(2, 'A question needs at least 2 options').max(6, 'A question can have at most 6 options'),
    answer: text,
    explanation: z.string().optional(),
  })
  .superRefine((q, ctx) => {
    if (!q.options.includes(q.answer)) {
      ctx.addIssue({
        code: 'custom',
        path: ['answer'],
        message: `The answer "${q.answer}" is not one of the options: ${q.options
          .map((o) => `"${o}"`)
          .join(', ')}`,
      });
    }
  });

export const quizSchema = z.object({
  passScore: z.number().min(0).max(1).default(0.7),
  questions: z.array(quizQuestionSchema).min(1, 'A quiz needs at least 1 question'),
});

export const lessonSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  order: z.number().int(),
  duration: z.number().int().positive(),
  level: z.enum(['basic', 'intermediate']),
  objectives: z.array(z.string()).default([]),
  quiz: quizSchema.optional(),
});

export const subjectSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  icon: z.enum(['code', 'sigma', 'atom']),
  order: z.number().int(),
});

export const chapterSchema = z.object({
  title: z.string().min(1),
  description: z.string().default(''),
  order: z.number().int(),
});

/** Translations hold only text; structure (order, icon, duration, level) comes from English. */
export const textTranslationSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
});

export const lessonTranslationSchema = lessonSchema.pick({
  title: true,
  description: true,
  objectives: true,
  quiz: true,
});

export type LessonFrontmatter = z.infer<typeof lessonSchema>;
export type Quiz = z.infer<typeof quizSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
