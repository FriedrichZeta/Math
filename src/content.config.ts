/**
 * Content collections. Folder layout:
 *   src/content/subjects/{subject}.yaml
 *   src/content/chapters/{subject}/{chapter}.yaml
 *   src/content/lessons/{subject}/{chapter}/{lesson}.mdx
 * Indonesian translations mirror the same paths under src/content/id/ and hold only text.
 * See docs/authoring-guide.md for how to add content.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  chapterSchema,
  lessonSchema,
  lessonTranslationSchema,
  subjectSchema,
  textTranslationSchema,
} from './lib/content-schema';

const subjects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/subjects' }),
  schema: subjectSchema,
});

const chapters = defineCollection({
  loader: glob({ pattern: '*/*.yaml', base: './src/content/chapters' }),
  schema: chapterSchema,
});

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lessons' }),
  schema: lessonSchema,
});

const subjectsId = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/id/subjects' }),
  schema: textTranslationSchema,
});

const chaptersId = defineCollection({
  loader: glob({ pattern: '*/*.yaml', base: './src/content/id/chapters' }),
  schema: textTranslationSchema,
});

const lessonsId = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/id/lessons' }),
  schema: lessonTranslationSchema,
});

export const collections = { subjects, chapters, lessons, subjectsId, chaptersId, lessonsId };
