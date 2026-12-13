import { expect, test } from '@playwright/test';

const ID_LESSON = '/id/physics/kinematics/uniform-linear-motion/';

test('the Indonesian home page is in Indonesian and links to Indonesian pages', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Belajar langkah demi langkah, sambil mencoba langsung.',
  );
  const cards = page.locator('a[data-subject-card]');
  await expect(cards).toHaveCount(3);
  for (const name of ['Pemrograman', 'Matematika', 'Fisika']) {
    const card = cards.filter({ hasText: name });
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute('href', /^\/id\//);
  }
  await expect(page.getByText('Mulai belajar →').first()).toBeVisible();
});

test('an Indonesian subject page lists chapters and links to Indonesian lessons', async ({ page }) => {
  await page.goto('/id/physics/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fisika');
  await expect(page.getByRole('heading', { name: 'Kinematika' })).toBeVisible();
  await expect(page.getByText('Bab 1', { exact: true })).toBeVisible();
  await expect(page.getByText(/^1 bab · 1 pelajaran · sekitar \d+ menit$/)).toBeVisible();
  await expect(page.getByText('Belum dimulai')).toBeVisible();
  await expect(page.getByText('0 dari 1 pelajaran selesai').first()).toBeVisible();
  await expect(page.locator(`a[href="${ID_LESSON}"]`)).toHaveCount(1);
});

test('an Indonesian lesson page has Indonesian surroundings and links to both languages', async ({ page }) => {
  await page.goto(ID_LESSON);
  const crumbs = page.getByRole('navigation', { name: 'Navigasi jejak' });
  await expect(crumbs.getByRole('link', { name: 'Fisika' })).toHaveAttribute('href', '/id/physics/');
  await expect(crumbs.getByRole('link', { name: 'Kinematika' })).toHaveAttribute('href', '/id/physics/#kinematics');
  await expect(page.getByText('Yang akan kamu pelajari')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Uji pemahamanmu' })).toBeVisible();
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /\/physics\/kinematics\/uniform-linear-motion\/$/,
  );
  await expect(page.locator('link[rel="alternate"][hreflang="id"]')).toHaveAttribute('href', new RegExp(`${ID_LESSON}$`));
});

test('the Indonesian footer and header are translated', async ({ page }) => {
  await page.goto('/id/');
  await expect(page.getByRole('button', { name: 'Atur ulang kemajuan' })).toBeVisible();
  await expect(page.getByText('Kemajuan belajarmu hanya tersimpan di browser ini.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Langsung ke konten' })).toBeAttached();
});

test('English pages are unchanged', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Learn step by step, by doing.');
  await expect(page.locator('a[data-subject-card]').first()).toHaveAttribute('href', /^\/(programming|mathematics|physics)\/$/);
});

test('the 404 page speaks both languages', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ke beranda' })).toHaveAttribute('href', '/id/');
});

test.describe('on a 375 px phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const path of ['/id/', '/id/physics/', ID_LESSON]) {
    test(`${path} does not scroll sideways`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});
