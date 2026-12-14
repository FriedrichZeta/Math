# Mathematics curriculum: arithmetic to calculus (design)

## Intent

Grow the Mathematics subject from one lesson into a complete path that a 15–18-year-old
can follow from basic arithmetic up to introductory calculus, on the existing site
(Astro + MDX lessons, quizzes, runnable code, interactive simulations).

## Decisions (from the user)

- Start from **arithmetic** (negative numbers, fractions, decimals, percentages…), not algebra.
- **English first.** New lessons have no Indonesian file yet; `/id/` shows them in English
  with the existing "not translated yet" notice. Translation is a later, separate job.
- Work is split between three roles:
  - **Leader:** researches the material and lectures, writes the roadmap and each
    chapter's lesson briefs, and gives the designer and coder their instructions.
  - **Designer:** designs the UI of new interactive parts and any page changes.
  - **Coder:** builds lessons, quizzes, interactive parts and tests.
  The leader cannot message the others directly; the coordinating session relays its
  instructions, integrates the work, runs all tests and pushes.

## Approaches considered

1. **One chapter per batch, check-in after each** (chosen, coordinator's default; the user
   did not pick a batch size). The user sees real lessons early and can steer tone,
   depth and design before 40+ lessons are written the same way.
2. Whole curriculum in one go. Faster on paper, but any mistake in tone or depth is
   repeated in every lesson before anyone sees it.
3. Outline everything, write lessons later. Gives a roadmap but nothing a student can use.

## Scope

- **Roadmap:** about 11 chapters, from arithmetic to integrals, about 40–50 lessons.
  The leader proposes the exact list. The existing "Algebra → Linear Equations" lesson
  keeps its id (`mathematics/algebra/linear-equations`) so saved progress survives;
  chapter `order` values may change.
- **Batch 1:** the first chapter (arithmetic) and one reusable interactive part needed
  early in the path. The designer designs it and the coder builds it.
- **Batch 1 also fixes:** on `/id/` pages of untranslated lessons, the quiz section must be
  marked `lang="en"` (it is English text).

## Constraints

- Lesson text is **original**. Free textbooks (e.g. OpenStax) and syllabi are references
  for scope and order, never copied.
- Follow `docs/authoring-guide.md`: frontmatter fields, 3–5 quiz questions, worked
  examples, "Common mistakes" and "Summary" sections, short sentences for 15–18-year-olds.
- New interactive parts follow the existing simulation pattern (`src/components/sims/`,
  `registry.ts`, `Simulation.astro`), work at 375 px, by keyboard and in dark mode, and
  translate their interface strings through `src/i18n/` (en and id), like the
  uniform-motion simulation.
- Tests: Vitest for logic, Playwright for pages and interactive parts. The full suite
  stays green.

## Left to the builders

- Exact chapter and lesson list, lesson order, and which lessons get runnable code.
- Which interactive part comes first and its exact look (designer), within the site's
  existing visual style.
