# Interactive Learning Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static Astro site where high school students learn Programming, Mathematics and Physics through MDX lessons with formulas, runnable code, simulations and quizzes, with progress in localStorage.

**Architecture:** Astro 7 static output; content collections (YAML subjects/chapters, MDX lessons) validated by Zod; pure TypeScript logic in `src/lib/` (unit-tested with Vitest); React islands only for interactive parts; Playwright smoke tests per stage.

**Tech Stack:** Astro 7, TypeScript (strict), Tailwind CSS 4 (+ typography), React 19, MDX, KaTeX, CodeMirror 6, Pyodide, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-13-learning-site-design.md`

## Global Constraints

- All content, UI text, code, comments and file names in English.
- Static output only; deployable to any static host; all internal links built with `import.meta.env.BASE_URL` (via `url()` helper).
- No third-party runtime CDNs (Pyodide self-hosted, system font stack).
- Main colour calm blue `#2563EB` (light) / `#60A5FA` (dark accents); slate neutrals; no gradients/glassmorphism.
- Works from 375 px to 1280 px+ with no horizontal page scroll.
- Keyboard accessible, visible focus rings, `prefers-reduced-motion` honored.
- localStorage keys: `learn:progress:v1`, `learn:theme`.
- Lesson counts as completed when quiz score ≥ `passScore` (default 0.7); "in-progress" on open; never downgrade completed.
- Node 22, npm; dev server at http://localhost:4321.

## Review Focus

1. Corrupt or foreign JSON in `learn:progress:v1` → treated as empty progress, page works, no console crash. (Task 3)
2. localStorage throws (Safari private mode, blocked storage) → site still renders and navigation works; progress kept in memory for the session. (Task 3)
3. A lesson file placed in a chapter folder whose chapter YAML doesn't exist → build fails naming the file and the missing chapter. (Task 2)
4. Prev/Next at the edges: first lesson of a subject has no "Previous", last has no "Next", and Next crosses chapter boundaries inside a subject but never into another subject. (Task 2)
5. 375 px viewport: header, subject page and lesson page have no horizontal scroll; sidebar collapses above content. (Task 5)

---

## Stage 1 — Skeleton & navigation

