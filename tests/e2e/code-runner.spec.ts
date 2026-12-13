import { expect, test, type Locator, type Page } from '@playwright/test';

const LESSON = '/programming/basics/variables-and-data-types/';

function runners(page: Page, language: 'javascript' | 'python', mode: 'run' | 'exercise') {
  return page.locator(`[data-code-runner="${mode}"][data-language="${language}"]`);
}

/**
 * Runners load their JavaScript when scrolled into view (like a student scrolling).
 * Playwright only scrolls to enabled elements, so scroll first.
 */
async function show(runner: Locator) {
  await runner.scrollIntoViewIfNeeded();
  await expect(runner.locator('.cm-editor')).toBeVisible();
}

/** Replaces the editor's content (insertText avoids auto-indent and auto-close). */
async function setCode(page: Page, runner: Locator, code: string) {
  await show(runner);
  const editor = runner.locator('.cm-content');
  await editor.click();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.insertText(code);
}

async function run(runner: Locator) {
  await show(runner);
  await runner.getByRole('button', { name: 'Run', exact: true }).click();
}

test('running a JavaScript example shows its output', async ({ page }) => {
  await page.goto(LESSON);
  const runner = runners(page, 'javascript', 'run').first();
  await run(runner);
  await expect(runner.locator('[data-output]')).toHaveText('Ada\n16');
});

test('a JavaScript exercise is checked, can be fixed, and can be reset', async ({ page }) => {
  await page.goto(LESSON);
  const runner = runners(page, 'javascript', 'exercise').first();
  await run(runner);
  const result = runner.locator('[data-result]');
  await expect(result).toHaveAttribute('data-result', 'wrong');
  await expect(result).toContainText('Not yet');
  await expect(result.locator('[data-expected]')).toHaveText('number');
  await expect(result.locator('[data-actual]')).toHaveText('string');

  await setCode(page, runner, 'let points = 10;\nconsole.log(typeof points);');
  await run(runner);
  await expect(result).toHaveAttribute('data-result', 'correct');
  await expect(result).toContainText('Correct!');

  await runner.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(runner.locator('.cm-content')).toContainText('let points = "10";');
  await expect(runner.locator('[data-result]')).toHaveCount(0);
});

test('an infinite loop is stopped and the next run still works', async ({ page }) => {
  await page.goto(LESSON);
  const runner = runners(page, 'javascript', 'run').first();
  await setCode(page, runner, 'while (true) {}');
  await run(runner);
  await expect(runner.locator('[data-output-error]')).toContainText('took too long', { timeout: 8000 });
  await setCode(page, runner, 'console.log("still working")');
  await run(runner);
  await expect(runner.locator('[data-output]')).toHaveText('still working');
});

test('errors are shown in the output panel', async ({ page }) => {
  await page.goto(LESSON);
  const runner = runners(page, 'javascript', 'run').first();
  await setCode(page, runner, 'console.log("before");\nthrow new Error("boom");');
  await run(runner);
  await expect(runner.locator('[data-output]')).toHaveText('before');
  await expect(runner.locator('[data-output-error]')).toHaveText('Error: boom');
});

test('Ctrl/Cmd+Enter runs the code from inside the editor', async ({ page }) => {
  await page.goto(LESSON);
  const runner = runners(page, 'javascript', 'run').first();
  await setCode(page, runner, 'console.log(6 * 7)');
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(runner.locator('[data-output]')).toHaveText('42');
});

test.describe('Python', () => {
  test.setTimeout(120_000);

  test('runs Python, checks an exercise, trims tracebacks and stops infinite loops', async ({ page }) => {
    await page.goto(LESSON);
    const example = runners(page, 'python', 'run').first();
    await run(example);
    await expect(example.locator('[data-output]')).toHaveText('Ada\n16', { timeout: 60_000 });

    const exercise = runners(page, 'python', 'exercise').first();
    await setCode(page, exercise, 'name = "Ada"\nage = 16\nprint(f"{name} is {age} years old")');
    await run(exercise);
    await expect(exercise.locator('[data-result]')).toHaveAttribute('data-result', 'correct');

    await setCode(page, example, 'x = 1\nprint(x / 0)');
    await run(example);
    const error = example.locator('[data-output-error]');
    await expect(error).toContainText('ZeroDivisionError: division by zero');
    await expect(error).not.toContainText('_pyodide');

    await setCode(page, example, 'while True:\n    pass');
    await run(example);
    await expect(error).toContainText('took too long', { timeout: 10_000 });
    await setCode(page, example, 'print("back")');
    await run(example);
    await expect(example.locator('[data-output]')).toHaveText('back', { timeout: 60_000 });
  });

  test('explains when Python cannot be loaded, and Run works again afterwards', async ({ page }) => {
    await page.route('**/pyodide/**', (route) => route.abort());
    await page.goto(LESSON);
    const example = runners(page, 'python', 'run').first();
    await run(example);
    await expect(example.locator('[data-output-error]')).toContainText("Python couldn't be loaded", {
      timeout: 30_000,
    });
    await page.unroute('**/pyodide/**');
    await run(example);
    await expect(example.locator('[data-output]')).toHaveText('Ada\n16', { timeout: 60_000 });
  });
});
