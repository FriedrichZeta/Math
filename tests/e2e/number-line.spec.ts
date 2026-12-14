import { expect, test, type Locator, type Page } from '@playwright/test';

/** The number-line simulation: `number-line` (integer jumps) and `fraction-line` (fractions). */

const INTEGERS = '/mathematics/arithmetic/negative-numbers/';
const FRACTIONS = '/mathematics/arithmetic/fractions/';

async function openSim(page: Page, path: string, name: 'number-line' | 'fraction-line', reset = 'Reset'): Promise<Locator> {
  await page.goto(path);
  const sim = page.locator(`[data-simulation="${name}"]`);
  await sim.scrollIntoViewIfNeeded();
  // Ready once hydrated (Reset enabled).
  await expect(sim.getByRole('button', { name: reset })).toBeEnabled();
  return sim;
}

async function press(control: Locator, key: string, times = 1) {
  await control.focus();
  for (let i = 0; i < times; i++) await control.press(key);
}

const readout = (sim: Locator) => sim.locator('[data-readout]');

/** Picks an operation the way a student does: by clicking its visible segment. */
async function choose(sim: Locator, name: string) {
  await sim.locator('label').filter({ hasText: name }).click();
  await expect(sim.getByRole('radio', { name, exact: true })).toBeChecked();
}

async function noPageOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** True when `inner`'s box lies within `outer`'s box. */
async function isInside(inner: Locator, outer: Locator): Promise<boolean> {
  const a = (await inner.boundingBox())!;
  const b = (await outer.boundingBox())!;
  const eps = 0.5;
  return a.x >= b.x - eps && a.y >= b.y - eps && a.x + a.width <= b.x + b.width + eps && a.y + a.height <= b.y + b.height + eps;
}

