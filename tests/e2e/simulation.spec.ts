import { expect, test, type Locator, type Page } from '@playwright/test';

const LESSON = '/physics/kinematics/uniform-linear-motion/';

async function openSim(page: Page): Promise<Locator> {
  await page.goto(LESSON);
  const sim = page.locator('[data-simulation="uniform-motion"]');
  await sim.scrollIntoViewIfNeeded();
  // Ready once hydrated (Play enabled).
  await expect(sim.getByRole('button', { name: 'Play' })).toBeEnabled();
  return sim;
}

async function press(slider: Locator, key: string, times = 1) {
  await slider.focus();
  for (let i = 0; i < times; i++) await slider.press(key);
}

const readout = (sim: Locator) => sim.locator('[data-readout]');

test('shows the position formula filled in with the default values', async ({ page }) => {
  const sim = await openSim(page);
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 0 + 2.0 · 0.0 = 0.0 m');
});

test('sliders change velocity and time, and the car moves', async ({ page }) => {
  const sim = await openSim(page);
  const car = sim.locator('[data-car]');
  const before = (await car.boundingBox())!.x;
  await press(sim.getByLabel('Velocity v'), 'ArrowRight', 2); // 2.0 → 3.0
  await press(sim.getByLabel('Time t'), 'End');
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 0 + 3.0 · 10.0 = 30.0 m');
  await expect.poll(async () => (await car.boundingBox())!.x).toBeGreaterThan(before + 20);
});

test('negative values are shown in brackets with a real minus sign', async ({ page }) => {
  const sim = await openSim(page);
  await press(sim.getByLabel('Velocity v'), 'Home'); // −10
  await press(sim.getByLabel('Starting position x₀'), 'End'); // 20
  await press(sim.getByLabel('Time t'), 'ArrowRight', 10); // 1.0 s
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 20 + (−10.0) · 1.0 = 10.0 m');
});

test('play advances time, pause stops it, reset restores the defaults', async ({ page }) => {
  const sim = await openSim(page);
  await sim.getByRole('button', { name: 'Play' }).click();
  await page.waitForTimeout(800);
  await sim.getByRole('button', { name: 'Pause' }).click();
  const paused = await readout(sim).textContent();
  expect(paused).not.toBe('x = x₀ + v·t = 0 + 2.0 · 0.0 = 0.0 m');
  await page.waitForTimeout(400);
  await expect(readout(sim)).toHaveText(paused!);

  await press(sim.getByLabel('Starting position x₀'), 'ArrowRight', 3);
  await sim.getByRole('button', { name: 'Reset' }).click();
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 0 + 2.0 · 0.0 = 0.0 m');
});

test('the motion stops at the end of the track', async ({ page }) => {
  const sim = await openSim(page);
  await press(sim.getByLabel('Starting position x₀'), 'End'); // 20
  await press(sim.getByLabel('Velocity v'), 'End'); // 10
  await press(sim.getByLabel('Time t'), 'End'); // reaches the edge at 3 s
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 20 + 10.0 · 3.0 = 50.0 m');
  await expect(sim.getByText('The car reached the end of the track')).toBeVisible();
});

test('hovering the position–time chart shows the values at that time', async ({ page }) => {
  const sim = await openSim(page);
  const chart = sim.getByRole('img', { name: /Position–time graph/ });
  const box = (await chart.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(sim.locator('[data-chart-tooltip]').first()).toContainText(/t = \d+\.\d s/);
  await expect(sim.locator('[data-chart-tooltip]').first()).toContainText(/x = .* m/);
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });
  test('the simulation fits without page overflow', async ({ page }) => {
    await openSim(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test('changing a setting while playing keeps the animation going with the new value', async ({ page }) => {
  const sim = await openSim(page);
  await sim.getByRole('button', { name: 'Play' }).click();
  await expect(readout(sim)).not.toHaveText(/· 0\.0 =/);
  await press(sim.getByLabel('Velocity v'), 'ArrowRight', 2); // 2.0 → 3.0
  await expect(sim.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(readout(sim)).toContainText('+ 3.0 ·');
  // The clock keeps running after the change.
  const timeOf = async () => Number(/· (\d+\.\d) =/.exec((await readout(sim).textContent()) ?? '')![1]);
  const t1 = await timeOf();
  await expect.poll(timeOf).toBeGreaterThan(t1);
});

test('time is clamped when a setting shortens the motion, and does not jump back later', async ({ page }) => {
  const sim = await openSim(page);
  await press(sim.getByLabel('Time t'), 'End'); // 10 s with v = 2 (car at 20 m)
  await press(sim.getByLabel('Starting position x₀'), 'End'); // 20 m
  await press(sim.getByLabel('Velocity v'), 'End'); // 10 m/s → edge at 3 s
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 20 + 10.0 · 3.0 = 50.0 m');
  await press(sim.getByLabel('Velocity v'), 'Home'); // −10 m/s → edge at 7 s, time stays 3 s
  await expect(readout(sim)).toHaveText('x = x₀ + v·t = 20 + (−10.0) · 3.0 = −10.0 m');
});

test('the formula is not announced to screen readers on every frame while playing', async ({ page }) => {
  const sim = await openSim(page);
  const region = sim.locator('[aria-live]:has([data-readout])');
  await expect(region).toHaveAttribute('aria-live', 'polite');
  await sim.getByRole('button', { name: 'Play' }).click();
  await expect(region).toHaveAttribute('aria-live', 'off');
  await sim.getByRole('button', { name: 'Pause' }).click();
  await expect(region).toHaveAttribute('aria-live', 'polite');
});