### Task 1: Project scaffold, styling and base layout

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`
- Create: `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/lib/url.ts`, `public/favicon.svg`
- Test: `tests/unit/url.test.ts`

**Interfaces:**
- Produces: `url(path: string): string` — prefixes `import.meta.env.BASE_URL`, collapses duplicate slashes, keeps trailing slash for page paths.
- Produces: `BaseLayout` props `{ title: string; description?: string }`, renders `<slot />` inside `<main>`.
- Produces: npm scripts `dev`, `build`, `preview`, `test` (vitest run), `test:e2e` (playwright), `check` (astro check).

- [ ] **Step 1:** Write `tests/unit/url.test.ts`: `url('/programming/')` → `'/programming/'` with base `/`; with base `/Math/` → `'/Math/programming/'`; `url('')` → base. (Make base injectable: `url(path, base = import.meta.env.BASE_URL)`.)
- [ ] **Step 2:** `npm test` → FAIL (module missing).
- [ ] **Step 3:** Install deps, add configs (`trailingSlash: 'always'`, React + MDX integrations, Tailwind via `@tailwindcss/vite`), implement `url()`, `global.css` (Tailwind import, `@custom-variant dark`, theme tokens), `BaseLayout` with inline no-flash theme script.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → succeeds.
- [ ] **Step 5:** Commit.

### Task 2: Content schema, sample content and content queries

**Files:**
- Create: `src/content.config.ts`, `src/content/subjects/{programming,mathematics,physics}.yaml`, `src/content/chapters/{programming/basics,mathematics/algebra,physics/kinematics}.yaml`, `src/content/lessons/…/{variables-and-data-types,linear-equations,uniform-linear-motion}.mdx` (placeholder body + valid frontmatter incl. one quiz question)
- Create: `src/lib/content-model.ts` (pure), `src/lib/content.ts` (astro:content wrapper)
- Test: `tests/unit/content-model.test.ts`

**Interfaces:**
- Produces (`content-model.ts`):
  - `type SubjectInfo = { id: string; title: string; description: string; icon: 'code'|'sigma'|'atom'; order: number }`
  - `type ChapterInfo = { id: string /* "subject/chapter" */; subject: string; slug: string; title: string; description: string; order: number }`
  - `type LessonInfo = { id: string /* "subject/chapter/lesson" */; subject: string; chapter: string; slug: string; title: string; description: string; order: number; duration: number; level: 'basic'|'intermediate'; href: string }`
  - `type SubjectTree = { subject: SubjectInfo; chapters: { chapter: ChapterInfo; lessons: LessonInfo[] }[] }`
  - `buildSubjectTree(subject, chapters, lessons): SubjectTree` (sorted by `order`, then title)
  - `orderedLessons(tree): LessonInfo[]`
  - `findNeighbors(tree, lessonId): { prev?: LessonInfo; next?: LessonInfo }`
  - `validateContent(subjects, chapters, lessons): void` — throws `Error` listing every lesson whose subject or chapter is missing and every chapter whose subject is missing.
- Produces (`content.ts`): `getSubjects(): Promise<SubjectInfo[]>`, `getSubjectTree(subjectId): Promise<SubjectTree>`, `getAllLessons(): Promise<LessonInfo[]>`, `getLessonEntry(id)` (raw collection entry for rendering). Lesson `href = url('/{subject}/{chapter}/{lesson}/')`.
- Lesson frontmatter Zod schema exactly per spec §8 (quiz optional; `answer ∈ options` refine; 2–6 options).

- [ ] **Step 1:** Tests: tree sorting; `orderedLessons` crosses chapters in chapter order; `findNeighbors` first/last/middle/cross-chapter (Review Focus 4); `validateContent` throws with message containing the lesson id and missing chapter id (Review Focus 3); quiz schema rejects `answer` not in options.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement model, schema and content files; call `validateContent` from `content.ts` so the build fails.
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → succeeds.
- [ ] **Step 5:** Commit.

### Task 3: Progress store

**Files:**
- Create: `src/lib/progress.ts`, `src/lib/use-progress.ts` (React hook)
- Test: `tests/unit/progress.test.ts`

**Interfaces:**
- Produces:
  - `type LessonStatus = 'not-started'|'in-progress'|'completed'`
  - `type LessonProgress = { status: Exclude<LessonStatus,'not-started'>; bestScore?: number; updatedAt: string }`
  - `type ProgressData = { lessons: Record<string, LessonProgress> }`
  - Pure: `parseProgress(raw: string|null): ProgressData`, `markOpened(d, id, now: Date)`, `recordQuizResult(d, id, score: number, passScore: number, now: Date)`, `markCompleted(d, id, now)`, `getStatus(d, id): LessonStatus`, `countCompleted(d, ids: string[]): number`
  - Store (side effects, storage injectable): `createProgressStore(storage: Pick<Storage,'getItem'|'setItem'|'removeItem'> | null)` → `{ get(): ProgressData; update(fn: (d) => ProgressData): void; reset(): void; subscribe(fn): () => void }`; singleton `progressStore` using `window.localStorage` guarded by try/catch; listens to `storage` events.
  - Hook: `useProgress(): ProgressData` (via `useSyncExternalStore`, server snapshot = empty).

- [ ] **Step 1:** Tests: parse null/invalid JSON/wrong shape → empty (RF 1); `markOpened` sets in-progress but keeps completed; `recordQuizResult` 0.6 vs pass 0.7 → in-progress with bestScore 0.6; 0.8 → completed; later 0.5 keeps completed & bestScore 0.8; store with a storage whose methods throw still updates in memory and notifies subscribers (RF 2); `reset` clears.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** PASS. **Step 5:** commit.

### Task 4: Theme preference and header/footer chrome

**Files:**
- Create: `src/lib/theme.ts`, `src/components/layout/{ThemeToggle.tsx,Header.astro,Footer.astro,ResetProgressButton.tsx}`
- Modify: `src/layouts/BaseLayout.astro`
- Test: `tests/unit/theme.test.ts`

**Interfaces:**
- Produces: `type ThemePreference = 'light'|'dark'|'system'`; `THEME_KEY = 'learn:theme'`; `nextPreference(p): ThemePreference` (light → dark → system → light); `resolveTheme(p, systemPrefersDark: boolean): 'light'|'dark'`; `readPreference(storage): ThemePreference` (invalid → 'system'); `applyTheme(p)` toggles `dark` class on `<html>`.
- Header: logo "Learnly"-style wordmark → home, subject links (desktop), menu button with disclosure panel (< md), ThemeToggle (icon button with `aria-label` naming current mode). Footer: short text + ResetProgressButton (confirm dialog via `window.confirm`, names what is erased).

- [ ] **Step 1:** Tests for `nextPreference`, `resolveTheme`, `readPreference` (invalid/throwing storage → 'system').
- [ ] **Step 2:** FAIL. **Step 3:** implement + components. **Step 4:** PASS, build OK. **Step 5:** commit.

### Task 5: Pages, navigation and progress UI

**Files:**
- Create: `src/pages/index.astro`, `src/pages/[subject]/index.astro`, `src/pages/[subject]/[chapter]/[lesson].astro`, `src/pages/404.astro`
- Create: `src/layouts/LessonLayout.astro`, `src/components/layout/{Breadcrumbs.astro,LessonSidebar.astro,PrevNext.astro}`, `src/components/progress/{SubjectProgress.tsx,LessonStatusBadge.tsx,MarkLessonOpened.tsx}`, `src/components/SubjectIcon.astro`
- Test: `tests/e2e/navigation.spec.ts`

**Interfaces:**
- Consumes: Task 2 `getSubjects/getSubjectTree/findNeighbors`, Task 3 `useProgress/progressStore/markOpened/getStatus/countCompleted`, Task 1 `url`.
- `SubjectProgress` props `{ lessonIds: string[] }` → "x / n lessons completed" + bar (space reserved before hydration).
- `LessonStatusBadge` props `{ lessonId: string }`.
- `MarkLessonOpened` props `{ lessonId: string }` → on mount `progressStore.update(d => markOpened(d, id, new Date()))`, renders nothing.
- Lesson page in Stage 1 renders the MDX body as-is (styling comes in Stage 2).

- [ ] **Step 1:** E2E tests: home shows 3 subject cards in order Programming, Mathematics, Physics; click Programming → subject page lists chapter + lesson; open lesson → breadcrumbs show Programming › Programming Basics › Variables & Data Types; back on subject page the lesson shows "In progress"; theme toggle switches `html.dark` and persists after reload; 375 px viewport: `document.documentElement.scrollWidth <= 375` on home, subject and lesson pages (RF 5); unknown URL shows 404 with link home.
- [ ] **Step 2:** FAIL. **Step 3:** implement. **Step 4:** `npm run build && npm run test:e2e` → PASS. **Step 5:** commit; push.

---

## Stage 2 — Lesson page

Review Focus additions for Stage 2:
6. A very long display formula or wide table on a 375 px phone → scrolls inside its own box; the page itself never scrolls sideways. (Task 6)
7. An author misspells a callout type (`<Callout type="tipp">`) → the build fails naming the allowed types, instead of rendering an unstyled box. (Task 6)

### Task 6: Lesson rendering pipeline (math, code, prose, callouts)

**Files:**
- Modify: `astro.config.mjs` (remark-math, rehype-katex, Shiki dual themes `github-light`/`github-dark`), `src/layouts/LessonLayout.astro` (prose wrapper, KaTeX CSS), `src/styles/global.css` (prose tweaks, dark Shiki, `.katex-display` horizontal scroll, table scroll)
- Modify: `src/pages/[subject]/[chapter]/[lesson].astro` (pass `components={{ Callout, table: ScrollTable }}` to `<Content />`)
- Create: `src/components/content/Callout.astro`, `src/components/content/ScrollTable.astro`, `src/lib/callout.ts`
- Test: `tests/unit/callout.test.ts`, `tests/e2e/lesson-rendering.spec.ts`

**Interfaces:**
- Produces: `CALLOUT_TYPES = ['tip','note','warning'] as const`; `type CalloutType`; `calloutConfig(type: string): { label: string; tone: CalloutType }` — throws `Error` "Unknown callout type "tipp". Use one of: tip, note, warning." (RF 7).
- `Callout` props `{ type?: CalloutType = 'note'; title?: string }`, renders `<aside role="note" data-callout={type}>` with a visible label (title or default "Tip"/"Note"/"Watch out").
- `ScrollTable` wraps `<table>` in `<div class="table-scroll">` (overflow-x auto).

- [ ] Step 1: Unit tests for `calloutConfig` (labels, unknown type error). E2E (using the sample lessons, which gain a formula, a table, a callout and a code block in this task): lesson page contains `.katex` (inline) and `.katex-display` (block); `[data-callout="tip"]` visible with its label; code block `pre.astro-code` present; dark mode switches code colours (computed color differs between light/dark); 375 px: no page overflow with a deliberately long display formula (RF 6).
- [ ] Step 2: FAIL. Step 3: implement. Step 4: `npm test`, build, e2e → PASS. Step 5: commit.

### Task 7: Full sample lessons and authoring guide

**Files:**
- Modify: the three lesson `.mdx` files (full text; quizzes with 4–5 questions each)
- Create: `docs/authoring-guide.md`; Modify: `README.md` (link to guide)
- Test: `tests/e2e/lesson-content.spec.ts`

Content requirements (high school level, plain English, short paragraphs, worked examples):
- Programming — variables (box analogy), `let`/`const` in JS and assignment in Python, naming rules, types (number/int/float, string, boolean, null/None), checking types (`typeof`, `type()`), common mistakes (`"5" + 3`). Code fences use `js`/`python` with `run` or `exercise expected="…"` meta (become runnable in Stage 4; render as static code until then).
- Mathematics — what a linear equation is, the balance principle, step-by-step method, 4 worked examples (incl. brackets, fractions, unknown on both sides), checking the solution, special cases (no solution / infinitely many), a word problem, common mistakes.
- Physics — position, displacement, velocity, `v = Δx/Δt`, `x(t) = x₀ + v·t`, table of values, reading x–t and v–t graphs (slope / area), unit conversion km/h ↔ m/s, 2 worked examples, common mistakes. The `<Simulation>` tag is added in Stage 5.

- [ ] Step 1: E2E: each lesson shows its section headings (e.g. Programming "Data types", Mathematics "Worked examples", Physics "The position formula"), at least one `.katex` in Math and Physics, and no page overflow at 375 px for all three.
- [ ] Step 2: FAIL. Step 3: write content + guide. Step 4: build + all tests PASS; screenshots reviewed light/dark/mobile. Step 5: commit; push.

## Stage 3 — Quiz

Review Focus additions for Stage 3:
8. A student double-clicks an option, or clicks a second option after answering → the first answer stands and is counted once. (Task 8)
9. A student who already passed retakes the quiz and scores lower → the lesson stays Completed and the best score is kept. (Task 3 tests cover the store; Task 9 e2e confirms through the UI)
10. Keyboard only: Tab reaches the options, arrow keys move between them, Enter/Space answers, focus moves to "Next question" so the student never loses their place. (Task 9)

### Task 8: Quiz logic and build-time rendering of quiz text

**Files:**
- Create: `src/lib/quiz.ts`, `src/lib/inline-markdown.ts`
- Test: `tests/unit/quiz.test.ts`, `tests/unit/inline-markdown.test.ts`

**Interfaces:**
- `type QuizState = { index: number; answers: (string | null)[]; finished: boolean }`
- `type QuizAction = { type: 'select'; option: string } | { type: 'next' } | { type: 'restart' }`
- `initialQuizState(questionCount: number): QuizState`
- `quizReducer(state: QuizState, action: QuizAction): QuizState` — `select` only records when the current question is unanswered; `next` only advances when answered; after the last question `next` sets `finished`; `restart` resets.
- `scoreQuiz(answers: (string | null)[], correctAnswers: string[]): { correct: number; total: number; score: number }` (score 0–1; unanswered = wrong).
- `renderInlineMarkdown(text: string): Promise<string>` — Markdown + `$math$` → HTML (KaTeX), without a wrapping `<p>` when the text is a single paragraph.
- `type RenderedQuestion = { questionHtml: string; options: { value: string; html: string }[]; answer: string; explanationHtml?: string }`; `renderQuiz(quiz: Quiz): Promise<{ passScore: number; questions: RenderedQuestion[] }>` in `inline-markdown.ts`.

- [ ] Step 1: Tests — reducer: select records answer; second select ignored (RF 8); next before answering ignored; next advances; next on last → finished; restart. scoreQuiz: 4/5 → 0.8; nulls count wrong. renderInlineMarkdown: `**bold**` → `<strong>`; `` `x` `` → `<code>`; `$x^2$` → contains `class="katex"`; no `<p>` wrapper; plain text unchanged.
- [ ] Step 2: FAIL. Step 3: implement. Step 4: PASS. Step 5: commit.

### Task 9: Quiz UI and completion

**Files:**
- Create: `src/components/quiz/Quiz.tsx`, `src/components/quiz/MarkCompleteButton.tsx`
- Modify: `src/layouts/LessonLayout.astro` (section "Check your understanding" between content and prev/next), `src/pages/[subject]/[chapter]/[lesson].astro` (pass rendered quiz)
- Test: `tests/e2e/quiz.spec.ts`

**Behaviour (spec §9):** one question at a time; header "Question n of N" + progress bar; options as large buttons; choosing locks the question, marks the choice ✓/✗, reveals the correct option, shows "Correct!" / "Not quite." + explanation in an `aria-live` region and moves focus to "Next question" ("See results" on the last). Results: "You got c of N right (p%)"; pass (≥ passScore) → "Lesson completed!" and a "Next lesson" link when one exists; fail → "You need p% to complete this lesson." Both offer "Try again". Finishing calls `recordQuizResult`. Lessons without a quiz show `MarkCompleteButton` ("Mark as complete" → "Completed").

- [ ] Step 1: E2E — all correct → 100%, "Lesson completed!", subject page shows Completed; one wrong answer shows "Not quite." + explanation and reveals the correct option; 2 of 5 → fail message, lesson stays In progress, Try again returns to question 1; retake after pass with 0% keeps Completed (RF 9); keyboard-only run (RF 10); math in the Mathematics quiz renders `.katex`.
- [ ] Step 2: FAIL. Step 3: implement. Step 4: all tests PASS; screenshots light/dark/mobile. Step 5: commit; push.

## Stage 4 — Code editor

Review Focus additions for Stage 4:
11. Infinite loop or endless printing → stopped after 5 s with "Your code took too long — is there an infinite loop?"; output is capped (first 1,000 lines) so the page stays responsive. (Task 10 unit for the cap; Task 11 e2e for the timeout)
12. Code that throws → the error is shown in red, never a blank panel; Python tracebacks are trimmed to the lines from the student's code, with the last line (the error itself) emphasised. (Task 10 unit, Task 11 e2e)
13. Python can't load (offline, blocked) → a friendly "Python couldn't be loaded. Check your connection and press Run to try again." and Run works again afterwards. (Task 11)
14. Exercise output with a trailing newline, trailing spaces or Windows line endings → still counts as correct. (Task 10)
15. Keyboard users can always leave the editor: Esc then Tab moves focus out (CodeMirror tab-focus mode), and a hint under the editor says so. Ctrl/Cmd+Enter runs. (Task 11)

### Task 10: Code block parsing, output checking and Pyodide hosting

**Files:**
- Create: `src/lib/runner/code-meta.ts`, `src/lib/remark/remark-runnable-code.ts`, `src/lib/runner/check-output.ts`, `src/lib/runner/format.ts`, `scripts/copy-pyodide.mjs`
- Modify: `astro.config.mjs` (add remark plugin), `package.json` (`predev`/`prebuild`: `node scripts/copy-pyodide.mjs`)
- Test: `tests/unit/code-meta.test.ts`, `tests/unit/remark-runnable-code.test.ts`, `tests/unit/check-output.test.ts`, `tests/unit/format.test.ts`

**Interfaces:**
- `type RunnableLanguage = 'javascript' | 'python'`
- `parseCodeMeta(lang: string | null, meta: string | null): null | { language: RunnableLanguage; mode: 'run' | 'exercise'; expected?: string; hint?: string }` — `null` when the meta has neither `run` nor `exercise`. Accepts `js`/`javascript`/`py`/`python`. `expected="…"` and `hint="…"` support `\n` and `\"`. Throws `Error` for `exercise` without `expected`, and for `run`/`exercise` on any other language (message names the language and the allowed ones).
- `remarkRunnableCode()` — replaces matching `code` nodes with an MDX JSX element `<CodeRunner language code mode expected? hint? />`.
- `checkOutput(actual: string, expected: string): boolean` — compares after normalising `\r\n` → `\n`, trimming trailing spaces on each line and trailing blank lines.
- `formatConsoleArgs(args: unknown[]): string` — like the browser console: strings raw, numbers/booleans/null/undefined as written, arrays/objects as compact JSON-like text (`[1, 2]`, `{ a: 1 }`), errors as `Name: message`.
- `trimPythonTraceback(text: string): string` — keeps the `Traceback` header, the frames from `File "<exec>"` and the final error line; drops Pyodide-internal frames.
- `capOutput(lines: string[], max = 1000): string[]` — appends `… output truncated after 1000 lines` when exceeded.

