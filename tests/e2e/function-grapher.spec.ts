import { expect, test, type Locator, type Page } from '@playwright/test';

/** The function grapher with its `proportion-grapher` preset (direct and inverse proportion). */

const LESSON = '/mathematics/ratio-and-proportion/direct-and-inverse-proportion/';
const LESSON_ID = `/id${LESSON}`;

async function openSim(page: Page, path = LESSON, reset = 'Reset'): Promise<Locator> {
  await page.goto(path);
  const sim = page.locator('[data-simulation="proportion-grapher"]');
  await sim.scrollIntoViewIfNeeded();
  // Ready once hydrated (Reset enabled).
  await expect(sim.getByRole('button', { name: reset })).toBeEnabled();
  return sim;
}

async function press(control: Locator, key: string, times = 1) {
  await control.focus();
  for (let i = 0; i < times; i++) await control.press(key);
}

/** Picks a relationship the way a student does: by clicking its visible segment. */
async function choose(sim: Locator, name: string) {
  await sim.locator('label').filter({ hasText: name }).click();
  await expect(sim.getByRole('radio', { name, exact: true })).toBeChecked();
}

async function expectReadout(sim: Locator, formula: string, trace: string, invariant: string) {
  await expect(sim.locator('[data-readout]')).toHaveText(formula);
  await expect(sim.locator('[data-trace]')).toHaveText(trace);
  await expect(sim.locator('[data-invariant]')).toHaveText(invariant);
}

const yRow = (sim: Locator) => sim.locator('tr[data-row="y"] td');
const current = (sim: Locator) => sim.locator('td[data-current]');

async function noPageOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** The first point of a path's `d` (`M x y …`), in SVG user units. */
async function firstPoint(path: Locator): Promise<{ x: number; y: number }> {
  const d = (await path.getAttribute('d'))!;
  const [x, y] = d
    .replace(/^M\s*/, '')
    .split(/[\sL,]+/)
    .map(Number);
  return { x, y };
}

/** The plot area rectangle, in SVG user units. */
async function plotArea(sim: Locator) {
  const rect = sim.locator('[data-plot-area]');
  const [x, y, width, height] = await Promise.all(
    ['x', 'y', 'width', 'height'].map(async (name) => Number(await rect.getAttribute(name))),
  );
  return { x, y, width, height };
}

