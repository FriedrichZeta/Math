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
    path: '/mathematics/arithmetic/negative-numbers/',
    headings: ['The number line', 'Absolute value', 'Adding and subtracting', 'Multiplying and dividing'],
    math: true,
  },
  {
    path: '/mathematics/arithmetic/order-of-operations/',
    headings: ['Why we need an order', 'The order of operations', 'Powers and negative numbers', 'The fraction bar as brackets'],
    math: true,
  },
  {
    path: '/mathematics/arithmetic/factors-and-multiples/',
    headings: ['Factors and multiples', 'Prime numbers', 'Prime factorisation', 'Highest common factor and lowest common multiple'],
    math: true,
  },
  {
    path: '/mathematics/arithmetic/fractions/',
    headings: ['Equivalent fractions', 'Mixed numbers', 'Adding and subtracting fractions', 'Dividing fractions'],
    math: true,
  },
  {
    path: '/mathematics/arithmetic/decimals/',
    headings: ['Place value', 'Fractions to decimals', 'Rounding', 'Estimating'],
    math: true,
  },
  {
    path: '/mathematics/arithmetic/percentages/',
    headings: ['Percentage change', 'Multipliers', 'Reverse percentages', 'Repeated percentage change'],
    math: true,
  },
  {
    path: '/mathematics/ratio-and-proportion/ratios/',
    headings: ['What a ratio is', 'Simplifying ratios', 'Sharing in a ratio', 'Scales'],
    math: true,
  },
  {
    path: '/mathematics/ratio-and-proportion/rates-and-units/',
    headings: ['Unit rates', 'Speed, distance and time', 'Compound units', 'Converting units'],
    math: true,
  },
  {
    path: '/mathematics/ratio-and-proportion/direct-and-inverse-proportion/',
    headings: ['Direct proportion', 'Inverse proportion', 'The two graphs', 'Direct, inverse or neither?'],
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
