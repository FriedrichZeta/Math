# Batch 2: Ratio and Proportion

Chapter 2 of the roadmap (`docs/curriculum/mathematics-roadmap.md`). This batch delivers:

- **3 lessons**;
- the **function grapher**, built as one general component with its first preset,
  `proportion-grapher`;
- **links between lessons** that work on `/id/` pages and under a site base path. Lessons
  need these for their "Before you start" lines.

Follow the batch-1 pattern:

- lessons: `src/content/lessons/mathematics/arithmetic/*.mdx`;
- the UI spec: `docs/curriculum/batch-1-number-line-ui-spec.md`;
- the component, its logic and its strings: `src/components/sims/NumberLineSim.tsx`,
  `src/lib/math/number-line.ts`, and the `numberLine` section of `src/i18n/en.ts` and
  `src/i18n/id.ts`;
- the tests: `tests/e2e/number-line.spec.ts`, `arithmetic.spec.ts`,
  `language-marking.spec.ts`.

User decisions in force:

- English only.
- € is the currency.
- No statistics, probability or geometry.
- Prerequisites are named in the lesson text, with links; there is no schema field for them.

## Decisions taken in this batch

1. **The grapher is built now. I agree with the coordinator.**
   - Proportion is the first place a student needs a graph: direct proportion is a line
     through the origin, and inverse proportion is a curve.
   - Chapter 5 needs the grapher anyway.
   - Chapter 2 is small, so the batch has room for a larger component.
   - $y = k/x$ is a good first test of the general design. It has a gap at $x = 0$ and
     a curve that leaves the top of the plot, the same problems that $\tan x$, rational
     functions and limits bring later.
   - The risk is designing for one preset. Part B guards against it: the structure and the
     extension points are specified now, and the preset is data plus a few pure functions.
     Later presets add a file, strings and a name, not a rewrite.
2. **Preset name:** `proportion-grapher`, shown once in `direct-and-inverse-proportion`. One
   preset with a Direct/Inverse switch is better than two presets: comparing the two
   relationships side by side is the point of the lesson.
3. **Chapter 2 gets a third lesson.** The roadmap's "Ratios and Rates" becomes two lessons,
   `ratios` and `rates-and-units`. Unit conversion was a real gap before chapter 3:
   - compound units (speed, density), area units, and km/h ↔ m/s are needed by scientific
     notation (chapter 3), by gradient as a rate (chapter 5) and by the physics lessons;
   - none of them is taught in arithmetic;
   - one 25-minute lesson could not hold them alongside ratios.

   The roadmap is updated: chapter 2 now has 3 lessons, and the path has 50 lessons.
4. **Links between lessons get a small component.** "Before you start" links are written as
   `/mathematics/...`. A raw link like that would send `/id/` readers to the English
   site, and it would break when the site is built with `SITE_BASE` (e.g. GitHub Pages
   `/Math/`). An `a` component in MDX fixes both (Part C, step 2).

---

## Part A: Content brief

### Rules for all three lessons

- **Paths and ids.** Lessons go in `src/content/lessons/mathematics/ratio-and-proportion/`,
  with ids `mathematics/ratio-and-proportion/{ratios, rates-and-units,
  direct-and-inverse-proportion}`. There are no Indonesian files.
- **Style.** Use the batch-1 style rules unchanged:
  - original text in short sentences;
  - negative numbers in math;
  - units and € outside math (`$45$`, then "so €45");
  - no thousands separators;
  - `\%` inside math;
  - no bare `<` in text;
  - `## Common mistakes`, then `## Summary` (4–6 bullets) at the end.
- **Before you start.** Right after each lesson's intro paragraph, add a callout:

  ```mdx
  <Callout type="note" title="Before you start">
  You should be able to simplify fractions ([Fractions](/mathematics/arithmetic/fractions/)) and …
  </Callout>
  ```

  Write links as plain Markdown with root-relative paths; the `a` component from Part C,
  step 2 localises them. The exact links for each lesson are given below.
- **Quizzes.** The YAML below is final. It was parsed and checked: every `answer` is one of
  its options. Ratios like `'3:4'` **must stay quoted**, because YAML 1.1 reads an unquoted
  `3:4` as the number 184.
- **Code blocks.** Every expected output below was run in Node or Python 3. The JS runner on
  the site prints arrays as `[15, 3.75, 1.6666666666666667]`.
- **Simulation.** Insert `<Simulation name="proportion-grapher" />` only after step 6 of
  Part C. Until then leave `{/* SIM: proportion-grapher */}`.

---

### Lesson 1: `ratios`

```yaml
title: Ratios
description: Simplify ratios, share amounts in a given ratio and read map scales.
order: 1
duration: 25
level: basic
objectives:
  - Write and simplify ratios
  - Turn a ratio into fractions of the whole
  - Share an amount in a given ratio
  - Use the scale of a map or a model
quiz:
  questions:
    - question: Simplify the ratio 18 to 24.
      options: ['3:4', '6:8', '9:12', '4:3']
      answer: '3:4'
      explanation: The HCF of 18 and 24 is 6, and $18 \div 6 = 3$, $24 \div 6 = 4$. The ratios 6:8 and 9:12 are equal but not fully simplified.
    - question: Share €84 in the ratio 3:4.
      options: ['€36 and €48', '€28 and €56', '€42 and €42', '€12 and €72']
      answer: '€36 and €48'
      explanation: There are $3 + 4 = 7$ parts, so one part is $84 \div 7 = 12$ euros. The shares are $3 \times 12 = 36$ and $4 \times 12 = 48$ euros.
    - question: Red and blue beads are in the ratio 2:5. What fraction of the beads are red?
      options: ['$\frac{2}{5}$', '$\frac{2}{7}$', '$\frac{5}{7}$', '$\frac{3}{7}$']
      answer: '$\frac{2}{7}$'
      explanation: There are $2 + 5 = 7$ parts in total and 2 of them are red, so $\frac{2}{7}$ of the beads are red.
    - question: A map has the scale 1:50000. Two towns are 6 cm apart on the map. How far apart are they in real life?
      options: ['300 m', '3 km', '30 km', '50 km']
      answer: '3 km'
      explanation: $6 \times 50000 = 300000$ cm, which is 3000 m or 3 km.
    - question: Yellow and blue paint are mixed in the ratio 3:2. How much blue is needed for 9 litres of yellow?
      options: ['6 litres', '4.5 litres', '13.5 litres', '3 litres']
      answer: '6 litres'
      explanation: 3 parts are 9 litres, so one part is 3 litres and the 2 parts of blue are 6 litres.
```

