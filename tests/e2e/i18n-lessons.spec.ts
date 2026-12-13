import { expect, test, type Locator, type Page } from '@playwright/test';

const ID_PROGRAMMING = '/id/programming/basics/variables-and-data-types/';

const LESSONS = [
  { path: ID_PROGRAMMING, title: 'Variabel dan Tipe Data' },
  { path: '/id/mathematics/algebra/linear-equations/', title: 'Persamaan Linear' },
  { path: '/id/physics/kinematics/uniform-linear-motion/', title: 'Gerak Lurus Beraturan' },
];

for (const lesson of LESSONS) {
  test(`${lesson.path} is written in Indonesian`, async ({ page }) => {
    await page.goto(lesson.path);
    await expect(page.getByRole('heading', { level: 1, name: lesson.title })).toBeVisible();
    await expect(page.locator('[data-translation-notice]')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  });
}

test('the Indonesian maths lesson renders its formulas', async ({ page }) => {
  await page.goto('/id/mathematics/algebra/linear-equations/');
  await expect(page.locator('.katex').first()).toBeVisible();
});

test('the Indonesian physics lesson has the simulation', async ({ page }) => {
  await page.goto('/id/physics/kinematics/uniform-linear-motion/');
  const sim = page.locator('[data-simulation="uniform-motion"]');
  await sim.scrollIntoViewIfNeeded();
  await expect(sim.getByRole('button', { name: 'Putar' })).toBeEnabled();
});

function quiz(page: Page): Locator {
  return page.getByRole('region', { name: 'Uji pemahamanmu' });
}

test('passing the Indonesian quiz completes the lesson in both languages', async ({ page }) => {
  await page.goto(ID_PROGRAMMING);
  for (const option of ['const', '"string"', 'float', '"53"', 'totalScore']) {
    await quiz(page).getByRole('button', { name: option, exact: true }).click();
    await quiz(page).getByRole('button', { name: /^(Soal berikutnya|Lihat hasil)$/ }).click();
  }
  await expect(quiz(page).getByText('Pelajaran selesai!')).toBeVisible();

  await page.goto('/id/programming/');
  await expect(page.getByRole('link', { name: /Variabel dan Tipe Data/ }).getByText('Selesai')).toBeVisible();
  await page.goto('/programming/');
  await expect(page.getByRole('link', { name: /Variables & Data Types/ }).getByText('Completed')).toBeVisible();
});

test.describe('Python', () => {
  test.setTimeout(120_000);

  test('the Indonesian Python exercise accepts the fixed program', async ({ page }) => {
    await page.goto(ID_PROGRAMMING);
    const exercise = page.locator('[data-code-runner="exercise"][data-language="python"]').first();
    await exercise.scrollIntoViewIfNeeded();
    await expect(exercise.locator('.cm-editor')).toBeVisible();
    await exercise.locator('.cm-content').click();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.insertText('name = "Ada"\nage = 16\nprint(f"{name} berusia {age} tahun")');
    await exercise.getByRole('button', { name: 'Jalankan', exact: true }).click();
    await expect(exercise.locator('[data-result]')).toHaveText('✓ Benar! Keluaranmu sesuai.', {
      timeout: 60_000,
    });
  });
});
