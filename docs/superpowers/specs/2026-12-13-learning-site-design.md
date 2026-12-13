# Interactive Learning Site — Design

Date: 2026-12-13
Status: Draft, awaiting approval

## 1. Intent

An interactive learning website for **high school students (ages 15–18)** covering three
subjects to start — **Programming, Mathematics, Physics** — from basic to intermediate level.
Each lesson combines a short explanation, worked examples, properly rendered formulas,
something to *do* (run code, move a slider) and a quiz with instant feedback.

The real value is a **content platform that grows**: the three sample lessons prove the
template; afterwards, new lessons are added by writing a Markdown/MDX file, with no code
changes. Lessons may be written by non-developers who copy a template.

All content, UI text, code, comments and file names are in English.

## 2. Goals, non-goals, anti-goals

**Goals (MVP)**
1. Home page: choose a subject (with progress per subject).
2. Structure: Subject → Chapter → Lesson.
3. Lesson page: explanation + examples, KaTeX math, runnable JS/Python code editor with
   auto-checked exercises, physics simulation(s), multiple-choice quiz with instant feedback.
4. Progress saved in `localStorage` (no login).
5. Fully responsive, comfortable on a 375 px phone.
6. Light/dark mode (follows the system by default, user can override).
7. One complete sample lesson per subject:
   - Programming → *Variables & Data Types*
   - Mathematics → *Linear Equations*
   - Physics → *Uniform Linear Motion*

**Non-goals (not in this MVP)**
- Accounts, login, backend, database, syncing progress across devices.
- Server-side code execution; languages other than JavaScript and Python.
- A content-editing UI (authors edit files).
- Search, i18n, gamification (badges, streaks), analytics.

**Anti-goals (failure even if it "works")**
- Cluttered, busy UI that competes with the content.
- Heavy pages on mobile: Pyodide (~10 MB) must never load unless the student presses
  *Run* on a Python block.
- Adding a lesson requires touching code (beyond copying a template file).
- A typo in lesson content silently breaks a page instead of failing the build with a
  clear message.

## 3. Constraints

- Static site: must deploy to any static host (Vercel, Netlify, GitHub Pages, …).
  Hosting is undecided, so no host-specific features.
- No third-party runtime CDNs: Pyodide is self-hosted (copied from `node_modules` at build).
- Accessibility: full keyboard access, visible focus, `prefers-reduced-motion` honored.
- Node 22, npm.

## 4. Approaches considered