- [ ] Step 1: unit tests for all of the above (incl. RF 12, 14 and the cap in RF 11).
- [ ] Step 2: FAIL. Step 3: implement; copy script copies `pyodide.mjs`, `pyodide.asm.mjs`, `pyodide.asm.wasm`, `python_stdlib.zip`, `pyodide-lock.json` into `public/pyodide/` (git-ignored). Step 4: PASS; `npm run build` shows code blocks with `run`/`exercise` no longer as plain `pre.astro-code`. Step 5: commit.

### Task 11: Running code in the browser (workers, editor, runner UI)

**Files:**
- Create: `src/lib/runner/js.worker.ts`, `src/lib/runner/py.worker.ts`, `src/lib/runner/run-code.ts`, `src/components/code/CodeEditor.tsx`, `src/components/code/CodeRunner.tsx`, `src/components/content/CodeRunner.astro` (wrapper, `client:visible`)
- Modify: `src/pages/[subject]/[chapter]/[lesson].astro` (add `CodeRunner` to MDX components)
- Test: `tests/e2e/code-runner.spec.ts`

**Interfaces:**
- `type RunResult = { output: string; error?: string; timedOut: boolean }`
- `runCode(language: RunnableLanguage, code: string, options?: { timeoutMs?: number; onStatus?: (s: 'loading-python' | 'running') => void }): Promise<RunResult>` — JS: fresh module worker per run, terminated afterwards. Python: one shared worker, Pyodide loaded on first use from `url('/pyodide/')`; the 5 s timeout starts when the worker reports it has started executing (loading time excluded); on timeout the worker is terminated and recreated next run. Loading failure → `error` with the RF 13 message.
- `CodeEditor` props `{ value: string; language: RunnableLanguage; onChange(v): void; onRun(): void; label: string }` — CodeMirror 6 with line numbers, history, bracket matching, `indentWithTab`, Ctrl/Cmd+Enter → `onRun`, light theme / One Dark following `html.dark` live.
- `CodeRunner` props `{ language; code; mode; expected?; hint? }` — toolbar (language label, "Exercise" badge, Reset, Run), editor, output panel (`aria-live`), exercise result, optional "Show hint". Before hydration the starter code is shown in a `<pre>` and Run is disabled.

