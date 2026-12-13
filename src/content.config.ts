/**
 * Content collections. Folder layout:
 *   src/content/subjects/{subject}.yaml
 *   src/content/chapters/{subject}/{chapter}.yaml
 *   src/content/lessons/{subject}/{chapter}/{lesson}.mdx
 * See docs/authoring-guide.md for how to add content.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { chapterSchema, lessonSchema, subjectSchema } from './lib/content-schema';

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

export const collections = { subjects, chapters, lessons };
