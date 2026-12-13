# Authoring guide

How to add subjects, chapters and lessons. **No code changes are needed**: you only add or
edit files in `src/content/`. When you run `npm run dev`, new content shows up right away.

The quickest way to start is to **copy an existing lesson** and change it:

| Subject | Template lesson |
|---|---|
| Programming | `src/content/lessons/programming/basics/variables-and-data-types.mdx` |
| Mathematics | `src/content/lessons/mathematics/algebra/linear-equations.mdx` |
| Physics | `src/content/lessons/physics/kinematics/uniform-linear-motion.mdx` |

## Where files go

```
src/content/
├─ subjects/{subject}.yaml                    # one file per subject
├─ chapters/{subject}/{chapter}.yaml          # one file per chapter
└─ lessons/{subject}/{chapter}/{lesson}.mdx   # one file per lesson
```

File and folder names become the web address, so use lowercase words joined by hyphens:
`lessons/mathematics/algebra/quadratic-equations.mdx` →
`/mathematics/algebra/quadratic-equations/`.

## Add a subject

Create `src/content/subjects/chemistry.yaml`:

```yaml
title: Chemistry
description: One or two sentences shown on the home page card.
icon: atom        # one of: code, sigma, atom
order: 4          # position on the home page
```

## Add a chapter

Create `src/content/chapters/{subject}/{chapter}.yaml`, for example
`src/content/chapters/mathematics/geometry.yaml`:

```yaml
title: Geometry
description: Angles, triangles and areas.
order: 2          # position within the subject
```

## Add a lesson

Create `src/content/lessons/{subject}/{chapter}/{lesson}.mdx`. The part between the two
`---` lines is the lesson's settings ("frontmatter"); everything below it is the lesson text.

```mdx
---
title: Quadratic Equations
description: Solve equations like x² + 5x + 6 = 0.   # shown under the title and in lists
order: 2               # position within the chapter
duration: 25           # estimated minutes
level: basic           # basic or intermediate
objectives:            # "What you'll learn" (plain text, no formulas)
  - Recognise a quadratic equation
  - Solve by factorising
quiz:                  # optional, see below
  questions:
    - question: What are the solutions of $x^2 = 9$?
      options: ['3', '-3', '3 and -3', '9']
      answer: 3 and -3
      explanation: Both $3^2$ and $(-3)^2$ equal 9.
---

Your lesson text starts here.

## First section
```

### Quiz rules

- Each question needs 2–6 `options` and one `answer`.
- `answer` must be written **exactly** like one of the options. If it isn't, the build
  stops and tells you which question is wrong.
- `explanation` (optional, recommended) is shown after the student answers.
- A lesson is **completed** when the student scores at least 70%. Change this per lesson with
  `passScore: 0.8` under `quiz:`.
- Questions, options and explanations can use `**bold**`, `` `code` `` and `$math$`.
- Put text in quotes when it contains a colon followed by a space (`: `), starts with a
  special character (`[`, `{`, `*`, `"`, `'`), or should keep its quotes, like `'"53"'`.

## Writing the lesson text

Lessons use Markdown:

```md
## Section heading            (use ## for sections, ### for sub-sections)

A paragraph with **bold**, *italic*, `code` and a [link](https://example.com).

- A bullet point
1. A numbered step

| Column | Column |
|---|---|
| Cell   | Cell   |
```

Don't use a single `#` heading: the lesson title is already the page's main heading.

### Math formulas

Write LaTeX between dollar signs:

- Inline: `$ax + b = c$` → a formula inside the sentence.
- On its own line:

  ```md
  $$
  x = \frac{c - b}{a}
  $$
  ```

- Step-by-step working, aligned on the `=` sign:

  ```md
  $$
  \begin{aligned}
  3x + 5 &= 20 \\
  3x &= 15 && \text{subtract 5} \\
  x &= 5 && \text{divide by 3}
  \end{aligned}
  $$
  ```

Long formulas scroll sideways on small phones, but try to keep them short.

### Callouts

Highlighted boxes for tips, notes and warnings:

```mdx
<Callout type="tip">Check your answer by substituting it back.</Callout>

<Callout type="warning" title="Common mistake">
Never divide both sides by zero.
</Callout>
```

`type` is `tip`, `note` or `warning`. `title` is optional. Leave a blank line before and
after a callout.

### Code

A normal code block shows highlighted code:

````md
```python
print("Hello")
```
````

Add `run` to let students edit and run the code in the browser (JavaScript and Python):

````md
```js run
console.log(2 + 3);
```
````

Add `exercise` and the output the student's code must print to make an auto-checked
exercise. Use `hint` for an optional hint:

````md
```python exercise expected="Hello, Ada!" hint="Change the name variable."
name = "World"
print(f"Hello, {name}!")
```
````

For output with several lines, write `\n` between them: `expected="1\n2\n3"`.
Trailing spaces and a final newline are ignored when checking. Runs stop after 5 seconds,
so an accidental infinite loop is safe. Python loads the first time a student presses Run
on a Python block (a one-time download of about 13 MB). Only Python's standard library is
available, and `input()` is not supported.

### Simulations

Put an interactive simulation on its own line, with a blank line before and after:

```md
<Simulation name="uniform-motion" />
```

Available simulations:

| Name             | What it shows                                                                  |
| ---------------- | ------------------------------------------------------------------------------ |
| `uniform-motion` | A car at constant velocity, with sliders, the position formula and x–t / v–t graphs |

A misspelled name stops the build with a message listing the available names. Adding a
new simulation needs code: build it in `src/components/sims/`, add its name to
`src/components/sims/registry.ts` and render it in `src/components/content/Simulation.astro`.

### Things to avoid in MDX

MDX treats `<` and `{` as code. In normal text:

- write "less than" or use math (`$a < b$`) instead of a bare `<`;
- put curly braces inside `` `code` `` or math.

## Style tips

- Write for a 15–18-year-old: short sentences, everyday words, one idea per paragraph.
- Start with the idea, then a worked example, then the formula or rule.
- End with **Common mistakes** and a **Summary**.
- Aim for 3–5 quiz questions that test understanding, not memorisation.

## Check your work

```bash
npm run dev     # preview at http://localhost:4321 while you write
npm run build   # catches content mistakes; the message names the file and the problem
```
