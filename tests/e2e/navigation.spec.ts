import { expect, test, type Page } from '@playwright/test';

const LESSON = '/programming/basics/variables-and-data-types/';

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test('home lists the three subjects in order, each linking to its page', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('a[data-subject-card]');
  await expect(cards.locator('h2')).toHaveText(['Programming', 'Mathematics', 'Physics']);
  await expect(cards.nth(2)).toHaveAttribute('href', '/physics/');
});

test('navigate from home to a lesson and see it marked in progress', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-subject-card]', { hasText: 'Programming' }).click();
  await expect(page).toHaveURL(/\/programming\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Programming');
  await expect(page.getByRole('heading', { name: 'Programming Basics' })).toBeVisible();

  const lessonLink = page.getByRole('link', { name: /Variables & Data Types/ });
  await expect(lessonLink.getByText('Not started')).toBeVisible();
  await lessonLink.click();

  await expect(page).toHaveURL(new RegExp(`${LESSON}$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Variables & Data Types');
  const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(crumbs).toContainText('Programming');
  await expect(crumbs).toContainText('Programming Basics');

  await page.goto('/programming/');
  await expect(
    page.getByRole('link', { name: /Variables & Data Types/ }).getByText('In progress'),
  ).toBeVisible();
  await expect(page.getByText('0 of 1 lessons completed')).toBeVisible();
});

test('lesson page has no previous/next when it is the only lesson in its subject', async ({ page }) => {
  await page.goto(LESSON);
  await expect(page.getByRole('link', { name: /Previous lesson/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: /Next lesson/ })).toHaveCount(0);
});

test('theme toggle switches to dark mode and remembers it after reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).not.toHaveClass(/dark/);
  const toggle = page.getByRole('button', { name: /^Theme:/ });
  // System → Light → Dark
  await toggle.click();
  await toggle.click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
});

test('theme follows the system setting by default', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/dark/);
});

test('progress survives corrupt saved data', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('learn:progress:v1', '{broken'));
  await page.goto('/programming/');
  await expect(page.getByText('0 of 1 lessons completed')).toBeVisible();
});

test('reset progress clears lesson status after confirming', async ({ page }) => {
  await page.goto(LESSON);
  await page.goto('/programming/');
  const status = page.getByRole('link', { name: /Variables & Data Types/ });
  await expect(status.getByText('In progress')).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await expect(status.getByText('Not started')).toBeVisible();
});

test('unknown pages show a friendly 404 with a way home', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('not found');
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  await expect(page).toHaveURL(/\/$/);
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  for (const path of ['/', '/programming/', LESSON]) {
    test(`${path} has no horizontal scroll`, async ({ page }) => {
      await page.goto(path);
      await expectNoHorizontalScroll(page);
    });
  }

  test('subjects are reachable through the menu', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Subjects menu').click();
    await page.getByRole('navigation', { name: 'Subjects' }).getByRole('link', { name: 'Physics' }).click();
    await expect(page).toHaveURL(/\/physics\/$/);
  });
});