**Intro.** Ratios are everywhere: a recipe (2 cups of flour to 1 cup of milk), a screen
(16:9), a map scale, a mix of concrete. A ratio compares two or more amounts of the same
kind.

**Before you start.** Link [Fractions](/mathematics/arithmetic/fractions/) (simplifying)
and [Factors, Multiples and Primes](/mathematics/arithmetic/factors-and-multiples/) (HCF).

**`## What a ratio is`**
- A class has 12 boys and 18 girls, so boys : girls = 12 : 18.
- Order matters: girls : boys is 18 : 12.
- Write ratios as `12:18` in text or `$12 : 18$` in math.

**`## Simplifying ratios`**
- Divide every part by the HCF:
  - $12 : 18 = 2 : 3$ (HCF 6)
  - $15 : 25 : 40 = 3 : 5 : 8$ (HCF 5)
- Same units first: 50 cm : 2 m becomes $50 : 200 = 1 : 4$.
- Decimals: multiply to get whole numbers, so $1.5 : 2 = 3 : 4$ (×2).
- `<Callout type="warning">`: a ratio has no units once both parts are in the same unit.
  Convert first, then simplify.

**`## Ratios and fractions`**
- boys : girls = 2 : 3 means there are $2 + 3 = 5$ parts. The boys are $\frac{2}{5}$ of the
  class and the girls $\frac{3}{5}$.
- Check: $\frac{12}{30} = \frac{2}{5}$.
- `<Callout type="tip">`: 2 : 3 does **not** mean "$\frac{2}{3}$ are boys". Add the parts to
  get the denominator.

**`## Sharing in a ratio`** (method: add the parts, find one part, multiply)
1. Share €120 in the ratio 3 : 5. There are 8 parts, so one part is €15. The shares are €45
   and €75 (check: $45 + 75 = 120$).
2. Share 360 g in the ratio 2 : 3 : 7. There are 12 parts, so one part is 30 g. The shares
   are 60 g, 90 g and 210 g.
3. **One share known.** Cement : sand = 1 : 3. With 12 kg of sand, one part is 4 kg, so you
   need 4 kg of cement and the mix weighs 16 kg in total.
4. **Difference known.** Ana and Budi share money in the ratio 4 : 7, and Budi gets €21 more
   than Ana.
   - The difference is $7 - 4 = 3$ parts, which is €21, so one part is €7.
   - Ana gets €28 and Budi €49. Check: $49 - 28 = 21$.
- Exercise. The starter divides by one number of the ratio, so it prints `120` and `200`.
  The fix `total // (a + b)` prints the expected output. `//` keeps whole numbers; mention
  in one sentence that it works here because 120 divides exactly into 8 parts.

  ````md
  ```python exercise expected="45\n75" hint="First find the value of one part. How many parts are there in total?"
  # Share 120 in the ratio 3:5 and print both shares.
  total = 120
  a, b = 3, 5
  part = total // a
  print(a * part)
  print(b * part)
  ```
  ````

**`## Scales`**
- A map scale of 1 : 25000 means 1 cm on the map is 25000 cm in real life.
  - 4 cm on the map is $4 \times 25000 = 100000$ cm = 1000 m = 1 km.
  - A real distance of 3.5 km is $350000 \div 25000 = 14$ cm on the map.
- A model car at 1 : 18 of a 4.5 m car is $450 \div 18 = 25$ cm long.
- `<Callout type="tip">`: 1 m = 100 cm and 1 km = 100000 cm. Convert at the end, not in
  the middle.

**`## Common mistakes`**
- Writing the parts in the wrong order (girls : boys when the question asks boys : girls).
- Simplifying before the units match: 50 cm : 2 m is not 25 : 1.
- Dividing by one number of the ratio instead of the total number of parts.
- Reading 2 : 3 as "$\frac{2}{3}$ of the whole" instead of $\frac{2}{5}$.
- Forgetting that 1 km is 100000 cm when using a map scale.

**`## Summary`**

---

### Lesson 2: `rates-and-units`

```yaml
title: Rates and Unit Conversions
description: Compare unit rates, work with speed and density, and convert between units.
order: 2
duration: 25
level: basic
objectives:
  - Find and compare unit rates
  - Use speed, distance and time
  - Use compound units such as density
  - Convert units, including area units and kilometres per hour to metres per second
quiz:
  questions:
    - question: A car travels 210 km in 3 hours. What is its average speed?
      options: ['60 km/h', '70 km/h', '630 km/h', '207 km/h']
      answer: '70 km/h'
      explanation: Speed is distance divided by time, $210 \div 3 = 70$ km/h.
    - question: A train travels at 120 km/h for 20 minutes. How far does it go?
      options: ['40 km', '24 km', '2400 km', '6 km']
      answer: '40 km'
      explanation: 20 minutes is $\frac{1}{3}$ of an hour, not 0.2 hours, so the distance is $120 \times \frac{1}{3} = 40$ km.
    - question: How many square centimetres are in 2 m²?
      options: ['200 cm²', '2000 cm²', '20000 cm²', '200000 cm²']
      answer: '20000 cm²'
      explanation: 1 m² is $100 \times 100 = 10000$ cm², so 2 m² is 20000 cm².
    - question: What is 54 km/h in m/s?
      options: ['15 m/s', '194.4 m/s', '5.4 m/s', '150 m/s']
      answer: '15 m/s'
      explanation: To go from km/h to m/s, divide by 3.6, and $54 \div 3.6 = 15$.
    - question: Which is the better buy, 400 g of tea for €3.20 or 250 g for €2.10?
      options: ['The 400 g pack', 'The 250 g pack', 'They cost the same per gram']
      answer: 'The 400 g pack'
      explanation: Per 100 g, the large pack costs $3.20 \div 4 = 0.80$ euros and the small one $2.10 \div 2.5 = 0.84$ euros.
```

