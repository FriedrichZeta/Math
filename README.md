# Learning Lab

An interactive learning website for high school students: **Programming**, **Mathematics**
and **Physics**, from basic to intermediate level. Built with Astro, TypeScript, Tailwind
CSS and React islands. Lessons are MDX files, so new content needs no code changes.

## What's inside

- Subject → chapter → lesson pages, with formulas (KaTeX) and highlighted code
- Multiple-choice quizzes with instant feedback; passing (70%) completes a lesson
- Editable JavaScript and Python code that runs in the browser, with auto-checked exercises
- An interactive uniform-motion simulation with live position–time and velocity–time graphs
- Progress saved in the browser (no login), light/dark mode, works from 375 px phones up
- English and Bahasa Indonesia (under `/id/`), switchable from the Settings button

## Run it locally

Requirements: **Node.js 22.12+** and npm.

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the dev server at http://localhost:4321
```

Other commands:

| Command | What it does |
|---|---|
| `npm run build` | Builds the static site into `dist/` |
| `npm run preview` | Serves the built site at http://localhost:4321 |
| `npm test` | Runs unit tests (Vitest) |
| `npm run build && npm run test:e2e` | Runs end-to-end tests (Playwright) against the build |
| `npm run check` | Type-checks the project |

> First time running end-to-end tests on your machine? Install the browser with
> `npx playwright install chromium`.

## Adding content

See the [authoring guide](docs/authoring-guide.md) for how to add subjects, chapters,
lessons, quizzes, formulas, callouts, code exercises and simulations.

## Project layout

```
src/content/subjects/{subject}.yaml                    # a subject
src/content/chapters/{subject}/{chapter}.yaml          # a chapter
src/content/lessons/{subject}/{chapter}/{lesson}.mdx   # a lesson (text + quiz)
src/pages/                                             # routes
src/components/                                        # UI components (quiz, code, sims, …)
src/lib/                                               # logic (content, progress, theme, runner, physics)
tests/unit, tests/e2e                                  # tests
docs/superpowers/                                      # design doc and build plan
```

## Hosting

`npm run build` produces a plain static site in `dist/` that works on any static host.

### GitHub Pages

The workflow in `.github/workflows/deploy.yml` checks, tests, builds and publishes the site
every time `main` changes.

1. Merge into `main`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions** (once).
3. The first deploy starts by itself. The address appears in the workflow run and under
   Settings → Pages: `https://<owner>.github.io/<repo>/`.

Hosting under a sub-path needs `SITE_BASE` (and `SITE_URL`) at build time; the workflow sets
them from the repository name. To build for a sub-path yourself:

```bash
SITE_URL=https://<owner>.github.io SITE_BASE=/<repo> npm run build
```

Without them the site is built for the root (`/`), which is right for local use and for a
host that serves the site at its own address.
