import { expect, test, type Page } from '@playwright/test';

const LESSON = '/physics/kinematics/uniform-linear-motion/';

async function openSettings(page: Page, name = 'Settings') {
  const button = page.getByRole('button', { name, exact: true });
  await expect(button).toBeEnabled();
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  return button;
}

test('switching language from Settings keeps you on the same page', async ({ page }) => {
  await page.goto(LESSON);
  await openSettings(page);
  await page.getByRole('link', { name: 'Bahasa Indonesia' }).click();
  await expect(page).toHaveURL(new RegExp(`/id${LESSON}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');

  await openSettings(page, 'Pengaturan');
  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(new RegExp(`(?<!/id)${LESSON}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('the current language is marked', async ({ page }) => {
  await page.goto('/id/');
  await openSettings(page, 'Pengaturan');
  await expect(page.getByRole('link', { name: 'Bahasa Indonesia' })).toHaveAttribute('aria-current', 'true');
  await expect(page.getByRole('link', { name: 'English' })).not.toHaveAttribute('aria-current', 'true');
});

for (const [from, to] of [
  ['/mathematics/', '/id/mathematics/'],
  ['/', '/id/'],
] as const) {
  test(`the language switch on ${from} goes to ${to}`, async ({ page }) => {
    await page.goto(from);
    await openSettings(page);
    await expect(page.getByRole('link', { name: 'Bahasa Indonesia' })).toHaveAttribute('href', to);
  });
}

test('the theme can be chosen in Settings, in Indonesian too', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/id/');
  const html = page.locator('html');
  await openSettings(page, 'Pengaturan');
  await expect(page.getByRole('radio', { name: 'Sistem' })).toBeChecked();
  await page.getByRole('radio', { name: 'Gelap' }).check();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole('radio', { name: 'Terang' }).check();
  await expect(html).not.toHaveClass(/dark/);
  await page.reload();
  await expect(html).not.toHaveClass(/dark/);
  await openSettings(page, 'Pengaturan');
  await expect(page.getByRole('radio', { name: 'Terang' })).toBeChecked();
});

test('Settings works with the keyboard and Escape returns focus', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Settings', exact: true });
  await expect(button).toBeEnabled();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'English' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Bahasa Indonesia' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { checked: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await expect(button).toBeFocused();
  await expect(page.getByRole('link', { name: 'Bahasa Indonesia' })).toBeHidden();
});

test('clicking outside closes Settings', async ({ page }) => {
  await page.goto('/');
  const button = await openSettings(page);
  await page.getByRole('heading', { level: 1 }).click();
  await expect(button).toHaveAttribute('aria-expanded', 'false');
});

test.describe('on a 375 px phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('the Settings panel fits on screen', async ({ page }) => {
    await page.goto(`/id${LESSON}`);
    await openSettings(page, 'Pengaturan');
    const panel = page.locator('[data-settings-panel]');
    await expect(panel).toBeVisible();
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
