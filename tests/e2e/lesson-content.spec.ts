import { expect, test } from '@playwright/test';

const LESSONS = [
  {
    path: '/programming/basics/variables-and-data-types/',
    headings: ['What is a variable?', 'Data types', 'Checking a type', 'Common mistakes'],
    math: false,
  },
  {
    path: '/mathematics/algebra/linear-equations/',
    headings: ['What is a linear equation?', 'The balance principle', 'Worked examples', 'Special cases'],
    math: true,
  },
  {
    path: '/physics/kinematics/uniform-linear-motion/',
    headings: ['Position and displacement', 'Velocity', 'The position formula', 'Reading motion graphs'],
    math: true,
  },
];

for (const lesson of LESSONS) {
  test(`${lesson.path} has its full content`, async ({ page }) => {
    await page.goto(lesson.path);
    const body = page.locator('.lesson-body');
    for (const heading of lesson.headings) {
      await expect(body.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
    if (lesson.math) await expect(body.locator('.katex').first()).toBeVisible();
  });

  test.describe('on a 375px phone', () => {
    test.use({ viewport: { width: 375, height: 740 } });
    test(`${lesson.path} has no horizontal page scroll`, async ({ page }) => {
      await page.goto(lesson.path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
