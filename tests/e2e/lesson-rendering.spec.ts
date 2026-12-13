import { expect, test } from '@playwright/test';

const MATH = '/mathematics/algebra/linear-equations/';
const PROGRAMMING = '/programming/basics/variables-and-data-types/';

test('math renders as KaTeX, both inline and as a block', async ({ page }) => {
  await page.goto(MATH);
  await expect(page.locator('.lesson-body .katex').first()).toBeVisible();
  await expect(page.locator('.lesson-body .katex-display').first()).toBeVisible();
  // Raw TeX must not leak into the page.
  await expect(page.locator('.lesson-body')).not.toContainText('$$');
});

test('KaTeX styles match the renderer: subscripts are smaller than the base letter', async ({ page }) => {
  await page.goto('/physics/kinematics/uniform-linear-motion/');
  // x_0 in the position formula
  const sizes = await page.locator('.lesson-body .katex-html .msupsub').first().evaluate((sub) => {
    const base = sub.previousElementSibling as HTMLElement;
    const script = sub.querySelector('.vlist span span span') as HTMLElement;
    return {
      base: parseFloat(getComputedStyle(base).fontSize),
      script: parseFloat(getComputedStyle(script).fontSize),
    };
  });
  expect(sizes.script).toBeLessThan(sizes.base * 0.8);
});

test('callouts render with their label', async ({ page }) => {
  await page.goto(MATH);
  const tip = page.locator('[data-callout="tip"]').first();
  await expect(tip).toBeVisible();
  await expect(tip).toHaveAttribute('role', 'note');
});

test('code blocks are highlighted and change colours in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(PROGRAMMING);
  const token = page.locator('.lesson-body pre.astro-code span[style]').first();
  await expect(token).toBeVisible();
  const light = await token.evaluate((el) => getComputedStyle(el).color);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.reload();
  const dark = await token.evaluate((el) => getComputedStyle(el).color);
  expect(dark).not.toBe(light);
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('wide formulas and tables scroll inside their own box, not the page', async ({ page }) => {
    await page.goto(MATH);
    const pageOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(pageOverflow).toBeLessThanOrEqual(0);
    // The sample lesson contains at least one formula wider than a phone screen.
    const scrollsInside = await page
      .locator('.katex-display')
      .evaluateAll((els) => els.some((el) => el.scrollWidth > el.clientWidth));
    expect(scrollsInside).toBe(true);
  });
});
