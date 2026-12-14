import { useEffect, useReducer, useRef, type KeyboardEvent } from 'react';
import type { RenderedQuestion } from '../../lib/inline-markdown';
import { getStatus, progressStore, recordQuizResult } from '../../lib/progress';
import { useProgress } from '../../lib/use-progress';
import { t } from '../../i18n';
import type { Lang } from '../../i18n/locales';
import { initialQuizState, quizReducer, scoreQuiz } from '../../lib/quiz';

interface Props {
  lessonId: string;
  passScore: number;
  questions: RenderedQuestion[];
  /** Offered after passing, when the lesson has a next lesson. */
  nextLesson?: { href: string; title: string };
  lang: Lang;
}

type OptionState = 'idle' | 'correct' | 'wrong';
type FocusTarget = 'next' | 'first-option' | 'results' | null;

const LETTERS = 'ABCDEF';

/**
 * Multiple-choice quiz with instant feedback, one question at a time. Question text
 * is pre-rendered HTML (Markdown + math) produced at build time from the lesson file.
 *
 * Interface text from t(lang) carries lang={lang}. Questions, options and explanations
 * carry none: they inherit the lesson's language from the quiz section, which differs
 * from `lang` on /id/ pages of lessons that are not translated yet.
 */
export default function Quiz({ lessonId, passScore, questions, nextLesson, lang }: Props) {
  const text = t(lang).quiz;
  const [state, dispatch] = useReducer(quizReducer, questions.length, initialQuizState);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const focusTarget = useRef<FocusTarget>(null);

  const question = questions[state.index];
  const chosen = state.answers[state.index];
  const answered = chosen !== null;
  const { correct, total, score } = scoreQuiz(
    state.answers,
    questions.map((q) => q.answer),
  );
  const passed = score >= passScore;
  // A lesson passed earlier stays completed even if a later attempt scores lower.
  const lessonCompleted = getStatus(useProgress(), lessonId) === 'completed';
  const percent = (value: number) => Math.round(value * 100);

  // Move keyboard focus to where the student needs to be next.
  useEffect(() => {
    const target = focusTarget.current;
    focusTarget.current = null;
    if (target === 'next') nextRef.current?.focus();
    if (target === 'first-option') optionRefs.current[0]?.focus();
    if (target === 'results') resultsRef.current?.focus();
  }, [state]);

  // Save the result each time the quiz is finished.
  useEffect(() => {
    if (!state.finished) return;
    progressStore.update((data) => recordQuizResult(data, lessonId, score, passScore, new Date()));
    // Only on finishing; score is derived from the same state.
  }, [state.finished]);

  if (state.finished) {
    // The whole result panel is interface text, in the page's language.
    return (
      <div lang={lang} className="rounded-2xl border border-slate-200 p-5 sm:p-6 dark:border-slate-800">
        <h3
          ref={resultsRef}
          tabIndex={-1}
          className="text-lg font-semibold text-slate-900 outline-none dark:text-white"
        >
          {text.resultTitle}
        </h3>
        <p className="mt-2 text-slate-700 dark:text-slate-300">
          {text.result(correct, total, percent(score))}
        </p>
        <div
          className={`mt-4 rounded-xl border px-4 py-3 ${
            passed || lessonCompleted
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
              : 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
          }`}
        >
          {passed ? (
            <>
              <p className="font-semibold">{text.passedTitle}</p>
              <p className="mt-1 text-sm">{text.passedText}</p>
            </>
          ) : lessonCompleted ? (
            <>
              <p className="font-semibold">{text.keptTitle}</p>
              <p className="mt-1 text-sm">{text.keptText}</p>
            </>
          ) : (
            <>
              <p className="font-semibold">{text.failedTitle(percent(passScore))}</p>
              <p className="mt-1 text-sm">{text.failedText}</p>
            </>
          )}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              focusTarget.current = 'first-option';
              dispatch({ type: 'restart' });
            }}
            className={passed ? secondaryButton : primaryButton}
          >
            {text.retry}
          </button>
          {passed && nextLesson && (
            <a href={nextLesson.href} className={primaryButton}>
              {text.nextLesson(nextLesson.title)}
            </a>
          )}
        </div>
      </div>
    );
  }

  const optionState = (value: string): OptionState => {
    if (!answered) return 'idle';
    if (value === question.answer) return 'correct';
    if (value === chosen) return 'wrong';
    return 'idle';
  };

  // Arrow keys move between options, like a list.
  const onOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const count = question.options.length;
    optionRefs.current[(i + step + count) % count]?.focus();
  };

  const isLast = state.index === questions.length - 1;
  const wasCorrect = answered && chosen === question.answer;

  return (
    <div className="rounded-2xl border border-slate-200 p-5 sm:p-6 dark:border-slate-800">
      <div className="flex items-center justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
        <span lang={lang}>
          {text.progress(state.index + 1, questions.length)}
        </span>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {questions.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${
              i < state.index || (i === state.index && answered)
                ? 'bg-brand-600 dark:bg-brand-400'
                : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>

      <p
        id={`quiz-question-${state.index}`}
        className="mt-5 text-lg font-medium text-slate-900 dark:text-white"
        dangerouslySetInnerHTML={{ __html: question.questionHtml }}
      />

      <div role="group" aria-labelledby={`quiz-question-${state.index}`} className="mt-4 flex flex-col gap-2">
        {question.options.map((option, i) => {
          const s = optionState(option.value);
          return (
            <button
              key={`${state.index}-${option.value}`}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              data-state={s}
              aria-disabled={answered || undefined}
              onClick={() => {
                if (answered) return;
                focusTarget.current = 'next';
                dispatch({ type: 'select', option: option.value });
              }}
              onKeyDown={(e) => onOptionKeyDown(e, i)}
              className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${OPTION_STYLES[s]} ${
                answered ? (s === 'idle' ? 'cursor-default opacity-60' : 'cursor-default') : ''
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${LETTER_STYLES[s]}`}
              >
                {s === 'correct' ? '✓' : s === 'wrong' ? '✗' : LETTERS[i]}
              </span>
              <span className="min-w-0 flex-1" dangerouslySetInnerHTML={{ __html: option.html }} />
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-4 empty:hidden">
        {answered && (
          <div
            className={`rounded-xl px-4 py-3 ${
              wasCorrect
                ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                : 'bg-red-50 text-red-900 dark:bg-red-950/40 dark:text-red-200'
            }`}
          >
            <p lang={lang} className="font-semibold">{wasCorrect ? text.correct : text.wrong}</p>
            {question.explanationHtml && (
              <p className="mt-1 text-sm" dangerouslySetInnerHTML={{ __html: question.explanationHtml }} />
            )}
          </div>
        )}
      </div>

      {answered && (
        <div className="mt-4">
          <button
            ref={nextRef}
            type="button"
            lang={lang}
            onClick={() => {
              focusTarget.current = isLast ? 'results' : 'first-option';
              dispatch({ type: 'next' });
            }}
            className={primaryButton}
          >
            {isLast ? text.seeResults : text.next}
          </button>
        </div>
      )}
    </div>
  );
}

const primaryButton =
  'inline-flex items-center rounded-lg bg-brand-600 px-4 py-2.5 font-medium text-white hover:bg-brand-700 dark:bg-brand-500 dark:text-slate-950 dark:hover:bg-brand-400';
const secondaryButton =
  'inline-flex items-center rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800';

const OPTION_STYLES: Record<OptionState, string> = {
  idle: 'border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-brand-600 dark:hover:bg-brand-950/30',
  correct: 'border-emerald-500 bg-emerald-50 dark:border-emerald-600 dark:bg-emerald-950/40',
  wrong: 'border-red-400 bg-red-50 dark:border-red-700 dark:bg-red-950/40',
};
const LETTER_STYLES: Record<OptionState, string> = {
  idle: 'border-slate-300 text-slate-500 dark:border-slate-700 dark:text-slate-400',
  correct: 'border-emerald-600 bg-emerald-600 text-white',
  wrong: 'border-red-500 bg-red-500 text-white',
};
