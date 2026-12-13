import { describe, expect, it } from 'vitest';
import { initialQuizState, quizReducer, scoreQuiz } from '../../src/lib/quiz';

describe('quizReducer', () => {
  const start = initialQuizState(2);

  it('starts at the first question with no answers', () => {
    expect(start).toEqual({ index: 0, answers: [null, null], finished: false });
  });

  it('records the chosen option for the current question', () => {
    const s = quizReducer(start, { type: 'select', option: 'b' });
    expect(s.answers).toEqual(['b', null]);
  });

  it('ignores a second choice once the question is answered (counted once)', () => {
    let s = quizReducer(start, { type: 'select', option: 'b' });
    s = quizReducer(s, { type: 'select', option: 'c' });
    s = quizReducer(s, { type: 'select', option: 'b' });
    expect(s.answers).toEqual(['b', null]);
  });

  it('does not move on before the question is answered', () => {
    expect(quizReducer(start, { type: 'next' })).toBe(start);
  });

  it('moves to the next question after answering', () => {
    let s = quizReducer(start, { type: 'select', option: 'b' });
    s = quizReducer(s, { type: 'next' });
    expect(s.index).toBe(1);
    expect(s.finished).toBe(false);
  });

  it('finishes after the last question', () => {
    let s = quizReducer(start, { type: 'select', option: 'a' });
    s = quizReducer(s, { type: 'next' });
    s = quizReducer(s, { type: 'select', option: 'b' });
    s = quizReducer(s, { type: 'next' });
    expect(s).toEqual({ index: 1, answers: ['a', 'b'], finished: true });
  });

  it('restarts from the beginning', () => {
    let s = quizReducer(start, { type: 'select', option: 'a' });
    s = quizReducer(s, { type: 'next' });
    expect(quizReducer(s, { type: 'restart' })).toEqual(start);
  });
});

describe('scoreQuiz', () => {
  it('counts correct answers and returns a score from 0 to 1', () => {
    expect(scoreQuiz(['a', 'b', 'c', 'd', 'x'], ['a', 'b', 'c', 'd', 'e'])).toEqual({
      correct: 4,
      total: 5,
      score: 0.8,
    });
  });

  it('counts unanswered questions as wrong', () => {
    expect(scoreQuiz([null, 'b'], ['a', 'b'])).toEqual({ correct: 1, total: 2, score: 0.5 });
  });

  it('scores an empty quiz as 0', () => {
    expect(scoreQuiz([], [])).toEqual({ correct: 0, total: 0, score: 0 });
  });
});
