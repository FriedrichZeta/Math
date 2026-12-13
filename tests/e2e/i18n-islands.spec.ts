import { expect, test, type Locator, type Page } from '@playwright/test';

const ID_PROGRAMMING = '/id/programming/basics/variables-and-data-types/';
const ID_PHYSICS = '/id/physics/kinematics/uniform-linear-motion/';

async function showRunner(page: Page, language: 'javascript' | 'python'): Promise<Locator> {
  const runner = page.locator(`[data-code-runner][data-language="${language}"]`).first();
  await runner.scrollIntoViewIfNeeded();
  await expect(runner.getByRole('button', { name: 'Jalankan' })).toBeEnabled();
  return runner;
}

test('the quiz speaks Indonesian', async ({ page }) => {
  await page.goto(ID_PROGRAMMING);
  const quiz = page.locator('section[aria-labelledby="quiz-title"]');
  await expect(quiz.getByText('Soal 1 dari 5')).toBeVisible();
  const firstOption = quiz.getByRole('group').getByRole('button').first();
  await firstOption.click();
  await expect(quiz.getByText(/^(Benar!|Belum tepat\.)$/)).toBeVisible();
  await expect(quiz.getByRole('button', { name: 'Soal berikutnya' })).toBeVisible();
});

test('the code runner speaks Indonesian', async ({ page }) => {
  await page.goto(ID_PROGRAMMING);
  const runner = await showRunner(page, 'javascript');
  await expect(runner.getByRole('button', { name: 'Atur ulang' })).toBeVisible();
  await expect(runner.getByText('Keluaran', { exact: true })).toBeVisible();
  await expect(runner.getByText('Tekan Jalankan untuk melihat hasil kode ini.')).toBeVisible();
  await expect(runner.getByRole('textbox', { name: 'Editor kode JavaScript' })).toBeVisible();
});

test('our own error messages are in Indonesian', async ({ page }) => {
  await page.goto(ID_PROGRAMMING);
  const runner = await showRunner(page, 'javascript');
  await runner.getByRole('textbox').click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText('while (true) {}');
  await runner.getByRole('button', { name: 'Jalankan' }).click();
  await expect(runner.locator('[data-output-error]')).toHaveText(
    'Kodemu berjalan terlalu lama — apakah ada perulangan tanpa akhir?',
    { timeout: 15_000 },
  );
});

test('the simulation speaks Indonesian and uses a decimal comma', async ({ page }) => {
  await page.goto(ID_PHYSICS);
  const sim = page.locator('[data-simulation="uniform-motion"]');
  await sim.scrollIntoViewIfNeeded();
  await expect(sim.getByRole('button', { name: 'Putar' })).toBeEnabled();
  await expect(sim.getByRole('button', { name: 'Atur ulang' })).toBeVisible();
  for (const label of ['Posisi awal x₀', 'Kecepatan v', 'Waktu t']) {
    await expect(sim.getByLabel(label)).toBeVisible();
  }
  await expect(sim.locator('[data-readout]')).toHaveText('x = x₀ + v·t = 0 + 2,0 · 0,0 = 0,0 m');
  await expect(sim.getByRole('img', { name: /Grafik posisi–waktu/ })).toBeVisible();
  await expect(sim.getByLabel('Kecepatan v')).toHaveAttribute('aria-valuetext', '2,0 meter per detik');
});
