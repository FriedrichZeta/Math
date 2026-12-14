import { expect, test, type Locator } from '@playwright/test';

/**
 * On /id/ pages of untranslated lessons the lesson text is English but the interface is
 * Indonesian. Each part must carry its own language, so screen readers pronounce it right.
 */

const ID_UNTRANSLATED = '/id/mathematics/arithmetic/negative-numbers/';
const QUIZ_SECTION = 'section[aria-labelledby="quiz-title"]';

/** The language that applies to an element: the `lang` of its nearest marked ancestor. */
function langOf(locator: Locator): Promise<string | null | undefined> {
  return locator.evaluate((el) => el.closest('[lang]')?.getAttribute('lang'));
}

test.describe('Language marking', () => {
  test('an untranslated lesson on /id/ marks the quiz as English and its interface as Indonesian', async ({ page }) => {
    await page.goto(ID_UNTRANSLATED);
    await expect(page.locator('[data-translation-notice]')).toBeVisible();

    const section = page.locator(QUIZ_SECTION);
    await expect(section).toHaveAttribute('lang', 'en');
    await expect(page.locator('#quiz-title')).toHaveAttribute('lang', 'id');
    await expect(page.locator('#quiz-title')).toHaveText('Uji pemahamanmu');
    expect(await langOf(section.locator('#quiz-title + p'))).toBe('id');

    const progress = section.getByText('Soal 1 dari 5');
    await expect(progress).toBeVisible();
    expect(await langOf(progress)).toBe('id');

    // Questions and options are lesson text, so they stay English.
    expect(await langOf(section.locator('#quiz-question-0'))).toBe('en');
    expect(await langOf(section.getByRole('button').first())).toBe('en');
  });

  test('quiz feedback and results on /id/ are marked Indonesian', async ({ page }) => {
    await page.goto(ID_UNTRANSLATED);
    const section = page.locator(QUIZ_SECTION);
    // Answer every question with its first option, then open the results.
    for (let i = 0; i < 5; i++) {
      await section.locator(`[aria-labelledby="quiz-question-${i}"] button`).first().click();
      const feedback = section.getByText(/^(Benar!|Belum tepat\.)$/);
      await expect(feedback).toBeVisible();
      expect(await langOf(feedback)).toBe('id');
      const next = section.getByRole('button', { name: /^(Soal berikutnya|Lihat hasil)$/ });
      expect(await langOf(next)).toBe('id');
      await next.click();
    }
    const result = section.getByRole('heading', { name: 'Hasilmu' });
    await expect(result).toBeVisible();
    expect(await langOf(result)).toBe('id');
    const retry = section.getByRole('button', { name: 'Coba lagi' });
    expect(await langOf(retry)).toBe('id');
  });

  test('the number line on /id/ is marked Indonesian inside English text', async ({ page }) => {
    await page.goto(ID_UNTRANSLATED);
    const sim = page.locator('[data-simulation="number-line"]');
    await sim.scrollIntoViewIfNeeded();
    await expect(sim).toHaveAttribute('lang', 'id');
    expect(await langOf(sim.locator('xpath=..'))).toBe('en');
  });

  test('the function grapher on /id/ is marked Indonesian inside English text', async ({ page }) => {
    await page.goto('/id/mathematics/ratio-and-proportion/direct-and-inverse-proportion/');
    const sim = page.locator('[data-simulation="proportion-grapher"]');
    await sim.scrollIntoViewIfNeeded();
    await expect(sim).toHaveAttribute('lang', 'id');
    expect(await langOf(sim.locator('xpath=..'))).toBe('en');
  });

  test('a ratio-and-proportion lesson on /id/ marks its quiz as English', async ({ page }) => {
    await page.goto('/id/mathematics/ratio-and-proportion/direct-and-inverse-proportion/');
    await expect(page.locator('[data-translation-notice]')).toBeVisible();
    await expect(page.locator(QUIZ_SECTION)).toHaveAttribute('lang', 'en');
    await expect(page.locator('#quiz-title')).toHaveAttribute('lang', 'id');
  });

  test('a translated lesson on /id/ marks the quiz as Indonesian', async ({ page }) => {
    await page.goto('/id/mathematics/algebra/linear-equations/');
    await expect(page.locator(QUIZ_SECTION)).toHaveAttribute('lang', 'id');
  });

  test('an English lesson marks the quiz as English', async ({ page }) => {
    await page.goto('/mathematics/arithmetic/negative-numbers/');
    await expect(page.locator(QUIZ_SECTION)).toHaveAttribute('lang', 'en');
  });

  test('callout labels and code runners on /id/ are marked Indonesian inside English text', async ({ page }) => {
    await page.goto(ID_UNTRANSLATED);
    // A built-in label is interface text; an author's title is lesson text.
    const label = page.locator('[data-callout="tip"] > p').first();
    await expect(label).toHaveText('Tips');
    expect(await langOf(label)).toBe('id');
    const authorTitle = page.locator('[data-callout="warning"] > p').first();
    await expect(authorTitle).toContainText('Two negatives make a positive');
    expect(await langOf(authorTitle)).toBe('en');

    const runner = page.locator('[data-code-runner]').first();
    await runner.scrollIntoViewIfNeeded();
    await expect(runner).toHaveAttribute('lang', 'id');
    await expect(runner.getByRole('button', { name: 'Jalankan', exact: true })).toBeVisible();
  });
});
