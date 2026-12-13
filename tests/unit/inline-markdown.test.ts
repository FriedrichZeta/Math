import { describe, expect, it } from 'vitest';
import { renderInlineMarkdown, renderQuiz } from '../../src/lib/inline-markdown';

describe('renderInlineMarkdown', () => {
  it('leaves plain text unchanged', async () => {
    expect(await renderInlineMarkdown('Exactly one')).toBe('Exactly one');
  });

  it('renders bold and inline code without a paragraph wrapper', async () => {
    expect(await renderInlineMarkdown('Use **`const`** here')).toBe(
      'Use <strong><code>const</code></strong> here',
    );
  });

  it('renders $math$ with KaTeX', async () => {
    const html = await renderInlineMarkdown('Solve $x^2 = 9$.');
    expect(html).toContain('class="katex"');
    expect(html).not.toContain('$');
  });

  it('escapes HTML-like text instead of injecting it', async () => {
    expect(await renderInlineMarkdown('a <b> c')).not.toContain('<b>');
  });
});

describe('renderQuiz', () => {
  it('renders every question, option and explanation, keeping raw values for checking', async () => {
    const quiz = await renderQuiz({
      passScore: 0.7,
      questions: [
        { question: 'What is **x**?', options: ['$1$', '2'], answer: '$1$', explanation: 'Because.' },
      ],
    });
    expect(quiz.passScore).toBe(0.7);
    const q = quiz.questions[0];
    expect(q.questionHtml).toBe('What is <strong>x</strong>?');
    expect(q.options[0].value).toBe('$1$');
    expect(q.options[0].html).toContain('katex');
    expect(q.answer).toBe('$1$');
    expect(q.explanationHtml).toBe('Because.');
  });
});