**Intro.** A ratio compares amounts of the same kind. A **rate** compares two different
kinds: euros per kilogram, kilometres per hour, grams per cubic centimetre.

**Before you start.** Link [Ratios](/mathematics/ratio-and-proportion/ratios/) and
[Decimals and Rounding](/mathematics/arithmetic/decimals/).

**`## Unit rates`**
- €2.40 for 3 kg is €0.80 per kg ($2.40 \div 3$).
- **Best buy:** 500 ml for €1.85 or 750 ml for €2.70? Per 100 ml that is
  $1.85 \div 5 = 0.37$ euros against $2.70 \div 7.5 = 0.36$ euros, so the larger bottle is
  the better buy.
- `<Callout type="tip">`: compare both items per the **same** amount (per 100 ml, per kg).

**`## Speed, distance and time`**
- $\text{speed} = \frac{\text{distance}}{\text{time}}$. Rearranging gives
  distance = speed × time and time = distance ÷ speed.
- A cyclist rides 36 km in 1.5 h, so the speed is $36 \div 1.5 = 24$ km/h.
- 150 km at 60 km/h takes $150 \div 60 = 2.5$ h, which is 2 h 30 min.
- 80 km/h for 45 min: 45 min = 0.75 h, so the distance is $80 \times 0.75 = 60$ km.
- `<Callout type="warning">`: 45 minutes is 0.75 hours, not 0.45. Divide minutes by 60.

**`## Compound units`**
- Density = mass ÷ volume. A block of 540 g with a volume of 200 cm³ has a density of
  $540 \div 200 = 2.7$ g/cm³ (that is aluminium).
- A car uses 6 L per 100 km, so a 350 km trip uses $3.5 \times 6 = 21$ L.

**`## Converting units`**
- Method: multiply by a fraction equal to 1, for example
  $\frac{1000 \text{ m}}{1 \text{ km}}$. So 2.5 km = 2500 m.
- **Area.** 1 m² = 100 cm × 100 cm = 10000 cm², so 3.2 m² = 32000 cm².
- **Volume.** 1 m³ = 1000000 cm³, and 1 L = 1000 cm³.
- **km/h to m/s.**
  $72 \text{ km/h} = \frac{72000 \text{ m}}{3600 \text{ s}} = 20$ m/s. The shortcut is to
  divide by 3.6; multiply by 3.6 to go back (15 m/s = 54 km/h).
- Link to the physics lesson that uses this:
  [Uniform Linear Motion](/physics/kinematics/uniform-linear-motion/).
- Runnable code:

  ````md
  ```js run
  const kmh = 72;
  console.log(kmh * 1000 / 3600);
  console.log(15 * 3.6);
  ```
  ````

  Output: `20`, `54`.
- Exercise. The starter prints `324`. The fixes `kmh / 3.6` and `kmh * 1000 / 3600` both
  print `25`.

  ````md
  ```js exercise expected="25" hint="A speed in m/s is a smaller number than the same speed in km/h. Divide by 3.6."
  // Convert 90 km/h to m/s.
  const kmh = 90;
  const ms = kmh * 3.6;
  console.log(ms);
  ```
  ````

**`## Common mistakes`**
- Treating minutes as decimal hours: 20 min is not 0.2 h.
- Converting area with the length factor: 1 m² is 10000 cm², not 100 cm².
- Comparing prices for different amounts without bringing them to one unit.
- Dividing the wrong way: hours per kilometre instead of kilometres per hour.
- Multiplying by 3.6 to get m/s. The m/s number must be smaller.

**`## Summary`**

---

### Lesson 3: `direct-and-inverse-proportion`

```yaml
title: Direct and Inverse Proportion
description: Recognise direct and inverse proportion in tables, formulas and graphs, and use them to solve problems.
order: 3
duration: 30
level: basic
objectives:
  - Recognise direct proportion from a table, a formula or a graph
  - Find the constant of proportionality and use it
  - Recognise inverse proportion and solve problems with it
  - Decide whether a relationship is direct, inverse or neither
quiz:
  questions:
    - question: $y$ is directly proportional to $x$, and $y = 12$ when $x = 3$. What is $y$ when $x = 5$?
      options: ['15', '20', '14', '36']
      answer: '20'
      explanation: $k = 12 \div 3 = 4$, so $y = 4x$ and $y = 4 \times 5 = 20$.
    - question: 6 workers take 10 days to build a wall. How long would 4 workers take, working at the same rate?
      options: ['6.7 days', '12 days', '15 days', '40 days']
      answer: '15 days'
      explanation: The job takes $6 \times 10 = 60$ worker-days, so 4 workers need $60 \div 4 = 15$ days. Fewer workers means more days.
    - question: Which table shows direct proportion?
      options: ['$x = 1, 2, 3$ and $y = 4, 6, 8$', '$x = 1, 2, 3$ and $y = 12, 6, 4$', '$x = 1, 2, 3$ and $y = 4, 8, 12$', '$x = 1, 2, 3$ and $y = 4, 5, 6$']
      answer: '$x = 1, 2, 3$ and $y = 4, 8, 12$'
      explanation: Only there is $y \div x$ the same every time (4). The table with $y = 12, 6, 4$ is inverse proportion, because $x \times y = 12$ each time.
    - question: What does the graph of $y = 5x$ look like?
      options: ['A straight line that misses the origin', 'A straight line through the origin', 'A curve that gets closer and closer to the axes', 'A horizontal line']
      answer: 'A straight line through the origin'
      explanation: Direct proportion always gives a straight line through $(0, 0)$, because $y = 0$ when $x = 0$.
    - question: $y$ is inversely proportional to $x$, and $y = 6$ when $x = 4$. What is $y$ when $x = 8$?
      options: ['12', '24', '2', '3']
      answer: '3'
      explanation: $k = x \times y = 24$, so $y = 24 \div 8 = 3$. Doubling $x$ halves $y$.
```

