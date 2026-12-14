import { expect, test, type Locator, type Page } from '@playwright/test';

/** The arithmetic chapter (batch 1): its place on the subject page, navigation and quiz. */

const ARITHMETIC = [
  'Negative Numbers',
  'Order of Operations',
  'Factors, Multiples and Primes',
  'Fractions',
  'Decimals and Rounding',
  'Percentages',
];

test.describe('Subject page', () => {
  test('lists Arithmetic as chapter 1 and Algebra as chapter 3', async ({ page }) => {
    await page.goto('/mathematics/');
    const arithmetic = page.locator('section#arithmetic');
    await expect(arithmetic.getByText('Chapter 1', { exact: true })).toBeVisible();
    await expect(arithmetic.getByRole('heading', { level: 2 })).toHaveText('Arithmetic');
    const algebra = page.locator('section#algebra');
    await expect(algebra.getByText('Chapter 3', { exact: true })).toBeVisible();
    await expect(algebra.getByRole('heading', { level: 2 })).toHaveText('Algebra');
  });

  test('sums up all chapters', async ({ page }) => {
    await page.goto('/mathematics/');
    // 155 min of arithmetic, 25 + 25 + 30 of ratio and proportion, and 20 of algebra.
    await expect(page.getByText('3 chapters · 10 lessons · about 255 min')).toBeVisible();
  });

  test('lists the six arithmetic lessons in order', async ({ page }) => {
    await page.goto('/mathematics/');
    const titles = page.locator('section#arithmetic li a span.block.font-medium');
    await expect(titles).toHaveText(ARITHMETIC);
  });
});

test.describe('Lesson navigation', () => {
  test('the first arithmetic lesson has no previous lesson and leads to Order of Operations', async ({ page }) => {
    await page.goto('/mathematics/arithmetic/negative-numbers/');
    await expect(page.getByRole('link', { name: /Previous lesson/ })).toHaveCount(0);
    const next = page.getByRole('link', { name: 'Next lesson: Order of Operations' });
    await expect(next).toHaveAttribute('href', '/mathematics/arithmetic/order-of-operations/');
  });

  test('the last arithmetic lesson leads to Ratios', async ({ page }) => {
    await page.goto('/mathematics/arithmetic/percentages/');
    const next = page.getByRole('link', { name: 'Next lesson: Ratios' });
    await expect(next).toHaveAttribute('href', '/mathematics/ratio-and-proportion/ratios/');
  });

  test('Linear Equations leads back to Direct and Inverse Proportion', async ({ page }) => {
    await page.goto('/mathematics/algebra/linear-equations/');
    const prev = page.getByRole('link', { name: 'Previous lesson: Direct and Inverse Proportion' });
    await expect(prev).toHaveAttribute('href', '/mathematics/ratio-and-proportion/direct-and-inverse-proportion/');
  });
});

test.describe('Quiz', () => {
  function quiz(page: Page): Locator {
    return page.getByRole('region', { name: 'Check your understanding' });
  }

  test('answering the negative-numbers quiz correctly completes the lesson', async ({ page }) => {
    await page.goto('/mathematics/arithmetic/negative-numbers/');
    // The options are rendered math, so pick them by position: $3$, $7$, $40$, $-9, -4, 0, 2$, $7$ °C.
    const correct = [2, 2, 1, 0, 2];
    for (const [i, index] of correct.entries()) {
      const options = quiz(page).getByRole('group').getByRole('button');
      await expect(quiz(page).getByText(`Question ${i + 1} of 5`)).toBeVisible();
      await options.nth(index).click();
      await expect(options.nth(index)).toHaveAttribute('data-state', 'correct');
      await quiz(page).getByRole('button', { name: /^(Next question|See results)$/ }).click();
    }
    await expect(quiz(page).getByText('You got 5 of 5 right (100%)')).toBeVisible();
    await expect(quiz(page).getByText('Lesson completed!')).toBeVisible();

    await page.goto('/mathematics/');
    await expect(page.getByRole('link', { name: /Negative Numbers/ }).getByText('Completed')).toBeVisible();
  });
});