- [ ] Step 1: E2E — JS playground Run shows `Ada` and `16`; JS exercise as given → "Not yet" with expected and actual; after editing the code (`"10"` → `10`) → "Correct!"; Reset restores the starter code; `while (true) {}` → timeout message within 8 s and the next Run still works; a thrown error shows in red; Ctrl+Enter runs; Python `print` run shows output (one test, 60 s timeout); Python exercise fixed → Correct.
- [ ] Step 2: FAIL. Step 3: implement. Step 4: all tests PASS; screenshots light/dark/mobile. Step 5: commit; push.

## Stage 5 — Physics simulation

Review Focus additions for Stage 5:
16. Settings that send the car off the track (e.g. x₀ = 20 m, v = 10 m/s) → the motion stops at the track edge (±50 m) with a note "The car reached the end of the track", the graphs end there too, and the time slider's maximum shrinks to match. (Task 12 unit, Task 13 e2e)
17. v = 0 → the car stays put, the x–t line is horizontal, Play still runs the clock to 10 s. (Task 12)
18. Changing a slider while playing → the animation continues from the same time with the new settings; t is clamped if it is now past the end. (Task 13)
19. Reduced motion or no animation wanted → nothing moves on its own; the time slider lets students scrub through the motion. (Task 13)
20. Readouts never show "-0.0". (Task 12)