/** Every curve path sits in the clipped group, whose clip is the plot area. */
async function expectCurvesClipped(sim: Locator) {
  const ok = await sim.evaluate((root) => {
    const group = root.querySelector('[data-curves]');
    const clip = group?.getAttribute('clip-path')?.match(/^url\(#(.+)\)$/)?.[1];
    if (!group || !clip) return false;
    const clipPath = root.querySelector(`clipPath[id="${clip}"]`);
    if (!clipPath?.querySelector('[data-plot-area]')) return false;
    const paths = [...root.querySelectorAll('path[data-curve]')];
    return paths.length > 0 && paths.every((path) => group.contains(path));
  });
  expect(ok).toBe(true);
}

test.describe('Function grapher: direct proportion', () => {
  test('shows the default line, readout, description and table', async ({ page }) => {
    const sim = await openSim(page);
    await expect(sim.getByText('Simulation: direct and inverse proportion')).toBeVisible();
    await expect(sim.getByText('Choose a relationship and a constant, then move the point.')).toBeVisible();
    await expect(sim.getByRole('radio', { name: 'Direct: y = kx', exact: true })).toBeChecked();
    await expect(sim.getByRole('radio', { name: 'Inverse: y = k/x', exact: true })).not.toBeChecked();
    await expect(sim.getByRole('group', { name: 'Relationship' })).toBeVisible();
    await expect(sim.getByLabel('Constant k')).toHaveAttribute('aria-valuetext', '2');
    await expect(sim.getByLabel('Point x')).toHaveAttribute('aria-valuetext', '4');

    await expectReadout(sim, 'y = 2x', '(4, 8)', 'y ÷ x = 8 ÷ 4 = 2');
    await expect(sim.getByText('Point:', { exact: true })).toBeVisible();
    await expect(sim.locator('[data-caption]')).toHaveText('Direct proportion: y ÷ x is the same at every point.');
    await expect(sim.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Graph of y = 2x for x from 0 to 10: a straight line through the origin. The point is at (4, 8).',
    );

    await expect(sim.locator('path[data-curve="direct"]')).toHaveCount(1);
    await expect(sim.locator('path[data-curve="direct"]')).toHaveAttribute('data-role', 'primary');
    await expectCurvesClipped(sim);
    await expect(sim.locator('[data-trace-point]')).toHaveCount(1);
    await expect(sim.locator('[data-trace-guides]')).toHaveCount(1);

    await expect(sim.locator('[data-table] caption')).toHaveText('Table of values for y = 2x');
    await expect(yRow(sim)).toHaveText(['2', '4', '6', '8', '10', '12']);
    await expect(current(sim)).toHaveText(['4', '8']);
  });

  test('the k slider changes the line, readout and table', async ({ page }) => {
    const sim = await openSim(page);
    const k = sim.getByLabel('Constant k');
    await press(k, 'End');
    await expect(k).toHaveAttribute('aria-valuetext', '2.5');
    await expectReadout(sim, 'y = 2.5x', '(4, 10)', 'y ÷ x = 10 ÷ 4 = 2.5');
    await expect(yRow(sim)).toHaveText(['2.5', '5', '7.5', '10', '12.5', '15']);
    await press(k, 'Home');
    await expectReadout(sim, 'y = 0.5x', '(4, 2)', 'y ÷ x = 2 ÷ 4 = 0.5');
    await press(k, 'ArrowRight');
    await expectReadout(sim, 'y = x', '(4, 4)', 'y ÷ x = 4 ÷ 4 = 1');
    await expect(sim.locator('[data-table] caption')).toHaveText('Table of values for y = x');
  });

  test('the trace follows Point x, and the table marks its column only for x ≤ 6', async ({ page }) => {
    const sim = await openSim(page);
    const point = sim.locator('[data-trace-point]');
    const before = Number(await point.getAttribute('cx'));
    const traceX = sim.getByLabel('Point x');
    await press(traceX, 'Home');
    await expectReadout(sim, 'y = 2x', '(1, 2)', 'y ÷ x = 2 ÷ 1 = 2');
    await expect(current(sim)).toHaveText(['1', '2']);
    expect(Number(await point.getAttribute('cx'))).toBeLessThan(before);
    await press(traceX, 'End');
    await expectReadout(sim, 'y = 2x', '(10, 20)', 'y ÷ x = 20 ÷ 10 = 2');
    await expect(current(sim)).toHaveCount(0);
    expect(Number(await point.getAttribute('cx'))).toBeGreaterThan(before);
  });

  test('clicking the plot near x = 8 moves the point there', async ({ page }) => {
    const sim = await openSim(page);
    const area = (await sim.locator('[data-plot-area]').boundingBox())!;
    await page.mouse.click(area.x + area.width * 0.79, area.y + area.height / 2);
    await expect(sim.locator('[data-trace]')).toHaveText('(8, 16)');
    await expect(sim.getByLabel('Point x')).toHaveValue('8');
    await expect(current(sim)).toHaveCount(0);
  });

  test('dragging across the plot moves the point, snapping to whole numbers', async ({ page }) => {
    const sim = await openSim(page);
    const area = (await sim.locator('[data-plot-area]').boundingBox())!;
    const y = area.y + area.height / 2;
    await page.mouse.move(area.x + area.width * 0.2, y);
    await page.mouse.down();
    await expect(sim.locator('[data-trace]')).toHaveText('(2, 4)');
    await page.mouse.move(area.x + area.width * 0.61, y, { steps: 5 });
    await expect(sim.locator('[data-trace]')).toHaveText('(6, 12)');
    await page.mouse.up();
    // Hovering without pressing does nothing.
    await page.mouse.move(area.x + area.width * 0.9, y);
    await expect(sim.locator('[data-trace]')).toHaveText('(6, 12)');
  });
});

test.describe('Function grapher: inverse proportion', () => {
  test('shows the curve, readout and table of y = 12/x', async ({ page }) => {
    const sim = await openSim(page);
    await choose(sim, 'Inverse: y = k/x');
    await expectReadout(sim, 'y = 12/x', '(4, 3)', 'x × y = 4 × 3 = 12');
    await expect(sim.locator('[data-caption]')).toHaveText('Inverse proportion: x × y is the same at every point.');
    await expect(sim.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Graph of y = 12/x for x from 0 to 10: a curve that falls steeply and then levels off, never touching the axes. The point is at (4, 3).',
    );
    await expect(sim.locator('path[data-curve="inverse"]')).toHaveCount(1);
    await expect(sim.locator('path[data-curve="direct"]')).toHaveCount(0);
    await expectCurvesClipped(sim);
    await expect(sim.getByLabel('Constant k')).toHaveAttribute('aria-valuetext', '12');
    await expect(yRow(sim)).toHaveText(['12', '6', '4', '3', '2.4', '2']);
    await expect(current(sim)).toHaveText(['4', '3']);

    await press(sim.getByLabel('Point x'), 'ArrowRight', 3);
    await expectReadout(sim, 'y = 12/x', '(7, 12/7 ≈ 1.71)', 'x × y = 7 × 12/7 = 12');
    await expect(current(sim)).toHaveCount(0);
  });

  test('the k slider runs from 1 to 25', async ({ page }) => {
    const sim = await openSim(page);
    await choose(sim, 'Inverse: y = k/x');
    const k = sim.getByLabel('Constant k');
    await press(k, 'End');
    await expectReadout(sim, 'y = 25/x', '(4, 6.25)', 'x × y = 4 × 6.25 = 25');
    await expect(yRow(sim)).toHaveText(['25', '12.5', '≈ 8.33', '6.25', '5', '≈ 4.17']);
    await press(k, 'Home');
    await expectReadout(sim, 'y = 1/x', '(4, 0.25)', 'x × y = 4 × 0.25 = 1');
    await expect(yRow(sim)).toHaveText(['1', '0.5', '≈ 0.33', '0.25', '0.2', '≈ 0.17']);
  });

  test('leaves a gap at x = 0: the curve enters through the top edge, right of the y-axis', async ({ page }) => {
    // At 375 px the first sample right of 0 for k = 1 is inside the plot, so this needs the edge refinement.
    await page.setViewportSize({ width: 375, height: 740 });
    const sim = await openSim(page);
    await choose(sim, 'Inverse: y = k/x');
    const curve = sim.locator('path[data-curve="inverse"]');
    for (const key of [null, 'Home']) {
      if (key) await press(sim.getByLabel('Constant k'), key); // k = 12, then k = 1
      await expect(curve).toHaveCount(1);
      const area = await plotArea(sim);
      const start = await firstPoint(curve);
      expect(start.x).toBeGreaterThan(area.x);
      // Starts on or above the top edge (the refined end lies just past it), never in mid-air.
      expect(start.y).toBeLessThanOrEqual(area.y);
    }
  });

  test('the checked segment keeps its colours under the mouse', async ({ page }) => {
    const sim = await openSim(page);
    await choose(sim, 'Inverse: y = k/x'); // the mouse stays over the segment
    const segment = sim.getByText('Inverse: y = k/x', { exact: true });
    const colours = () =>
      segment.evaluate((el) => [getComputedStyle(el).backgroundColor, getComputedStyle(el).color].join(' / '));
    const hovered = await colours();
    await page.mouse.move(0, 0);
    expect(hovered).toBe(await colours());
  });

  test('each relationship remembers its own k', async ({ page }) => {
    const sim = await openSim(page);
    await choose(sim, 'Inverse: y = k/x');
    await press(sim.getByLabel('Constant k'), 'ArrowRight', 8); // 12 → 20
    await expect(sim.locator('[data-readout]')).toHaveText('y = 20/x');
    await choose(sim, 'Direct: y = kx');
    await expect(sim.locator('[data-readout]')).toHaveText('y = 2x');
    await choose(sim, 'Inverse: y = k/x');
    await expect(sim.locator('[data-readout]')).toHaveText('y = 20/x');
  });
});

test.describe('Function grapher: reset and keyboard', () => {
  test('Reset restores every default and keeps focus', async ({ page }) => {
    const sim = await openSim(page);
    await press(sim.getByLabel('Constant k'), 'End');
    await choose(sim, 'Inverse: y = k/x');
    await press(sim.getByLabel('Constant k'), 'Home');
    await press(sim.getByLabel('Point x'), 'End');
    await expectReadout(sim, 'y = 1/x', '(10, 0.1)', 'x × y = 10 × 0.1 = 1');

    const reset = sim.getByRole('button', { name: 'Reset' });
    await reset.click();
    await expect(reset).toBeFocused();
    await expect(sim.getByRole('radio', { name: 'Direct: y = kx', exact: true })).toBeChecked();
    await expectReadout(sim, 'y = 2x', '(4, 8)', 'y ÷ x = 8 ÷ 4 = 2');
    await expect(current(sim)).toHaveText(['4', '8']);
    await choose(sim, 'Inverse: y = k/x');
    await expect(sim.locator('[data-readout]')).toHaveText('y = 12/x');
  });

  test('tab order is choice, k, Reset, Point x; arrows switch the relationship', async ({ page }) => {
    const sim = await openSim(page);
    const directRadio = sim.getByRole('radio', { name: 'Direct: y = kx', exact: true });
    const inverseRadio = sim.getByRole('radio', { name: 'Inverse: y = k/x', exact: true });
    await directRadio.focus();
    await page.keyboard.press('ArrowRight');
    await expect(inverseRadio).toBeChecked();
    await expect(inverseRadio).toBeFocused();
    await expect(sim.locator('[data-readout]')).toHaveText('y = 12/x');
    await page.keyboard.press('Tab');
    await expect(sim.getByLabel('Constant k')).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(sim.locator('[data-readout]')).toHaveText('y = 11/x');
    await page.keyboard.press('Tab');
    await expect(sim.getByRole('button', { name: 'Reset' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(sim.getByLabel('Point x')).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(sim.locator('[data-trace]')).toHaveText('(5, 2.2)');
  });
});

test.describe('Function grapher on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  test('fits without overflow, with a 240px plot and the segments side by side', async ({ page }) => {
    const sim = await openSim(page);
    await noPageOverflow(page);
    const card = (await sim.boundingBox())!;
    expect(card.x + card.width).toBeLessThanOrEqual(375);
    const plot = (await sim.getByRole('img').boundingBox())!;
    expect(plot.height).toBe(240);
    expect(plot.x + plot.width).toBeLessThanOrEqual(card.x + card.width);

    const direct = (await sim.getByText('Direct: y = kx', { exact: true }).boundingBox())!;
    const inverse = (await sim.getByText('Inverse: y = k/x', { exact: true }).boundingBox())!;
    expect(Math.abs(direct.y - inverse.y)).toBeLessThan(1);
    expect(inverse.x + inverse.width).toBeLessThanOrEqual(card.x + card.width);
  });

  test('the widest table, k = 25, fits without scrolling', async ({ page }) => {
    const sim = await openSim(page);
    await choose(sim, 'Inverse: y = k/x');
    await press(sim.getByLabel('Constant k'), 'End');
    await expect(yRow(sim)).toHaveText(['25', '12.5', '≈ 8.33', '6.25', '5', '≈ 4.17']);
    await noPageOverflow(page);
    const table = sim.locator('[data-table]');
    const fits = await table.evaluate(
      (el) => el.scrollWidth <= el.clientWidth && el.parentElement!.scrollWidth <= el.parentElement!.clientWidth,
    );
    expect(fits).toBe(true);
  });

  test('the plot height does not change when the island hydrates', async ({ page }) => {
    await page.goto(LESSON);
    const sim = page.locator('[data-simulation="proportion-grapher"]');
    const plot = sim.getByRole('img');
    await plot.scrollIntoViewIfNeeded();
    const first = (await plot.boundingBox())!.height;
    await expect(sim.getByRole('button', { name: 'Reset' })).toBeEnabled();
    expect((await plot.boundingBox())!.height).toBe(first);
    expect(first).toBe(240);
  });
});

test.describe('Function grapher on a wide screen', () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test('draws a 320px plot and puts the controls in two columns', async ({ page }) => {
    const sim = await openSim(page);
    expect((await sim.getByRole('img').boundingBox())!.height).toBe(320);
    const group = (await sim.getByRole('group', { name: 'Relationship' }).boundingBox())!;
    const k = (await sim.getByLabel('Constant k').boundingBox())!;
    expect(k.x).toBeGreaterThan(group.x + group.width / 2);
  });
});

test.describe('Function grapher in dark mode', () => {
  test.use({ colorScheme: 'dark' });

  test('renders the plot and a visible readout', async ({ page }) => {
    const sim = await openSim(page);
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(sim.getByRole('img')).toBeVisible();
    await choose(sim, 'Inverse: y = k/x');
    await expect(sim.locator('[data-readout]')).toBeVisible();
    await expect(sim.locator('[data-readout]')).toHaveText('y = 12/x');
    await expect(sim.locator('path[data-curve="inverse"]')).toHaveCount(1);
  });
});

test.describe('Function grapher in Indonesian', () => {
  test('uses Indonesian labels and decimal commas', async ({ page }) => {
    const sim = await openSim(page, LESSON_ID, 'Atur ulang');
    await expect(sim).toHaveAttribute('lang', 'id');
    await expect(sim.getByText('Simulasi: perbandingan senilai dan berbalik nilai')).toBeVisible();
    await expect(sim.getByRole('group', { name: 'Jenis perbandingan' })).toBeVisible();
    await expect(sim.getByRole('radio', { name: 'Senilai: y = kx', exact: true })).toBeChecked();
    await expect(sim.getByText('Titik:', { exact: true })).toBeVisible();

    await press(sim.getByLabel('Konstanta k'), 'End');
    await expect(sim.getByLabel('Konstanta k')).toHaveAttribute('aria-valuetext', '2,5');
    await press(sim.getByLabel('Titik x'), 'ArrowLeft');
    await expectReadout(sim, 'y = 2,5x', '(3; 7,5)', 'y ÷ x = 7,5 ÷ 3 = 2,5');
    await expect(sim.locator('[data-caption]')).toHaveText('Perbandingan senilai: y ÷ x sama di setiap titik.');

    await choose(sim, 'Berbalik: y = k/x');
    await press(sim.getByLabel('Titik x'), 'ArrowRight', 2); // 5
    await expectReadout(sim, 'y = 12/x', '(5; 2,4)', 'x × y = 5 × 2,4 = 12');
    await expect(sim.locator('[data-table] caption')).toHaveText('Tabel nilai untuk y = 12/x');
    await expect(yRow(sim)).toHaveText(['12', '6', '4', '3', '2,4', '2']);
    await expect(sim.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Grafik y = 12/x untuk x dari 0 sampai 10: kurva yang turun tajam lalu melandai, tanpa pernah menyentuh sumbu. Titiknya di (5; 2,4).',
    );
    await press(sim.getByLabel('Titik x'), 'ArrowRight', 2); // 7
    await expect(sim.locator('[data-trace]')).toHaveText('(7; 12/7 ≈ 1,71)');
  });
});
