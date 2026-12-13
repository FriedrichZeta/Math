# Learning Lab

An interactive learning website for high school students: **Programming**, **Mathematics**
and **Physics**, from basic to intermediate level. Built with Astro, TypeScript, Tailwind
CSS and React islands. Lessons are MDX files, so new content needs no code changes.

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
lessons, quizzes, formulas, callouts and code exercises.

## Project layout

```
src/content/subjects/{subject}.yaml                    # a subject
src/content/chapters/{subject}/{chapter}.yaml          # a chapter
src/content/lessons/{subject}/{chapter}/{lesson}.mdx   # a lesson (text + quiz)
src/pages/                                             # routes
src/components/                                        # UI components
src/lib/                                               # logic (content, progress, theme)
tests/unit, tests/e2e                                  # tests
docs/superpowers/                                      # design doc and build plan
```

## Hosting

`npm run build` produces a plain static site in `dist/` that works on any static host.
If the site lives under a sub-path (for example GitHub Pages at `/Math/`), set `base`
in `astro.config.mjs`.
