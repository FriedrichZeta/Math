/**
 * Quiz state machine and scoring. Pure functions, used by the Quiz component.
 */

export interface QuizState {
  /** Index of the question being shown. */
  index: number;
  /** The option chosen for each question, or null if not answered yet. */
  answers: (string | null)[];
  finished: boolean;
}

export type QuizAction = { type: 'select'; option: string } | { type: 'next' } | { type: 'restart' };

export function initialQuizState(questionCount: number): QuizState {
  return { index: 0, answers: Array(questionCount).fill(null), finished: false };
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'select': {
      // The first answer counts: a question can't be changed once answered.
      if (state.finished || state.answers[state.index] !== null) return state;
      const answers = [...state.answers];
      answers[state.index] = action.option;
      return { ...state, answers };
    }
    case 'next': {
      if (state.finished || state.answers[state.index] === null) return state;
      const isLast = state.index === state.answers.length - 1;
      return isLast ? { ...state, finished: true } : { ...state, index: state.index + 1 };
    }
    case 'restart':
      return initialQuizState(state.answers.length);
  }
}

export function scoreQuiz(
  answers: (string | null)[],
  correctAnswers: string[],
): { correct: number; total: number; score: number } {
  const total = correctAnswers.length;
  const correct = correctAnswers.filter((answer, i) => answers[i] === answer).length;
  return { correct, total, score: total === 0 ? 0 : correct / total };
}
