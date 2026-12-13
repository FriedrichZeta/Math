import { expect, test, type Locator, type Page } from '@playwright/test';

const LESSON = '/programming/basics/variables-and-data-types/';
const CORRECT = ['const', '"string"', 'float', '"53"', 'totalScore'];
const WRONG = ['var', '"number"', 'int', '8', 'let'];

function quiz(page: Page): Locator {
  return page.getByRole('region', { name: 'Check your understanding' });
}

/** Answers the current question and moves on. */
async function answer(page: Page, option: string) {
  const q = quiz(page);
  await q.getByRole('button', { name: option, exact: true }).click();
  await q.getByRole('button', { name: /^(Next question|See results)$/ }).click();
}

async function lessonStatusOnSubjectPage(page: Page) {
  await page.goto('/programming/');
  return page.getByRole('link', { name: /Variables & Data Types/ });
}

test('answering everything correctly completes the lesson', async ({ page }) => {
  await page.goto(LESSON);
  await expect(quiz(page).getByText('Question 1 of 5')).toBeVisible();
  for (const option of CORRECT) await answer(page, option);
  await expect(quiz(page).getByText('You got 5 of 5 right (100%)')).toBeVisible();
  await expect(quiz(page).getByText('Lesson completed!')).toBeVisible();
  const link = await lessonStatusOnSubjectPage(page);
  await expect(link.getByText('Completed')).toBeVisible();
});

test('a wrong answer shows feedback, the explanation and the correct option', async ({ page }) => {
  await page.goto(LESSON);
  const q = quiz(page);
  await q.getByRole('button', { name: 'var', exact: true }).click();
  await expect(q.getByText('Not quite.')).toBeVisible();
  await expect(q.getByText(/creates a variable that cannot be given a new value/)).toBeVisible();
  await expect(q.getByRole('button', { name: 'const', exact: true })).toHaveAttribute('data-state', 'correct');
  await expect(q.getByRole('button', { name: 'var', exact: true })).toHaveAttribute('data-state', 'wrong');
  // Locked: clicking another option changes nothing.
  await q.getByRole('button', { name: 'let', exact: true }).click({ force: true });
  await expect(q.getByRole('button', { name: 'let', exact: true })).toHaveAttribute('data-state', 'idle');
});

test('scoring below the pass mark keeps the lesson in progress; try again restarts', async ({ page }) => {
  await page.goto(LESSON);
  const answers = [CORRECT[0], CORRECT[1], WRONG[2], WRONG[3], WRONG[4]];
  for (const option of answers) await answer(page, option);
  await expect(quiz(page).getByText('You got 2 of 5 right (40%)')).toBeVisible();
  await expect(quiz(page).getByText('You need 70% to complete this lesson.')).toBeVisible();
  await quiz(page).getByRole('button', { name: 'Try again' }).click();
  await expect(quiz(page).getByText('Question 1 of 5')).toBeVisible();
  const link = await lessonStatusOnSubjectPage(page);
  await expect(link.getByText('In progress')).toBeVisible();
});

test('retaking a passed quiz with a lower score keeps the lesson completed', async ({ page }) => {
  await page.goto(LESSON);
  for (const option of CORRECT) await answer(page, option);
  await quiz(page).getByRole('button', { name: 'Try again' }).click();
  for (const option of WRONG) await answer(page, option);
  await expect(quiz(page).getByText('You got 0 of 5 right (0%)')).toBeVisible();
  // Tell the student the lesson stays completed, rather than "You need 70%…".
  await expect(quiz(page).getByText('This lesson stays completed')).toBeVisible();
  await expect(quiz(page).getByText(/You need \d+% to complete/)).toHaveCount(0);
  const link = await lessonStatusOnSubjectPage(page);
  await expect(link.getByText('Completed')).toBeVisible();
});

test('the quiz works with the keyboard alone', async ({ page }) => {
  await page.goto(LESSON);
  const q = quiz(page);
  const first = q.getByRole('button', { name: 'var', exact: true });
  await first.focus();
  await page.keyboard.press('ArrowDown'); // let
  await page.keyboard.press('ArrowDown'); // const
  await expect(q.getByRole('button', { name: 'const', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(q.getByText('Correct!')).toBeVisible();
  await expect(q.getByRole('button', { name: 'Next question' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(q.getByText('Question 2 of 5')).toBeVisible();
  // Focus lands on the first option of the new question.
  await expect(q.getByRole('button', { name: '"number"', exact: true })).toBeFocused();
});

test('math in quiz questions is rendered', async ({ page }) => {
  await page.goto('/mathematics/algebra/linear-equations/');
  await expect(quiz(page).locator('.katex').first()).toBeVisible();
  await expect(quiz(page)).not.toContainText('$x$');
});