**Intro.** Buy twice as much petrol and you pay twice as much. Send twice as many painters
and the job takes half as long. These are the two basic kinds of proportion.

**Before you start.** Link [Rates and Unit Conversions](/mathematics/ratio-and-proportion/rates-and-units/)
and [Percentages](/mathematics/arithmetic/percentages/) (multipliers).

**`## Direct proportion`**
- Definition: when $x$ doubles, $y$ doubles. Equivalently, $y \div x$ is the same for every
  pair. Write $y \propto x$ and $y = kx$.
- Petrol at €1.80 per litre:

  | Litres | 1 | 2 | 5 | 10 |
  |---|---|---|---|---|
  | Cost (€) | 1.80 | 3.60 | 9.00 | 18.00 |

  Here $k = 1.8$.
- **Finding k.** $y = 15$ when $x = 6$, so $k = 2.5$. Then $x = 10$ gives $y = 25$, and
  $y = 40$ gives $x = 16$. Show these in `aligned` working.
- **Unitary method.** 5 notebooks cost €8.50, so one costs €1.70 and 12 cost
  $12 \times 1.70 = 20.40$, so €20.40.

**`## Inverse proportion`**
- Definition: when $x$ doubles, $y$ halves. Equivalently, $x \times y$ is the same for
  every pair. Write $y = \frac{k}{x}$.
- Painters: 4 painters take 6 days, so $k = 24$ painter-days. 8 painters take 3 days, and 3
  painters take 8 days.
- A fixed journey of 120 km: at 40 km/h it takes 3 h, at 60 km/h 2 h, at 80 km/h 1.5 h.
- **Finding k.** $y = 8$ when $x = 3$, so $k = 24$. Then $x = 6$ gives $y = 4$, and
  $x = 12$ gives $y = 2$.

**`## The two graphs`**
- Direct proportion gives a straight line through the origin, with gradient $k$.
- Inverse proportion gives a curve that falls steeply and then levels off. It never
  touches either axis, and $x = 0$ is not allowed.
- **Simulation:** `<Simulation name="proportion-grapher" />`. Lead-in, as a numbered list:
  1. "With **Direct** selected, change $k$. The line always passes through $(0, 0)$, and
     $y \div x$ equals $k$ wherever you put the point."
  2. "Switch to **Inverse** and move the point. Now $x \times y$ stays equal to $k$."
  3. "Compare the table columns for $x = 2$ and $x = 4$ in both modes."

**`## Direct, inverse or neither?`**
- Test a table: if $y \div x$ is constant, it is direct. If $x \times y$ is constant, it is
  inverse. If neither is constant, it is neither.
- Three tables, all with $x = 2, 4, 6$:
  - A: $y = 5, 10, 15$, so $y \div x = 2.5$ every time: **direct**.
  - B: $y = 30, 15, 10$, so $x \times y = 60$ every time: **inverse**.
  - C: $y = 7, 11, 15$. Here $y \div x$ is 3.5, 2.75, 2.5 and $x \times y$ is 14, 44, 90:
    **neither**. It is $y = 2x + 3$.
- Counter-example in words: a taxi costs €3 plus €2 per km. 1 km costs €5 and 2 km cost €7.
  Doubling the distance does not double the cost, and the graph misses the origin.
- Runnable code:

  ````md
  ```js run
  const xs = [2, 4, 6];
  const ys = [30, 15, 10];
  console.log(xs.map((x, i) => ys[i] / x));
  console.log(xs.map((x, i) => x * ys[i]));
  ```
  ````

  Site output: `[15, 3.75, 1.6666666666666667]`, then `[60, 60, 60]`. Lead-in: "Change
  `ys` to table A or C and run it again."

**`## Common mistakes`**
- Calling every increasing relationship "direct": the taxi fare grows but is not
  proportional.
- Using the direct method on an inverse problem: more workers means **fewer** days.
- Drawing the inverse graph so it touches an axis.
- Mixing up the two constants: $k = y \div x$ for direct, $k = x \times y$ for inverse.
- Checking only one pair of values. Test at least two.

**`## Summary`**

---

## Part B: Designer brief, the function grapher

### Purpose

A grapher used from this batch to the end of the path. One React component
(`FunctionGrapherSim`) draws any **preset**. A preset is a description of a family of
functions: its controls, curves, axes, readout and table. Batch 2 ships one preset,
`proportion-grapher`. Later presets must plug in without changing the layout or the
component. You only need to *design* the extension points now; nothing beyond the
proportion preset is built.

### General structure (every preset)

Design this once. It must hold every preset in the roadmap. Top to bottom, in the same
card as the number line:

1. **Header.** Title and one-line instruction.
2. **Controls.** 1–4 controls in a grid. Two kinds:
   - a **slider** (`SimSlider`);
   - a **choice** (a radio group, like the number line's operation segments, e.g.
     Direct/Inverse).

   Controls may depend on a choice: a slider can be swapped, with different ranges, when
   the choice changes.
3. **Actions.** Reset, plus room for one more button if a later preset needs one.
4. **Plot.** An SVG drawn at real pixel width (as in batch-1 spec §1.1), with:
   - axes, gridlines and tick labels;
   - one or more curves;
   - a **trace point** on the primary curve.

   Define:
   - the plot height at 375 px and at ≥ 640 px, with no layout shift when the width is
     measured. A fixed height per breakpoint, set in CSS, is one way;
   - margins for tick labels;
   - where the axis labels `x` and `y` go;
   - how axes look when the origin is at a corner (this preset) and when it is in the
     middle (lines in chapter 5 use −10 to 10 on both axes).