| Decision | Options | Chosen | Why |
|---|---|---|---|
| Framework | Next.js + TS + Tailwind · **Astro + TS + Tailwind + React islands** | Astro | Content-first site; native MDX + typed content collections; ships zero JS except interactive islands → fast on mobile. Next.js only wins if login/backend is imminent (it isn't). *User picked Astro.* |
| Code editor | Monaco · **CodeMirror 6** · textarea | CodeMirror 6 | Monaco is several MB and poor on touch; CodeMirror ≈150 KB, mobile-friendly. |
| Code execution | server runner · **in-browser Web Worker** | Worker | No backend; worker isolates the page and can be terminated on timeout (infinite loops). JS runs natively; Python via self-hosted Pyodide, lazy-loaded. |
| Math | MathJax (runtime) · **KaTeX at build time** | KaTeX via `remark-math` + `rehype-katex` | Zero runtime JS for formulas; only KaTeX CSS + fonts. |
| Quiz storage | `<Quiz>` in MDX · separate file · **YAML in frontmatter** | Frontmatter | Non-coder friendly; validated by Zod at build time. |
| Exercises | component with code in a prop · **tagged code fence** | Tagged fence + remark plugin | Authors write a normal code block. |
| Simulation rendering | Canvas · **SVG** | SVG | Crisp at any size, accessible, sufficient for a few moving objects + a live graph. |

## 5. Stack

- **Astro 7** (static output), **TypeScript** (strict), **Tailwind CSS 4** +
  `@tailwindcss/typography` for lesson prose.
- **React** for interactive islands only (code runner, quiz, simulations, theme toggle,
  progress badges).
- `@astrojs/mdx`, `remark-math`, `rehype-katex`, `katex`.
- `codemirror` 6 + `@codemirror/lang-javascript`, `@codemirror/lang-python`.
- `pyodide` (npm package, copied to `public/pyodide/` by a build step, git-ignored).
- **Vitest** for unit tests, **Playwright** for end-to-end smoke tests.
- System font stack (no web-font download).

## 6. Routes

| URL | Page |
|---|---|
| `/` | Home: subject cards with description and progress (% lessons completed). |
| `/{subject}/` | Subject page: chapters in order, each listing its lessons with status (not started / in progress / completed) and duration. |
| `/{subject}/{chapter}/{lesson}/` | Lesson page. |
| `404` | Friendly not-found page with a link home. |

No separate chapter page: a chapter is a section of the subject page (`/{subject}/#{chapter}`).

## 7. Folder structure

```
/
├─ astro.config.mjs            # MDX, React, KaTeX, remark-runnable-code
├─ package.json
├─ tsconfig.json
├─ scripts/
│  └─ copy-pyodide.mjs         # copies node_modules/pyodide → public/pyodide (pre dev/build)
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ content.config.ts        # content collections + Zod schemas
│  ├─ content/
│  │  ├─ subjects/             # one YAML per subject
│  │  │  ├─ programming.yaml
│  │  │  ├─ mathematics.yaml
│  │  │  └─ physics.yaml
│  │  ├─ chapters/             # one YAML per chapter, foldered by subject
│  │  │  ├─ programming/basics.yaml
│  │  │  ├─ mathematics/algebra.yaml
│  │  │  └─ physics/kinematics.yaml
│  │  └─ lessons/              # MDX, foldered by subject/chapter
│  │     ├─ programming/basics/variables-and-data-types.mdx
│  │     ├─ mathematics/algebra/linear-equations.mdx
│  │     └─ physics/kinematics/uniform-linear-motion.mdx
│  ├─ layouts/
│  │  ├─ BaseLayout.astro      # <head>, theme script, header, footer
│  │  └─ LessonLayout.astro    # breadcrumbs, sidebar, prose, quiz, prev/next
│  ├─ pages/
│  │  ├─ index.astro
│  │  ├─ 404.astro
│  │  └─ [subject]/
│  │     ├─ index.astro
│  │     └─ [chapter]/[lesson].astro
│  ├─ components/
│  │  ├─ layout/               # Header, Footer, Breadcrumbs, LessonSidebar, PrevNext, ThemeToggle
│  │  ├─ content/              # MDX building blocks: Callout, CodeRunner(.astro wrapper), Simulation(.astro wrapper)
│  │  ├─ progress/             # SubjectProgress, LessonStatus (islands reading localStorage)
│  │  ├─ quiz/                 # Quiz island
│  │  ├─ code/                 # CodeEditor, CodeRunner island, OutputPanel
│  │  └─ sims/                 # registry.ts + UniformMotionSim, shared SimSlider, LineChart
│  ├─ lib/
│  │  ├─ content.ts            # queries: subjects, chapters, lessons, ordering, prev/next
│  │  ├─ progress.ts           # localStorage progress store (pure + subscribe)
│  │  ├─ quiz.ts               # scoring / pass logic (pure)
│  │  ├─ theme.ts
│  │  ├─ runner/
│  │  │  ├─ run-code.ts        # spawns worker, timeout, returns {stdout, stderr, error}
│  │  │  ├─ js.worker.ts
│  │  │  ├─ py.worker.ts       # lazy-loads Pyodide
│  │  │  └─ check-output.ts    # compares output with expected (pure)
│  │  ├─ physics/uniform-motion.ts  # x(t) = x0 + v·t etc. (pure)
│  │  └─ remark/remark-runnable-code.ts
│  └─ styles/global.css        # Tailwind, theme tokens, KaTeX import
├─ tests/
│  ├─ unit/                    # Vitest
│  └─ e2e/                     # Playwright
└─ docs/
   ├─ superpowers/specs/…      # this document
   └─ authoring-guide.md       # how to add a subject, chapter, lesson, quiz, exercise
```

## 8. Content schema

Identity comes from the file path, so authors never repeat it.

**Subject** — `src/content/subjects/{subject}.yaml`
```yaml
title: Programming
description: Learn to think like a programmer with JavaScript and Python.
icon: code            # one of a fixed icon set: code | sigma | atom
order: 1
```

**Chapter** — `src/content/chapters/{subject}/{chapter}.yaml`
```yaml
title: Programming Basics
description: Variables, types and your first programs.
order: 1
```

**Lesson** — `src/content/lessons/{subject}/{chapter}/{lesson}.mdx`
```yaml
---
title: Variables & Data Types
description: Store values in variables and learn the basic data types.
order: 1                      # position within the chapter
duration: 15                  # minutes, shown in lists
level: basic                  # basic | intermediate
objectives:
  - Declare variables in JavaScript and Python
  - Recognise numbers, strings and booleans
quiz:
  passScore: 0.7              # optional, default 0.7
  questions:
    - question: Which keyword declares a variable that cannot be reassigned in JavaScript?
      options: [var, let, const, static]
      answer: const           # must equal one of the options (checked at build)
      explanation: "`const` creates a binding that cannot be reassigned."
---
```

Validation rules (Zod, failing the build with a clear message):
- Every lesson's `{subject}` and `{subject}/{chapter}` must exist as subject/chapter files.
- `answer` must be one of `options`; 2–6 options; at least 1 question.
- `order` unique within its parent (warn, not fail).
- Question text, options and explanations may contain inline Markdown and `$…$` math.

**Body features available to authors (no imports needed):**

| Feature | Syntax |
|---|---|
| Math | `$x = 3$` inline, `$$ … $$` block |
| Runnable playground | ` ```js run ` / ` ```python run ` |
| Auto-checked exercise | ` ```python exercise expected="Hello, Ada!" ` — student edits the starter code; output (trimmed, line-ending normalised) is compared with `expected`. Optional `hint="…"`. Multi-line expected output via `\n`. |
| Callout | `<Callout type="tip\|note\|warning" title="…">…</Callout>` |
| Simulation | `<Simulation name="uniform-motion" />` — names resolve through `components/sims/registry.ts`. |

Plain ` ```js ` blocks (without `run`/`exercise`) render as static highlighted code
(Astro's built-in Shiki, light/dark themes).

## 9. Key components and behaviour

**Theme** — Inline script in `<head>` applies `dark` class before paint (no flash).
Default = system preference; toggle cycles Light / Dark / System, stored in
`localStorage["learn:theme"]`.

**Navigation** — Sticky header: logo, subject links (collapse into a menu < 768 px), theme
toggle. Lesson page: breadcrumbs (Subject › Chapter › Lesson); sidebar listing the
chapter's lessons with status (on mobile: a collapsible "In this chapter" panel above the
content); Previous / Next lesson links at the bottom (crossing chapter boundaries within
a subject).

**Progress** — `localStorage["learn:progress:v1"]`:
```json
{ "lessons": { "programming/basics/variables-and-data-types":
  { "status": "completed", "bestScore": 0.8, "updatedAt": "2026-12-13T10:00:00Z" } } }
```
- Opening a lesson → `in-progress` (never downgrades `completed`).
- Passing the quiz (≥ `passScore`) → `completed`; `bestScore` keeps the maximum.
- Corrupt/unknown data is ignored and reset safely; all islands stay in sync via a
  subscribe mechanism + the `storage` event (multiple tabs).
- A "Reset progress" action in the footer (with confirmation).
- Static HTML renders neutral state; islands fill in status after hydration (no layout
  shift: badges reserve their space).

**Quiz** — One question at a time on mobile-friendly large option buttons. On selecting an
option: lock the question, mark correct/incorrect, show the explanation (instant feedback).
After the last question: score, pass/fail message, "Try again" (shuffles nothing — same
order, kept simple). Keyboard: arrow keys/Tab between options, Enter to select.

**Code runner** — CodeMirror editor with starter code, language label, *Run* and *Reset*
buttons, output panel (stdout, errors in red). Exercise mode adds a result line
(✅ Correct / ❌ "Expected … but got …") and an optional *Hint*. Execution in a fresh
worker per run with a 5 s timeout ("Your code took too long — is there an infinite
loop?"). JS: `console.log` captured. Python: Pyodide loaded on first Python run with a
visible "Loading Python… (first time only)" state; worker kept warm for later runs,
recreated after a timeout. Errors are shown in student-friendly form (last line of the
Python traceback emphasised).

**Uniform motion simulation** — A car on a horizontal track with a distance scale.
Sliders: initial position x₀ (−20…20 m), velocity v (−10…10 m/s); Play / Pause / Reset;
time readout. Live position–time graph (x vs t, straight line) and velocity–time graph
(horizontal line), with the current point highlighted. Readouts show the formula filled
in: `x = x₀ + v·t = 5 + 2·3.0 = 11 m`. Respects reduced motion (no autoplay; scrubbing
time slider instead of animation). Physics math lives in pure, unit-tested functions.

A projectile-motion simulation is a natural next lesson but is not part of this MVP's
sample content.

## 10. Visual design

- Main colour: calm blue (`#2563EB` light / `#60A5FA` accents in dark), neutral slate
  surfaces; one accent colour; success green / error red used only for feedback.
- Readable prose: 16–18 px body, line length ≤ 70ch, generous line-height.
- Cards with subtle borders, minimal shadows; no gradients, no glassmorphism.
- Works from 375 px to 1280 px+ with no horizontal page scroll (code blocks and formulas
  scroll within themselves).
- UI follows the installed VectorLab UX skills; `ux-audit` before each stage is
  declared done.

## 11. Build stages (user-specified order)

1. **Skeleton & navigation** — Astro project, Tailwind, theme toggle, content collections
   with the 3 subjects/chapters and placeholder lessons, home, subject page, lesson route,
   breadcrumbs, sidebar, prev/next, progress store (status on open).
2. **Lesson page** — MDX rendering, prose styling, KaTeX, callouts, static code
   highlighting, full text of the 3 sample lessons.
3. **Quiz** — quiz island, scoring, completion → progress.
4. **Code editor** — CodeMirror, JS + Python workers, `run` / `exercise` fences.
5. **Physics simulation** — uniform motion sim + graphs.

At each stage: unit tests for pure logic, a Playwright smoke test, running locally
instructions (`npm install`, `npm run dev` → http://localhost:4321), and a commit.
An authoring guide (`docs/authoring-guide.md`) is written in stage 2 and extended as
features land.

## 12. Decided by the user
- Audience: high school students.
- Stack: Astro + TypeScript + Tailwind, React islands.
- MDX lessons with frontmatter quizzes, non-coder friendly.
- JS + Python, auto-checked exercises, Python lazy-loaded.
- Completion = quiz passed with ≥ 70 %; "in progress" when opened.
- Calm blue main colour; English everywhere.

## 13. Calls made by the builder (Claude), open to correction
- Self-hosted Pyodide (no CDN), React islands, CodeMirror 6, SVG simulations, KaTeX at
  build time, quiz in frontmatter with `answer` given as the option text.
- No separate chapter page; chapters are sections on the subject page.
- Quiz shows one question at a time with instant feedback; no shuffling.
- 5 s execution timeout.
- System font stack.
- Deployment config left out until a host is chosen (static output works everywhere).
  All internal links go through Astro's `base` so a sub-path host (e.g. GitHub Pages at
  `/Math/`) works by changing one setting.
- `quiz` is optional in the schema: a lesson without a quiz shows a "Mark as complete"
  button instead (all three sample lessons have quizzes).