### Task 12: Uniform motion maths and chart scales

**Files:** Create `src/lib/physics/uniform-motion.ts`, `src/lib/chart/scale.ts`, `src/components/sims/registry.ts`. Test `tests/unit/uniform-motion.test.ts`, `tests/unit/scale.test.ts`, `tests/unit/sim-registry.test.ts`.

**Interfaces:**
- `TRACK = { min: -50, max: 50 }`, `T_MAX = 10`
- `positionAt(x0: number, v: number, t: number): number`
- `endTime(x0: number, v: number, limits = { tMax: T_MAX, xMin: TRACK.min, xMax: TRACK.max }): number` — time when the car reaches a track edge, or `tMax`; 0 if it starts at the edge moving outwards.
- `formatQuantity(value: number, decimals = 1): string` — fixed decimals, never `-0.0`, minus sign `−` (U+2212).
- `linearScale(domain: [number, number], range: [number, number]): (value: number) => number` and `.invert` via a returned object `{ (v) , invert(px) }` → define as `createScale(domain, range): { map(v: number): number; invert(px: number): number }`.
- `SIMULATIONS = ['uniform-motion'] as const`; `assertSimulation(name: string): SimulationName` — throws `Unknown simulation "x". Available: uniform-motion.`

- [ ] Step 1: tests (positions; endTime for right/left exits, v = 0, already at edge; formatQuantity -0.04 → "0.0", -2.5 → "−2.5"; scale map/invert incl. inverted y range; registry error). Step 2: FAIL. Step 3: implement. Step 4: PASS. Step 5: commit.