test.describe('Integer mode', () => {
  test('shows the default jump, its explanation and its description', async ({ page }) => {
    const sim = await openSim(page, INTEGERS, 'number-line');
    await expect(sim.getByText('Simulation: number line')).toBeVisible();
    await expect(readout(sim)).toHaveText('−3 + 5 = 2');
    await expect(sim.locator('[data-explanation]')).toHaveText('Adding 5 means moving 5 to the right.');
    await expect(sim.getByText('5 right →')).toBeVisible();
    await expect(sim.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Number line from −20 to 20. Start at −3, move 5 to the right, end at 2.',
    );
    await expect(sim.locator('[data-jump]')).toHaveCount(1);
    await expect(sim.getByRole('radio', { name: '+ Add', exact: true })).toBeChecked();
    await expect(sim.getByLabel('Start number a')).toHaveAttribute('aria-valuetext', '−3');
  });

  test('works by keyboard: 3 − (−4) lands where 3 + 4 does', async ({ page }) => {
    const sim = await openSim(page, INTEGERS, 'number-line');
    await press(sim.getByLabel('Start number a'), 'End');
    for (let i = 0; i < 7; i++) await page.keyboard.press('ArrowLeft'); // 10 → 3
    await page.keyboard.press('Tab'); // onto the checked radio, Add
    await expect(sim.getByRole('radio', { name: '+ Add', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(sim.getByRole('radio', { name: '− Subtract', exact: true })).toBeChecked();
    await page.keyboard.press('Tab'); // onto Second number
    await expect(sim.getByLabel('Second number b')).toBeFocused();
    await page.keyboard.press('Home');
    for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight'); // −10 → −4
    await expect(readout(sim)).toHaveText('3 − (−4) = 7');
    await expect(sim.locator('[data-explanation]')).toHaveText(
      'Subtracting −4 is the same as adding 4: move 4 to the right.',
    );
    const resultSubtract = (await sim.locator('[data-result-point]').boundingBox())!.x;

    // Back to Add, and b = 4: the result marker is in the same place.
    await choose(sim, '+ Add');
    await press(sim.getByLabel('Second number b'), 'ArrowRight', 8); // −4 → 4
    await expect(readout(sim)).toHaveText('3 + 4 = 7');
    expect((await sim.locator('[data-result-point]').boundingBox())!.x).toBeCloseTo(resultSubtract, 0);
  });

  test('reset restores the defaults and keeps focus on Reset', async ({ page }) => {
    const sim = await openSim(page, INTEGERS, 'number-line');
    await press(sim.getByLabel('Start number a'), 'ArrowRight', 3);
    await choose(sim, '− Subtract');
    await expect(readout(sim)).toHaveText('0 − 5 = −5');
    const reset = sim.getByRole('button', { name: 'Reset' });
    await reset.click();
    await expect(readout(sim)).toHaveText('−3 + 5 = 2');
    await expect(sim.getByRole('radio', { name: '+ Add', exact: true })).toBeChecked();
    await expect(reset).toBeFocused();
  });

  test('the extremes stay on the axis', async ({ page }) => {
    const sim = await openSim(page, INTEGERS, 'number-line');
    const svg = sim.getByRole('img');
    await press(sim.getByLabel('Start number a'), 'Home'); // −10
    await choose(sim, '− Subtract');
    await press(sim.getByLabel('Second number b'), 'End'); // 10
    await expect(readout(sim)).toHaveText('−10 − 10 = −20');
    await expect(sim.getByText('← 10 left')).toBeVisible();
    expect(await isInside(sim.locator('[data-result-point]'), svg)).toBe(true);

    await press(sim.getByLabel('Start number a'), 'End'); // 10
    await press(sim.getByLabel('Second number b'), 'Home'); // −10
    await expect(readout(sim)).toHaveText('10 − (−10) = 20');
    expect(await isInside(sim.locator('[data-result-point]'), svg)).toBe(true);
  });

  test('a move of zero draws no arrow', async ({ page }) => {
    const sim = await openSim(page, INTEGERS, 'number-line');
    await press(sim.getByLabel('Second number b'), 'ArrowLeft', 5); // 5 → 0
    await expect(readout(sim)).toHaveText('−3 + 0 = −3');
    await expect(sim.locator('[data-explanation]')).toHaveText('Adding 0 leaves the number where it is.');
    await expect(sim.getByText('no move', { exact: true })).toBeVisible();
    await expect(sim.locator('[data-jump]')).toHaveCount(0);
  });
});

test.describe('Fraction mode', () => {
  test('shows the default fraction', async ({ page }) => {
    const sim = await openSim(page, FRACTIONS, 'fraction-line');
    await expect(sim.getByText('Simulation: fractions on the number line')).toBeVisible();
    await expect(readout(sim)).toHaveText('3/4 = 0.75');
    await expect(sim.locator('[data-steps]')).toHaveText('3 steps of 1/4 from 0.');
    await expect(sim.locator('[data-steps-marks] path')).toHaveCount(3);
    await expect(sim.getByRole('img')).toHaveAttribute(
      'aria-label',
      'Number line from 0 to 3, each whole split into 4 equal parts. The point is at 3/4, which is 0.75.',
    );
    await expect(sim.getByLabel('Parts in each whole d')).toHaveAttribute('aria-valuetext', '4 parts in each whole');
    await expect(sim.getByLabel('Number of parts n')).toHaveAttribute('aria-valuetext', '3 parts');
  });

  test('simplifies and shows a mixed number', async ({ page }) => {
    const sim = await openSim(page, FRACTIONS, 'fraction-line');
    await press(sim.getByLabel('Number of parts n'), 'ArrowRight', 3); // 3 → 6
    await expect(readout(sim)).toHaveText('6/4 = 3/2 = 1 1/2 = 1.5');
    await expect(sim.locator('[data-steps-marks] path')).toHaveCount(6);
  });

  test('rounds a recurring decimal', async ({ page }) => {
    const sim = await openSim(page, FRACTIONS, 'fraction-line');
    await press(sim.getByLabel('Parts in each whole d'), 'ArrowLeft'); // 4 → 3
    await press(sim.getByLabel('Number of parts n'), 'Home');
    await press(sim.getByLabel('Number of parts n'), 'ArrowRight'); // 1
    await expect(readout(sim)).toHaveText('1/3 ≈ 0.333 (recurring)');
  });

  test('decreasing the parts in each whole clamps the number of parts', async ({ page }) => {
    const sim = await openSim(page, FRACTIONS, 'fraction-line');
    const parts = sim.getByLabel('Number of parts n');
    await press(sim.getByLabel('Parts in each whole d'), 'End'); // 12
    await press(parts, 'End'); // 36
    await expect(readout(sim)).toHaveText('36/12 = 3');
    expect(await isInside(sim.locator('[data-point]'), sim.getByRole('img'))).toBe(true);
    await press(parts, 'ArrowLeft', 6); // 30
    await press(sim.getByLabel('Parts in each whole d'), 'ArrowLeft', 8); // 12 → 4
    await expect(readout(sim)).toHaveText('12/4 = 3');
    await expect(parts).toHaveAttribute('max', '12');
    await expect(parts).toHaveValue('12');
  });

  test('reset restores the defaults', async ({ page }) => {
    const sim = await openSim(page, FRACTIONS, 'fraction-line');
    await press(sim.getByLabel('Number of parts n'), 'Home');
    await expect(readout(sim)).toHaveText('0/4 = 0');
    await expect(sim.locator('[data-steps]')).toHaveText('0 steps: the point stays at 0.');
    await sim.getByRole('button', { name: 'Reset' }).click();
    await expect(readout(sim)).toHaveText('3/4 = 0.75');
  });

  test('is also in the decimals lesson', async ({ page }) => {
    const sim = await openSim(page, '/mathematics/arithmetic/decimals/', 'fraction-line');
    await expect(readout(sim)).toHaveText('3/4 = 0.75');
  });
});

test.describe('on /id/', () => {
  test('the integer mode speaks Indonesian inside the English lesson', async ({ page }) => {
    const sim = await openSim(page, `/id${INTEGERS}`, 'number-line', 'Atur ulang');
    await expect(sim.getByText('Simulasi: garis bilangan')).toBeVisible();
    await expect(sim.getByLabel('Bilangan awal a')).toBeVisible();
    await expect(sim.getByRole('radio', { name: '+ Tambah', exact: true })).toBeChecked();
    await choose(sim, '− Kurangi');
    await expect(readout(sim)).toHaveText('−3 − 5 = −8');
    await expect(sim.locator('[data-explanation]')).toHaveText(
      'Mengurangi dengan 5 berarti bergerak 5 satuan ke kiri.',
    );
  });

  test('the fraction mode uses Indonesian labels and a decimal comma', async ({ page }) => {
    const sim = await openSim(page, `/id${FRACTIONS}`, 'fraction-line', 'Atur ulang');
    await expect(sim.getByLabel('Bagian tiap satu utuh d')).toBeVisible();
    await expect(readout(sim)).toHaveText('3/4 = 0,75');
    await expect(sim.locator('[data-steps]')).toHaveText('3 langkah sebesar 1/4 dari 0.');
    await press(sim.getByLabel('Bagian tiap satu utuh d'), 'ArrowLeft'); // 3
    await expect(readout(sim)).toHaveText('3/3 = 1');
    await press(sim.getByLabel('Banyak bagian n'), 'ArrowLeft', 2); // 1
    await expect(readout(sim)).toHaveText('1/3 ≈ 0,333 (berulang)');
  });
});

test.describe('on a 375px phone', () => {
  test.use({ viewport: { width: 375, height: 740 } });

  for (const [path, name] of [
    [INTEGERS, 'number-line'],
    [FRACTIONS, 'fraction-line'],
  ] as const) {
    test(`the ${name} simulation fits without page overflow`, async ({ page }) => {
      const sim = await openSim(page, path, name);
      await noPageOverflow(page);
      const card = (await sim.boundingBox())!;
      expect(card.x + card.width).toBeLessThanOrEqual(375);
    });
  }

  test('the operation buttons sit side by side and fit the card', async ({ page }) => {
    const sim = await openSim(page, INTEGERS, 'number-line');
    const add = (await sim.getByText('+ Add', { exact: true }).boundingBox())!;
    const subtract = (await sim.getByText('− Subtract', { exact: true }).boundingBox())!;
    expect(Math.abs(add.y - subtract.y)).toBeLessThan(1);
    const card = (await sim.boundingBox())!;
    expect(subtract.x + subtract.width).toBeLessThanOrEqual(card.x + card.width);
  });

  test('a long fraction readout wraps between parts, never inside a mixed number', async ({ page }) => {
    const sim = await openSim(page, FRACTIONS, 'fraction-line');
    await press(sim.getByLabel('Parts in each whole d'), 'ArrowRight', 2); // 6
    await press(sim.getByLabel('Number of parts n'), 'End');
    await press(sim.getByLabel('Number of parts n'), 'ArrowLeft', 8); // 10
    await expect(readout(sim)).toHaveText('10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)');
    const mixed = sim.locator('[data-readout] span', { hasText: '= 1 2/3' });
    const box = (await mixed.boundingBox())!;
    expect(box.height).toBeLessThan(30); // one line
  });
});

test.describe('in dark mode', () => {
  test.use({ colorScheme: 'dark' });

  for (const [path, name, text] of [
    [INTEGERS, 'number-line', '−3 + 5 = 2'],
    [FRACTIONS, 'fraction-line', '3/4 = 0.75'],
  ] as const) {
    test(`the ${name} simulation renders with a visible readout`, async ({ page }) => {
      const sim = await openSim(page, path, name);
      await expect(page.locator('html')).toHaveClass(/dark/);
      await expect(sim.getByRole('img')).toBeVisible();
      await expect(readout(sim)).toBeVisible();
      await expect(readout(sim)).toHaveText(text);
    });
  }
});
