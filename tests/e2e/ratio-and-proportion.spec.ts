import { expect, test, type Locator, type Page } from '@playwright/test';

/** The ratio-and-proportion chapter (batch 2): subject page, navigation, quiz and links. */

const RATIOS = '/mathematics/ratio-and-proportion/ratios/';

test.describe('Subject page', () => {
  test('lists Ratio and Proportion as chapter 2, with its lessons in order', async ({ page }) => {
    await page.goto('/mathematics/');
    const chapter = page.locator('section#ratio-and-proportion');
    await expect(chapter.getByText('Chapter 2', { exact: true })).toBeVisible();
    await expect(chapter.getByRole('heading', { level: 2 })).toHaveText('Ratio and Proportion');
    await expect(chapter.locator('li a span.block.font-medium')).toHaveText([
      'Ratios',
      'Rates and Unit Conversions',
      'Direct and Inverse Proportion',
    ]);
  });
});

test.describe('Lesson navigation across chapters', () => {
  test('Percentages leads to Ratios', async ({ page }) => {
    await page.goto('/mathematics/arithmetic/percentages/');
    const next = page.getByRole('link', { name: 'Next lesson: Ratios' });
    await expect(next).toHaveAttribute('href', RATIOS);
  });

  test('Ratios leads back to Percentages', async ({ page }) => {
    await page.goto(RATIOS);
    const prev = page.getByRole('link', { name: 'Previous lesson: Percentages' });
    await expect(prev).toHaveAttribute('href', '/mathematics/arithmetic/percentages/');
  });

  test('Direct and Inverse Proportion leads to Linear Equations', async ({ page }) => {
    await page.goto('/mathematics/ratio-and-proportion/direct-and-inverse-proportion/');
    const next = page.getByRole('link', { name: 'Next lesson: Linear Equations' });
    await expect(next).toHaveAttribute('href', '/mathematics/algebra/linear-equations/');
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

  test('answering the ratios quiz correctly completes the lesson', async ({ page }) => {
    await page.goto(RATIOS);
    // 3:4, €36 and €48, 2/7 (rendered math), 3 km, 6 litres.
    const correct = [0, 0, 1, 1, 0];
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
    const ratios = page.locator('section#ratio-and-proportion li a').first();
    await expect(ratios).toContainText('Ratios');
    await expect(ratios.getByText('Completed')).toBeVisible();
  });
});

test.describe('Links to other lessons', () => {
  const beforeYouStart = (page: Page) => page.locator('[data-callout="note"]', { hasText: 'Before you start' });

  test('an English page links to English lessons', async ({ page }) => {
    await page.goto(RATIOS);
    const link = beforeYouStart(page).getByRole('link', { name: 'Fractions', exact: true });
    await expect(link).toHaveAttribute('href', '/mathematics/arithmetic/fractions/');
  });

  test('an /id/ page links to /id/ lessons', async ({ page }) => {
    await page.goto(`/id${RATIOS}`);
    const link = beforeYouStart(page).getByRole('link', { name: 'Fractions', exact: true });
    await expect(link).toHaveAttribute('href', '/id/mathematics/arithmetic/fractions/');
    await link.click();
    await expect(page).toHaveURL(/\/id\/mathematics\/arithmetic\/fractions\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  });

  test('a link to a physics lesson is localised too', async ({ page }) => {
    await page.goto('/id/mathematics/ratio-and-proportion/rates-and-units/');
    const link = page.locator('.lesson-body').getByRole('link', { name: 'Uniform Linear Motion' });
    await expect(link).toHaveAttribute('href', '/id/physics/kinematics/uniform-linear-motion/');
  });
});