5. **Trace control.** A slider for the trace point's $x$ (keyboard and screen readers).
   Also allow pressing or dragging on the plot to move the trace, snapped to the slider's
   step. Dragging must not block vertical page scrolling on phones (`touch-pan-y`, as in
   `LineChart`).
6. **Readout panel** (`aria-live="polite"`). Up to three lines, each with a test hook:
   - `data-readout`: the formula with the current values;
   - `data-trace`: the trace point;
   - `data-invariant`: one preset-specific line.

   It may be followed by a one-sentence caption, `data-caption`.
7. **Table of values** (optional per preset). Two rows, $x$ and $y$, with up to 6 columns
   and a caption. The column whose $x$ equals the trace $x$ is highlighted. It must fit at
   375 px with no page overflow. Say whether it sits under the readout or beside the plot
   on wide screens.

### Extension points (design the look now; built later)

Give each a visual rule (stroke, dash, colour in light and dark, label placement) so later
batches only build it:

- **A second curve** (simultaneous equations; $f$ and $f^{-1}$; $f$ and $f'$). It must be
  told apart from the first without colour alone (dash pattern or marker shape). It needs a
  small legend or direct labels.
- **Reference lines.** $y = x$, vertical or horizontal asymptotes: dashed, quieter than
  curves.
- **Marked points.** Intercepts, vertex, intersection: a small marker plus a label that
  avoids the trace point.
- **Gaps and asymptotes.** The curve is cut where the function is undefined or jumps (the
  logic is specified in Part C). Nothing is drawn across a gap.
- **Equal scales.** Presets about perpendicular lines and circles need the same unit length
  on both axes. Say how the plot behaves then; for example, the y-range is derived from
  the width.
- **Tick labels as text.** Trig presets label ticks `π/2`, `π`. Ticks are value + label
  pairs from the preset.
- **A shaded region** under a curve, for area-under-curve later. One fill rule is enough.

### The `proportion-grapher` preset (built in this batch)

**What the student should learn.**
- Direct proportion is a straight line through the origin, and $y \div x = k$ at every
  point.
- Inverse proportion is a falling curve that never meets the axes, and $x \times y = k$ at
  every point.
- In the table, doubling $x$ doubles $y$ (direct) or halves it (inverse).

**Controls.**

| Control | Type | Range | Default | Notes |
|---|---|---|---|---|
| Relationship | choice | Direct ($y = kx$), Inverse ($y = k/x$) | Direct | Visible segment text e.g. `Direct y = kx`; accessible names `Direct` / `Inverse` |
| Constant k (direct) | slider | 0.5 to 2.5, step 0.5 | 2 | Shown only when Direct is selected |
| Constant k (inverse) | slider | 1 to 25, step 1 | 12 | Shown only when Inverse is selected |
| Point x | trace slider | 1 to 10, step 1 | 4 | Shared by both relationships |
| Reset | button | – | – | Restores Direct, k = 2 (direct), k = 12 (inverse), x = 4 |

Each relationship remembers its own $k$: switching Direct → Inverse → Direct keeps
the direct $k$. The ranges are chosen so the trace point is **always inside the plot**
(the largest $y$ is $2.5 \times 10 = 25$ and $25 \div 1 = 25$), so you don't need an
"off the graph" state.

**Axes.** $x$ from 0 to 10, ticks 0, 2, 4, 6, 8, 10. $y$ from 0 to 25, ticks 0, 5, 10,
15, 20, 25. The origin is at the bottom-left. Gridlines are allowed but must be quieter
than the axes.

**Curves.**
- Direct: $y = kx$ for $0 \le x \le 10$.
- Inverse: $y = k/x$ for $0 \lt x \le 10$. The curve leaves through the top edge, clipped
  to the plot, and never touches the $y$-axis.

**Readout.** These are the maths contents; you set the final wording. Indonesian uses a
decimal comma and separates coordinates with `; `.

| State | `data-readout` | `data-trace` | `data-invariant` |
|---|---|---|---|
| Direct, k = 2, x = 4 (default) | `y = 2x` | `(4, 8)` | `y ÷ x = 8 ÷ 4 = 2` |
| Direct, k = 1, x = 4 | `y = x` | `(4, 4)` | `y ÷ x = 4 ÷ 4 = 1` |
| Direct, k = 2.5, x = 3 | `y = 2.5x` | `(3, 7.5)` | `y ÷ x = 7.5 ÷ 3 = 2.5` |
| Inverse, k = 12, x = 4 | `y = 12/x` | `(4, 3)` | `x × y = 4 × 3 = 12` |
| Inverse, k = 12, x = 7 | `y = 12/x` | `(7, 12/7 ≈ 1.71)` | `x × y = 7 × 12/7 = 12` |
| Inverse, k = 12, x = 9 | `y = 12/x` | `(9, 4/3 ≈ 1.33)` | `x × y = 9 × 4/3 = 12` |
| Inverse, k = 12, x = 5 (id) | `y = 12/x` | `(5; 2,4)` | `x × y = 5 × 2,4 = 12` |

The rule for $y$: show the exact decimal if it has at most 2 decimal places. Otherwise show
the simplest fraction, `≈` and 2 decimal places.

Caption (proposed): Direct: "Direct proportion: y ÷ x is the same at every point."
Inverse: "Inverse proportion: x × y is the same at every point."

**Table.** $x$ = 1, 2, 3, 4, 5, 6.

| Case | y row |
|---|---|
| Direct, k = 2 | 2, 4, 6, 8, 10, 12 |
| Inverse, k = 12 | 12, 6, 4, 3, 2.4, 2 |
| Inverse, k = 25 | 25, 12.5, ≈ 8.33, 6.25, 5, ≈ 4.17 |

Cells that are not exact show `≈` and 2 decimal places. The column matching the trace $x$
is highlighted, but only when trace $x$ is 6 or less.

**Accessible description of the SVG** (proposed):
- Direct: "Graph of y = 2x for x from 0 to 10: a straight line through the origin. The point
  is at (4, 8)."
- Inverse: "Graph of y = 12/x for x from 0 to 10: a curve that falls steeply and then levels
  off, never touching the axes. The point is at (4, 3)."

### Constraints (as batch 1)

- **Look.** Match `NumberLineSim` and `UniformMotionSim`: the same card, header, sliders,
  segments, buttons, readout panel and colours. Curves in brand colours; axes at
  `slate-500` / `slate-400` (3:1 rule from batch-1 spec §7).
- **Widths.** Work from 375 px up to desktop with no page overflow; the card is never wider
  than about 665 px inside.
- **Keyboard.** Fully keyboard operable, with visible focus and tab order equal to visual
  order.
- **Screen readers.** Every control has a name and a spoken value. The SVG has `role="img"`
  and a description. The table is a real `<table>` with a caption.
- **Light and dark mode.** Give colours for every element in both.
- **Motion.** None, or within the batch-1 motion rule.
- **Strings.** Every string in English and Indonesian. Interface text follows the page
  language and the root carries `lang={lang}`.

### What to deliver

`docs/curriculum/batch-2-grapher-ui-spec.md`, in the shape of the batch-1 spec:

1. Shared structure.
2. Layout at 375 px and ≥ 1024 px.
3. Controls table.
4. Drawing rules: plot size and margins, axes, curves, trace point, gaps.
5. The extension-point visuals.
6. States table for the proportion preset, including Reset, each relationship's
   remembered k, x = 1 and x = 10, k = 25 inverse, and k = 0.5 direct.
7. Final readout formats and every string (key, English, Indonesian).
8. Colours and sizes with contrast.
9. Keyboard, screen readers, motion.
10. Test hooks.
11. Changes to this brief, with reasons.

---

## Part C: Coder brief

Work in this order. Keep every existing lesson id.

### Step 1: Chapter file

Create `src/content/chapters/mathematics/ratio-and-proportion.yaml`:

```yaml
title: Ratio and Proportion
description: Compare quantities, work with rates and units, and spot proportional relationships.
order: 2
```

`arithmetic` stays at 1 and `algebra` at 4. There is no Indonesian chapter file.

### Step 2: Links between lessons, test first

Lesson text links to other pages as `[Fractions](/mathematics/arithmetic/fractions/)`. On
`/id/` pages these must point to `/id/...`, and with `SITE_BASE` they need the base.

- **Pure helper.** Add `lessonHref(raw: string, lang: Lang, base = import.meta.env.BASE_URL ?? '/'): string`
  in `src/i18n/paths.ts`. It localises and adds the base only for root-relative paths
  (starting with a single `/`). Anything else is returned unchanged.
  Vitest cases (`tests/unit/i18n.test.ts` or a new `lesson-href.test.ts`):

  | Call | Result |
  |---|---|
  | `lessonHref('/mathematics/arithmetic/fractions/', 'en', '/')` | `'/mathematics/arithmetic/fractions/'` |
  | `lessonHref('/mathematics/arithmetic/fractions/', 'id', '/')` | `'/id/mathematics/arithmetic/fractions/'` |
  | `lessonHref('/mathematics/arithmetic/fractions/', 'en', '/Math/')` | `'/Math/mathematics/arithmetic/fractions/'` |
  | `lessonHref('/mathematics/arithmetic/fractions/', 'id', '/Math/')` | `'/Math/id/mathematics/arithmetic/fractions/'` |
  | `lessonHref('/mathematics/#arithmetic', 'id', '/')` | `'/id/mathematics/#arithmetic'` |
  | `lessonHref('https://openstax.org/', 'id', '/')` | `'https://openstax.org/'` |
  | `lessonHref('#worked-examples', 'id', '/')` | `'#worked-examples'` |
  | `lessonHref('//example.com/x', 'id', '/')` | `'//example.com/x'` |

- **Component.** Add `src/components/content/LessonLink.astro`. It renders
  `<a href={lessonHref(href, langFromPath(Astro.url.pathname))} {...rest}><slot /></a>`.
  Map it as `a` in `src/views/LessonView.astro`:
  `components={{ Callout, CodeRunner, Simulation, table: ScrollTable, a: LessonLink }}`.
  Prose styling must not change.
- **Authoring guide.** Add a short section, "Links to other lessons", to
  `docs/authoring-guide.md`:
  - write root-relative English paths;
  - they are localised automatically;
  - put prerequisites in a `<Callout type="note" title="Before you start">` right after the
    intro.

### Step 3: The three lessons

Write the lessons from Part A as `ratios.mdx`, `rates-and-units.mdx` and
`direct-and-inverse-proportion.mdx` in
`src/content/lessons/mathematics/ratio-and-proportion/`.

- Leave `{/* SIM: proportion-grapher */}` in the third lesson for now.
- Run `npm run build` after each lesson.
- Run every code block in the browser.

### Step 4: Grapher logic, test first

Put pure code in `src/lib/math/grapher/`. Write each test before the code.

**`format.ts`**: `formatNumber(value, lang): { text: string; exact: boolean }`. A value is
exact when it has at most 2 decimal places, within 1e-9. Text is trimmed (no trailing
zeros), uses a real minus sign and never shows `−0`, and uses a decimal comma for `id`.

| Call | Result |
|---|---|
| `formatNumber(2.4, 'en')` | `{ text: '2.4', exact: true }` |
| `formatNumber(20, 'en')` | `{ text: '20', exact: true }` |
| `formatNumber(2.5, 'id')` | `{ text: '2,5', exact: true }` |
| `formatNumber(-0.5, 'en')` | `{ text: '−0.5', exact: true }` |
| `formatNumber(0.1 + 0.2, 'en')` | `{ text: '0.3', exact: true }` |
| `formatNumber(12 / 7, 'en')` | `{ text: '1.71', exact: false }` |
| `formatNumber(4 / 3, 'id')` | `{ text: '1,33', exact: false }` |
| `formatNumber(-0.001, 'en')` | `{ text: '0', exact: false }` |

Don't move or change `formatQuantity` in `lib/physics`.

**`sample.ts`**: `sampleSegments(f, [xMin, xMax], [yMin, yMax], n): [number, number][][]`.
- Take `n` samples at `x_i = xMin + i·(xMax − xMin)/(n − 1)`.
- Let `span = yMax − yMin`.
- Drop a sample, and end the current segment, when `y` is not finite or lies outside
  `[yMin − span, yMax + span]`.
- Also start a new segment when two neighbouring kept samples differ by more than `span`
  (a jump across an asymptote).
- Never return empty segments.

Clipping to the plot is done in SVG with a `clipPath`, not in this function. The cases
below come from a reference implementation; check coordinates with `toBeCloseTo`.

| Call | Segments | Points per segment | First point | Last point |
|---|---|---|---|---|
| `f = x => 2*x`, `[0,10]`, `[0,25]`, `101` | 1 | 101 | (0, 0) | (10, 20) |
| `f = x => 12/x`, `[0,10]`, `[0,25]`, `101` | 1 | 98 | (0.3, 40) | (10, 1.2) |
| `f = x => 1/(x-5)`, `[0,10]`, `[-10,10]`, `101` | 2 | 50, 50 | (0, −0.2), then (5.1, 10) | (4.9, −10), then (10, 0.2) |
| `f = x => 1/(x-5)`, `[0,10]`, `[-10,10]`, `100` (no sample at 5) | 2 | 50, 50 | (0, −0.2), then (5.0505…, 19.8) | (4.9495…, −19.8), then (10, 0.2) |

**`types.ts`**: the preset contract. Keep it close to this shape:

```ts
type SliderParam = { kind: 'slider'; id: string; min: number; max: number; step: number; default: number };
type ChoiceParam = { kind: 'choice'; id: string; options: readonly string[]; default: string };
type Values = Record<string, number | string>;
interface GrapherPreset {
  x: { min: number; max: number; ticks: { value: number; label: string }[] };
  y: { min: number; max: number; ticks: { value: number; label: string }[] };
  params(values: Values): (SliderParam | ChoiceParam)[];   // visible controls; may depend on a choice
  defaults: Values;                                          // includes the trace x
  trace: SliderParam;                                        // the trace slider
  curves(values: Values): { id: string; f: (x: number) => number; domain: [number, number]; role: 'primary' | 'secondary' }[];
  readout(values: Values, lang: Lang): { formula: string; trace: string; invariant?: string; caption?: string };
  table?(values: Values, lang: Lang): { xs: number[]; ys: string[] };
  description(values: Values, lang: Lang): string;
  // Later presets add optional fields; the component draws them when present:
  // references?(values): …; points?(values): …; region?(values): …; equalScale?: boolean
}
```

**`names.ts`**: `export const GRAPHER_PRESETS = ['proportion-grapher'] as const;`. The
preset map in `presets.ts` is typed `Record<(typeof GRAPHER_PRESETS)[number], GrapherPreset>`,
so a missing preset fails `astro check`.

**`proportion.ts`**: the preset. All wording comes from the i18n `grapher.proportion`
section, using the Designer's final strings. Test these maths cases; adjust only the
wording to the spec.

- Parameters:
  - `relationship`: `'direct' | 'inverse'`, default `'direct'`;
  - `kDirect`: 0.5–2.5, step 0.5, default 2;
  - `kInverse`: 1–25, step 1, default 12;
  - `x`: 1–10, step 1, default 4.
- `params({ relationship: 'direct', … })` lists `relationship` and `kDirect`; for
  `'inverse'` it lists `relationship` and `kInverse`. The trace slider is separate.
- Formula:
  - direct, k = 2 → `y = 2x`
  - direct, k = 1 → `y = x`
  - direct, k = 2.5 (id) → `y = 2,5x`
  - inverse, k = 12 → `y = 12/x`
- Trace:
  - direct, k = 2, x = 4 → `(4, 8)`
  - direct, k = 2.5, x = 3 → `(3, 7.5)`
  - inverse, k = 12, x = 4 → `(4, 3)`
  - inverse, k = 12, x = 7 → `(7, 12/7 ≈ 1.71)`
  - inverse, k = 12, x = 9 → `(9, 4/3 ≈ 1.33)`
  - inverse, k = 12, x = 5 (id) → `(5; 2,4)`

  Reuse `simplify` from `src/lib/math/number-line.ts` for the fractions.
- Invariant:
  - direct, k = 2, x = 4 → `y ÷ x = 8 ÷ 4 = 2`
  - direct, k = 2.5, x = 3 → `y ÷ x = 7.5 ÷ 3 = 2.5`
  - inverse, k = 12, x = 4 → `x × y = 4 × 3 = 12`
  - inverse, k = 12, x = 7 → `x × y = 7 × 12/7 = 12`
  - inverse, k = 12, x = 5 (id) → `x × y = 5 × 2,4 = 12`
- Table (xs `[1, 2, 3, 4, 5, 6]`):
  - direct, k = 2 → `['2', '4', '6', '8', '10', '12']`
  - inverse, k = 12 → `['12', '6', '4', '3', '2.4', '2']`
  - inverse, k = 12 (id) → `[…, '2,4', '2']`
  - inverse, k = 25 → `['25', '12.5', '≈ 8.33', '6.25', '5', '≈ 4.17']`
- The trace point is always inside the axes: for every k and x in range, $0 \le y \le 25$.
  Test this with a loop.
- `curves`: inverse has domain `[0, 10]`. The sampler drops the infinite value at 0, so no
  special case is needed.

### Step 5: Component, after the Designer's spec

- **Component.** `src/components/sims/FunctionGrapherSim.tsx`, props
  `{ lang: Lang; preset: GrapherPresetName }`.
  - It looks the preset up by name. Island props must be serialisable, so pass the name,
    never the preset object.
  - It renders params, trace, curves (via `sampleSegments`, about one sample per 2 px of
    width), readout, table and description from the preset alone. Nothing in it mentions
    proportion.
  - Reuse `SimSlider`, `createScale`, and the batch-1 width hook. Move `useFigureWidth`,
    `useMounted` and the radio-segment control out of `NumberLineSim.tsx` into a shared
    file, e.g. `src/components/sims/shared.tsx`, and keep the number-line tests green.
  - The root has `data-simulation="proportion-grapher"` and `lang={lang}`.
- **Strings.** Add a `grapher` section to `en.ts` and `id.ts`: shared strings at the top
  level (reset, trace label, table caption, axis names) and a `proportion` sub-section.
- **Registry and `Simulation.astro`.**
  - `SIMULATIONS` becomes `['uniform-motion', 'number-line', 'fraction-line', ...GRAPHER_PRESETS]`.
  - In `src/components/content/Simulation.astro`, render
    `<FunctionGrapherSim client:visible lang={lang} preset={simulation} />` for any name in
    `GRAPHER_PRESETS`. Later presets then need no change here.
- **Authoring guide.** Add `proportion-grapher` to the "Available simulations" table in
  `docs/authoring-guide.md`. Add one paragraph on adding a grapher preset: a file in
  `src/lib/math/grapher/`, its strings, and its name in `names.ts`.

### Step 6: Embed

Replace the comment with `<Simulation name="proportion-grapher" />`, with blank lines
around it.

### Step 7: Tests

**Vitest**
- The cases from steps 2 and 4.
- `tests/unit/sim-registry.test.ts` accepts `proportion-grapher`.

**Playwright.** These existing expectations change.

In `tests/e2e/arithmetic.spec.ts`:
- Algebra is now **Chapter 3**.
- The summary is now **`3 chapters · 10 lessons · about 255 min`**: 155 min of
  arithmetic + 25 + 25 + 30 + 20 of algebra.
- Percentages' next lesson is now **Ratios**.
- Linear Equations' previous lesson is now **Direct and Inverse Proportion**.

New tests, in `tests/e2e/ratio-and-proportion.spec.ts` unless noted:

- **Subject page.** `section#ratio-and-proportion` shows "Chapter 2" and the heading
  "Ratio and Proportion". Its lessons are, in order: Ratios, Rates and Unit Conversions,
  Direct and Inverse Proportion.
- **Prev/next across chapters.**
  - `/mathematics/arithmetic/percentages/` → "Next lesson: Ratios", href
    `/mathematics/ratio-and-proportion/ratios/`.
  - `/mathematics/ratio-and-proportion/ratios/` → "Previous lesson: Percentages".
  - `/mathematics/ratio-and-proportion/direct-and-inverse-proportion/` → "Next lesson:
    Linear Equations", href `/mathematics/algebra/linear-equations/`.
  - `/mathematics/algebra/linear-equations/` → "Previous lesson: Direct and Inverse
    Proportion".
- **Quiz.** Answering the `ratios` quiz correctly completes the lesson. The correct option
  indexes are 0, 0, 1, 1, 0.
- **Lesson content.** Add the three lessons to `lesson-content.spec.ts`, with these
  headings (the existing loop also checks 375 px):
  - ratios: 'What a ratio is', 'Simplifying ratios', 'Sharing in a ratio', 'Scales'
  - rates-and-units: 'Unit rates', 'Speed, distance and time', 'Compound units',
    'Converting units'
  - direct-and-inverse-proportion: 'Direct proportion', 'Inverse proportion',
    'The two graphs', 'Direct, inverse or neither?'
- **Links** (`language-marking.spec.ts` or the new spec).
  - On `/mathematics/ratio-and-proportion/ratios/`, the "Fractions" link in "Before you
    start" has href `/mathematics/arithmetic/fractions/`.
  - On `/id/mathematics/ratio-and-proportion/ratios/`, the same link has href
    `/id/mathematics/arithmetic/fractions/`.
- **Language marking.** On `/id/mathematics/ratio-and-proportion/direct-and-inverse-proportion/`:
  - the translation notice is visible;
  - the quiz section has `lang="en"`;
  - `[data-simulation="proportion-grapher"]` has `lang="id"`, inside an element whose
    nearest `[lang]` is `en`.
- **Grapher** (`tests/e2e/function-grapher.spec.ts`, modelled on `number-line.spec.ts`).
  Final strings come from the Designer's spec.
  - Default: `data-readout` is `y = 2x`, `data-trace` is `(4, 8)`, `data-invariant` is
    `y ÷ x = 8 ÷ 4 = 2`. The table y row is 2, 4, 6, 8, 10, 12, with the x = 4 column
    highlighted.
  - Keyboard: on the k slider press End, so k = 2.5 and the trace is `(4, 10)`. Then press
    Reset and the defaults return.
  - Choose Inverse. The readout is `y = 12/x`, the trace `(4, 3)`, the invariant
    `x × y = 4 × 3 = 12`, and the table y row is 12, 6, 4, 3, 2.4, 2.
  - Trace slider to 7, so the trace reads `(7, 12/7 ≈ 1.71)`.
  - Remembered k: with Inverse, set k to 20; switch to Direct (k is still 2); switch back
    (k is still 20).
  - Pointer: click the plot near x = 8. The trace slider value becomes 8.
  - Gaps: the inverse curve is drawn (at least one path) and stays inside the plot's clip
    box. At default settings it has exactly one segment.
  - `/id/`: Indonesian labels and readouts; Inverse with x = 5 gives `(5; 2,4)`.
  - 375 px: no page overflow, and the table is fully visible without page scroll.
  - Dark mode (`emulateMedia({ colorScheme: 'dark' })`): the plot, the curve and the readout
    are visible.

### Done means

1. Three lessons with these exact ids, the chapter file, links between lessons, and the
   grapher with the `proportion-grapher` preset are all in place. Earlier lesson ids are
   unchanged.
2. Every code exercise accepts its intended fix and rejects the starter; checked in the
   browser.
3. These are all green, with no new `astro check` warnings:
   - `npm run build`
   - `npx astro check`
   - `npx vitest run`
   - `npx playwright test --trace off`
4. Report back:
   - any change to this brief, with the reason;
   - anything in the grapher contract that the proportion preset showed to be wrong.