### Task 13: Uniform motion simulation UI

**Files:** Create `src/components/sims/UniformMotionSim.tsx`, `src/components/sims/SimSlider.tsx`, `src/components/sims/LineChart.tsx`, `src/components/content/Simulation.astro` (validates name, renders the island `client:visible`). Modify the lesson page components map (`Simulation`) and the physics lesson (insert `<Simulation name="uniform-motion" />` after "The position formula" table). Test `tests/e2e/simulation.spec.ts`.

**Behaviour:** sliders x₀ (−20…20 m, step 1), v (−10…10 m/s, step 0.5), t (0…endTime, step 0.1) — native range inputs with visible labels and values; Play/Pause (rAF at real time; Play at the end restarts from 0), Reset (t = 0, defaults x₀ = 0, v = 2). Track SVG −50…50 m with ticks every 10 m, origin label, start marker, car. Readout: `x = x₀ + v·t = 5 + 2 · 3.0 = 11.0 m` and `Δx = v·t = 6.0 m`. Charts (single series, no legend, 2 px line, brand-600 light / brand-500 dark, recessive grid, ≥8 px current-point marker with 2 px surface ring): x–t (fixed axes t 0–10 s, x −50…50 m) and v–t (v −10…10 m/s) with the area 0…t shaded = displacement. Hover/touch on a chart shows a crosshair and a tooltip with t and the value. Each chart has `role="img"` and an `aria-label` describing the line.

- [ ] Step 1: E2E — defaults readout; moving v slider (keyboard arrows) updates readout and the x–t line slope label; time slider updates x and car position; Play advances t, Pause stops it; Reset restores; off-track settings stop at the edge with the note; hovering the x–t chart shows a tooltip; 375 px no page overflow; `<Simulation name="nope">` fails the build (manual check).
- [ ] Step 2: FAIL. Step 3: implement. Step 4: all tests PASS; screenshots light/dark/mobile. Step 5: commit; push. Then the final whole-branch review.
