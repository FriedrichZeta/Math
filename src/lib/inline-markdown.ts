/**
 * Renders short Markdown snippets (quiz questions, options, explanations) to HTML at
 * build time, with the same math support as lessons. Runs on the server only.
 */
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import remarkMath from 'remark-math';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import type { Quiz } from './content-schema';

const processor = unified()
  .use(remarkParse)
  .use(remarkMath)
  .use(remarkRehype) // raw HTML in the text is dropped, not passed through
  .use(rehypeKatex)
  .use(rehypeStringify);

/** Markdown → HTML, without the <p> wrapper for single-paragraph text. */
export async function renderInlineMarkdown(text: string): Promise<string> {
  const html = String(await processor.process(text)).trim();
  const single = html.match(/^<p>([\s\S]*)<\/p>$/);
  return single && !single[1].includes('<p>') ? single[1] : html;
}

export interface RenderedQuestion {
  questionHtml: string;
  /** `value` is the raw option text (compared with `answer`); `html` is for display. */
  options: { value: string; html: string }[];
  answer: string;
  explanationHtml?: string;
}

export interface RenderedQuiz {
  passScore: number;
  questions: RenderedQuestion[];
}

export async function renderQuiz(quiz: Quiz): Promise<RenderedQuiz> {
  const questions = await Promise.all(
    quiz.questions.map(async (q) => ({
      questionHtml: await renderInlineMarkdown(q.question),
      options: await Promise.all(
        q.options.map(async (value) => ({ value, html: await renderInlineMarkdown(value) })),
      ),
      answer: q.answer,
      explanationHtml: q.explanation ? await renderInlineMarkdown(q.explanation) : undefined,
    })),
  );
  return { passScore: quiz.passScore, questions };
}
