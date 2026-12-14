# Batch 1: Number line, UI spec

Designer spec for `NumberLineSim` (Part B of `batch-1-arithmetic.md`). The Coder builds
from this file. Every quoted string is final: Playwright asserts them verbatim.

Conventions in this file:

- `−` is U+2212 (real minus), `→` U+2192, `←` U+2190, `≈` U+2248. Spaces are plain
  U+0020 unless stated.
- `{a}`, `{b}`, `{r}` are integers formatted with a real minus sign (`−3`). `{n}` in the
  integer mode is the absolute value `|b|`. In the fraction mode `{n}` and `{d}` are the
  slider values.
- Sizes are CSS pixels. Colours are Tailwind classes, written `light / dark`.
- "Surface" means the card background: `white` in light mode, `slate-950` in dark mode
  (the card has no fill of its own; it sits on the page `bg-white dark:bg-slate-950`).

---

## 1. Shared structure (both modes)

The component matches `UniformMotionSim`: same card, header, slider component, buttons,
readout panel and HTML labels under the SVG. Top to bottom:

| # | Block | Classes / notes |
|---|---|---|
| 1 | Card (root) | `not-prose my-8 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-800`. Attributes: `data-simulation="number-line"` or `"fraction-line"`, `lang={lang}`. |
| 2 | Header | `flex flex-wrap items-baseline justify-between gap-2`. Title `<p class="font-semibold text-slate-900 dark:text-white">`; instruction `<p class="text-sm text-slate-500 dark:text-slate-400">`. At 375 px they wrap onto two lines; from about 640 px they sit on one line (title left, instruction right). |
| 3 | Controls grid | `mt-4 grid gap-4` plus a per-mode column rule (sections 2 and 3). |
| 4 | Actions | `mt-4 flex gap-2`, holding only the **Reset** button (there is no Play). |
| 5 | Number line figure | `relative mt-5`. Contains, in order: **row A** (label above the line), the **SVG**, **row B** (tick labels), and in the integer mode **row C** ("start" label). All text in rows A–C is HTML, `aria-hidden="true"`; the SVG carries the accessible name. |
| 6 | Readout panel | `mt-3 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900`, `aria-live="polite"`. First line is the `data-readout` element; second line is a sentence (explanation or steps caption). |

Room for a third mode (`inequality`, later): the controls grid takes 1–3 columns, row A holds
one label, the SVG holds one axis plus marks, row B the tick labels, row C an optional
marker label. Nothing in the structure is specific to integers or fractions.

### 1.1 The SVG is drawn in real pixels

The `UniformMotionSim` track uses a fixed `viewBox` (400 wide), so its strokes and markers
shrink to 77 % at 375 px and grow to 166 % at 1024 px. With 41 ticks (integers) or 36 steps
(twelfths) that makes ticks blurry on phones and markers oversized on desktop. So:

- Measure the width of the figure `div` (block 5) with a `ResizeObserver`
  (`W = Math.round(contentRect.width)`, minimum 280). Before the first measurement (server
  render and first client render) use `W = 640`.
- `<svg viewBox="0 0 {W} {H}" width="100%" height={H} class="block overflow-visible">`.
  One SVG unit is one CSS pixel once measured. The height is fixed, so there is no layout
  shift when the width is measured (before it is, the drawing is briefly scaled to fit).
- Horizontal scale: `createScale(domain, [16, W − 16])` from `lib/chart/scale.ts`
  (padding `PAD = 16` on both sides).
- HTML labels in rows A–C are positioned with `left: {x / W × 100}%` and
  `-translate-x-1/2`, as in `UniformMotionSim` (`pct`). Percentages stay correct before
  the first measurement.

Measured card widths on the current lesson layout (from the uniform-motion page):

| Viewport | Card width | Inner width = `W` |
|---|---|---|
| 375 px | 343 | 309 |
| 640 px | 592 | 550 |
| ≥ 1024 px | 704–707 | 662–665 |

So the number line is never wider than about 665 px.

---

## 2. Mode `number-line` (integer jumps)

### 2.1 Layout at 375 px (one column)

```
┌─ card 343 ─────────────────────────────┐
│ Simulation: number line                │  header, wraps to 2 lines
│ Change the numbers to see the jump.    │
│                                        │
│ Start number a                      −3 │  SimSlider
│ ━━━━━━━━━━━━━━━━━━━●────────────────── │
│                                        │
│ Operation                              │  fieldset + legend
│ ┌──────┬──────┐                        │  segmented radio group,
│ │  +   │  −   │                        │  left aligned, 2 × 48×44
│ └──────┴──────┘                        │
│                                        │
│ Second number b                      5 │  SimSlider
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━●───────── │
│                                        │
│ ┌───────┐                              │
│ │ Reset │                              │  secondary button
│ └───────┘                              │
│                5 right →               │  row A (h-5)
│                 ╭──╮                   │
│ ┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼○┼┼┼▼●┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼ │  SVG, H = 56
│ −20 −15 −10  −5   0   5  10  15  20    │  row B: multiples of 5
│                start                   │  row C
│ ┌────────────────────────────────────┐ │
│ │ −3 + 5 = 2                         │ │  data-readout (mono)
│ │ Adding 5 means moving 5 to the     │ │  explanation (sans)
│ │ right.                             │ │
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```

Controls grid: `grid gap-4` (one column). Tab order = visual order: Start number →
Operation → Second number → Reset.

### 2.2 Layout at ≥ 640 px, shown at ≥ 1024 px (three columns)

```
┌─ card ≈ 704 ───────────────────────────────────────────────────────────────┐
│ Simulation: number line                 Change the numbers to see the jump.│
│                                                                            │
│ Start number a            −3   Operation    Second number b              5 │
│ ━━━━━━━━━━━━━●─────────────    ┌────┬────┐  ━━━━━━━━━━━━━━━━━━━━━●─────── │
│                                │ +  │ −  │                               │
│                                └────┴────┘                               │
│ ┌───────┐                                                                  │
│ │ Reset │                                                                  │
│ └───────┘                                                                  │
│                              5 right →                                     │
│                       ╭────────────────────╮                               │
│ ┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼○┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼▼●┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼ │
│ −20         −15        −10        −5         0          5     10   15   20 │
│                         start                                              │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ −3 + 5 = 2                                                             │ │
│ │ Adding 5 means moving 5 to the right.                                  │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘
```

Controls grid: `grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]`. The three
columns read like the equation `a ± b`. Items align to the top (default `items-start`), so
the label rows of all three line up; the operation group is taller (50 px) than a slider
(24 px), which leaves 26 px of space under the sliders. That is intended.

At 640–1023 px the layout is the same with narrower sliders (about 200 px each).

### 2.3 Controls

| Control | Type | Visible label | Range / options | Default | Display at right | Spoken value (`aria-valuetext`) | Keyboard |
|---|---|---|---|---|---|---|---|
| Start number | `SimSlider` (native range) | `Start number a` | −10 to 10, step 1 | −3 | `{a}` | `{a}` | ←/↓ −1, →/↑ +1, Home −10, End 10, PageUp/PageDown browser default |
| Operation | native radio group in a `<fieldset>` | legend `Operation` | `+` (name `Add`), `−` (name `Subtract`) | `+` | – | native "checked" state | One Tab stop (lands on the checked option). ←/↑ previous, →/↓ next (wraps). Selection follows focus. Space checks the focused option. |
| Second number | `SimSlider` | `Second number b` | −10 to 10, step 1 | 5 | `{b}` | `{b}` | as Start number |
| Reset | `<button type="button">` | `Reset` | – | – | – | – | Enter / Space. Restores a = −3, op = +, b = 5. Focus stays on Reset. |

- Accessible names: sliders get theirs from `<label for>` in `SimSlider`, so
  `getByLabel('Start number a')` works. The radios are named `Add` / `Subtract`
  (`getByRole('radio', { name: 'Subtract' })`). The group is named by its legend
  `Operation`.
- Slider `id`s come from React `useId()` (two simulations may share a page later).
- Display and spoken values use the real minus sign: `−3`. Screen readers read U+2212 as
  "minus".
- Reset is `disabled` until mounted (as in `UniformMotionSim`); it is never disabled after.

**Operation control: a native radio group, not toggle buttons.** The choice is
one-of-two and exclusive, which is exactly a radio group: one Tab stop, arrow keys to
switch, and a screen reader says "Subtract, radio button, 2 of 2, checked" inside the group
"Operation". Toggle buttons with `aria-pressed` announce independent on/off switches, need
two Tab stops, and pressing the already-pressed button would do nothing, which is
confusing. Native `<input type="radio">` gives the keyboard behaviour for free, so there is
no custom key handling to get wrong.

Markup and classes for the segmented control:

- `<fieldset class="m-0 min-w-0 border-0 p-0">`
- `<legend class="p-0 text-sm font-medium text-slate-700 dark:text-slate-200">Operation</legend>`
- Wrapper: `mt-2 inline-flex rounded-lg border border-slate-300 p-0.5 dark:border-slate-700`
  (the same border as the Reset button).
- Each option: `<label class="cursor-pointer">` containing
  `<input type="radio" name={groupId} class="peer sr-only">`, then
  `<span aria-hidden="true" class="…">+</span>` and `<span class="sr-only">Add</span>`.
- Visible segment `span`: `flex h-11 w-12 items-center justify-center rounded-md font-mono
  text-lg text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800
  peer-checked:bg-brand-600 peer-checked:text-white dark:peer-checked:bg-brand-500
  dark:peer-checked:text-slate-950 peer-focus-visible:outline-2
  peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600
  dark:peer-focus-visible:outline-brand-400`.
  The checked style equals the primary button; the focus ring equals the global
  `:focus-visible` ring, drawn on the visible segment because the input itself is hidden.
- Hit target per option: 48 × 44 px. Selected vs unselected differs by fill (white text on
  blue vs dark text on surface), not by hue alone.

### 2.4 Drawing (SVG, `H = 56`, axis at `y = 44`)

Scale: `x = createScale([−20, 20], [16, W − 16])`. Pixels per unit: 6.9 at 375 px,
15.7 at 1024 px.

Draw in this order (later items on top):

1. **Axis**: line from `x(−20)` to `x(20)` at `y = 44`, stroke 2.
2. **Ticks** at every integer from −20 to 20, stroke 1, from `y = 40` to `48`. Multiples
   of 5: stroke 2, `y = 38` to `50`. Zero: stroke 2, `y = 36` to `52`.
3. **Jump arrow** (`<g data-jump>`), only when `b ≠ 0`. Let `xs = x(a)`, `xr = x(r)`,
   `span = |xr − xs|`, `hp = clamp(0.4 × span, 8, 24)`.
   - Path: `M xs 36 Q (xs+xr)/2 (36 − 2·hp) xr 37`, `fill="none"`, stroke 2,
     `stroke-linecap="butt"`. It rises from the top of the start marker, peaks about `hp`
     above it, and comes down onto the result.
   - Arrowhead: a filled triangle with its tip at `(xr, 37)`, length 8, base width 8,
     pointing along the end tangent `u = normalise(xr − (xs+xr)/2, 2·hp)`. Base centre
     `= tip − 8u`, base corners `= base centre ± 4·(−u.y, u.x)`. Drawn after the path, so it
     covers the line end.
   - Direction is clear without colour: the arrowhead is at the result end and row A says
     "right" or "left" with an arrow glyph.
4. **Start marker** (`data-start-point`): circle at `(xs, 44)`, `r = 7`, fill = surface,
   stroke 2 (neutral). A hollow ring.
5. **Result marker** (`data-result-point`): circle at `(xr, 44)`, `r = 5`, fill brand,
   stroke = surface, stroke 2. A filled dot with a surface ring (same as the current point in
   `LineChart`). Drawn last, so at b = 0 it sits inside the start ring like a target.

SVG attributes: `role="img"`, `aria-label` = the integer description (section 6.3).

### 2.5 HTML rows

| Row | Classes | Content and position |
|---|---|---|
| A | `relative h-5` | Jump label, `absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs leading-5 font-medium text-brand-700 dark:text-brand-300`. Centred over the arrow's midpoint `(xs+xr)/2`; at b = 0 centred over `xs`. Horizontal position clamped: `left: clamp(3rem, {pct}, calc(100% − 3rem))`. Text: `moveRight`, `moveLeft` or `noMove` (section 6.1). |
| B | `relative h-5` | Tick labels at −20, −15, −10, −5, 0, 5, 10, 15, 20: `absolute top-0 -translate-x-1/2 whitespace-nowrap text-xs leading-5 text-slate-500 dark:text-slate-400`, written with a real minus (`−15`). |
| C | `relative h-5` | `start` label under the start marker: `absolute top-0 -translate-x-1/2 text-xs leading-5 text-slate-500 dark:text-slate-400`. No clamp needed (a is never below −10 or above 10). |

**Tick label thinning.** Label 0 and every multiple of 5 at every width. Do not label every
integer, even on desktop: the line is at most about 665 px wide, so integers are at most
15.7 px apart, and a 12 px label such as `−18` is about 24 px wide. Labels would touch or
overlap. Multiples of 5 are 34.5 px apart at 375 px, which fits `−15` with a gap. The longer
ticks at multiples of 5 make counting the unlabelled integers easy.

The start and result values are not labelled on the line; the readout gives them, and a
result label would collide with the jump label when `|b|` is small.

### 2.6 Readout panel

- `<p data-readout class="font-mono text-sm text-slate-800 tabular-nums sm:text-base dark:text-slate-100">`
  holding the equation (section 5.1).
- `<p data-explanation class="mt-1 text-sm text-slate-600 dark:text-slate-300">` holding the
  explanation sentence (section 6.1).

---

## 3. Mode `fraction-line` (fractions)

### 3.1 Layout at 375 px (one column)

```
┌─ card 343 ─────────────────────────────┐
│ Simulation: fractions on the number    │
│ line                                   │
│ Change the values to move the point.   │
│                                        │
│ Parts in each whole d                4 │  SimSlider
│ ━━━━━━━━━━●─────────────────────────── │
│                                        │
│ Number of parts n                    3 │  SimSlider (max = 3d)
│ ━━━━━━●─────────────────────────────── │
│                                        │
│ ┌───────┐                              │
│ │ Reset │                              │
│ └───────┘                              │
│                 3                      │  row A (h-10): stacked
│                 ─                      │  fraction over the point
│                 4                      │
│  ╭╮╭╮╭╮                                │
│ ┼┴┴┴┴┴●┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼┼ │  SVG, H = 40
│ 0          1           2            3  │  row B
│ ┌────────────────────────────────────┐ │
│ │ 3/4 = 0.75                         │ │  data-readout
│ │ 3 steps of 1/4 from 0.             │ │  data-steps
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```

Controls grid: `grid gap-4` (one column). Tab order: Parts in each whole → Number of
parts → Reset. The denominator comes first because the second slider's range depends on it,
and the lessons phrase it in that order ("2 parts in each whole, 1 part").

### 3.2 Layout at ≥ 640 px, shown at ≥ 1024 px (two columns)

```
┌─ card ≈ 704 ───────────────────────────────────────────────────────────────┐
│ Simulation: fractions on the number line  Change the values to move the point. │
│                                                                            │
│ Parts in each whole d                  4   Number of parts n             3 │
│ ━━━━━━━━━━━━━●──────────────────────────   ━━━━━━━●─────────────────────── │
│ ┌───────┐                                                                  │
│ │ Reset │                                                                  │
│ └───────┘                                                                  │
│                                          3                                 │
│                                          ─                                 │
│                                          4                                 │
│  ╭───╮╭───╮╭───╮                                                           │
│ ┼────┼────┼────●────┼────┼────┼────┼────┼────┼────┼────┼────┼              │
│ 0                   1                   2                   3              │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ 3/4 = 0.75                                                             │ │
│ │ 3 steps of 1/4 from 0.                                                 │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘
```

(The sketch is schematic: the axis spans the full inner width, with the point above 3/4.)
Controls grid: `grid gap-4 sm:grid-cols-2`. The header wraps to two lines when the title
and instruction do not fit on one (`flex-wrap`), which is fine.

### 3.3 Controls

| Control | Type | Visible label | Range | Default | Display at right | Spoken value (`aria-valuetext`) | Keyboard |
|---|---|---|---|---|---|---|---|
| Parts in each whole | `SimSlider` | `Parts in each whole d` | 1 to 12, step 1 | 4 | `{d}` | `partsPerWholeValue(d)`, e.g. `4 parts in each whole` | ←/↓ −1, →/↑ +1, Home 1, End 12 |
| Number of parts | `SimSlider` | `Number of parts n` | 0 to `3d`, step 1 | 3 | `{n}` | `partsValue(n)`, e.g. `3 parts` | ←/↓ −1, →/↑ +1, Home 0, End `3d` |
| Reset | button | `Reset` | – | – | – | – | Restores d = 4, n = 3. |

**Clamp rule.** When d changes, keep n and set `n = min(n, 3d)`. The `max` of the
"Number of parts" slider updates with d (`aria-valuemax` follows natively). The point
moves when d changes; that is intended and simple to predict.

### 3.4 Drawing (SVG, `H = 40`, axis at `y = 28`)

Scale: `x = createScale([0, 3], [16, W − 16])`. Step width `s = (W − 32) / (3d)`:
at d = 12 that is 7.7 px at 375 px and 17.5 px at 1024 px.

Draw in this order:

1. **Axis**: line from `x(0)` to `x(3)` at `y = 28`, stroke 2.
2. **Minor ticks** at every `k/d` (k = 0 … 3d), stroke 1, `y = 24` to `32`. At d = 12 that
   is 37 ticks, 7.7 px apart at 375 px: legible as a fine comb.
3. **Whole-number ticks** at 0, 1, 2, 3: stroke 2, `y = 22` to `34` (drawn over the minor
   ticks there).
4. **Steps** (`<g data-steps-marks>`): n small hops, one per step of 1/d. Hop k
   (k = 0 … n − 1) is `M x(k/d) 28 Q x((k+0.5)/d) (28 − 2·hh) x((k+1)/d) 28`, with
   `hh = clamp(0.5 × s, 4, 12)`, stroke 2, `fill="none"`, `stroke-linecap="round"`. The
   hops touch the axis between steps, so each step is a separate, countable bump. They
   mirror the single jump of the integer mode: a fraction is n jumps of size 1/d.
5. **Point** (`data-point`): circle at `(x(n/d), 28)`, `r = 5`, fill brand, stroke = surface,
   stroke 2.

SVG `role="img"`, `aria-label` = the fraction description (section 6.3).

### 3.5 HTML rows

| Row | Classes | Content |
|---|---|---|
| A | `relative h-10` | Stacked fraction over the point: `absolute top-0 -translate-x-1/2 inline-flex flex-col items-center px-0.5 font-mono text-sm leading-4 font-medium text-brand-700 tabular-nums dark:text-brand-300`, containing `{n}`, a bar `<span class="my-0.5 h-px w-full bg-current">`, and `{d}`. Position `left: clamp(1rem, {pct of x(n/d)}, calc(100% − 1rem))`. Always shows n/d as set (not simplified). `aria-hidden="true"`. |
| B | `relative h-5` | Labels `0`, `1`, `2`, `3` under the whole-number ticks, same classes as the integer row B. No other labels at any width (fraction labels under minor ticks would not fit at 375 px and would compete with the point label). |

There is no row C in this mode.

### 3.6 Readout panel

- `<p data-readout class="font-mono text-sm text-slate-800 tabular-nums sm:text-base dark:text-slate-100">`
  with the readout (section 5.2). **Wrapping**: render each part as its own
  `<span class="whitespace-nowrap">` (`3/4`, `= 0.75`; or `10/6`, `= 5/3`, `= 1 2/3`,
  `≈ 1.667 (recurring)`) joined by single plain spaces. Lines then break only before `=` or
  `≈`, never inside a mixed number (`1` / `2/3` on separate lines would read as two numbers).
  The element's `textContent` must still equal the readout string exactly.
- `<p data-steps class="mt-1 text-sm text-slate-600 dark:text-slate-300">` with the steps
  caption (section 6.2).

---

## 4. States

### 4.1 Integer mode (English shown; Indonesian in section 6)

| State | a, op, b | `data-readout` | Explanation | Row A | Picture |
|---|---|---|---|---|---|
| Default | −3, +, 5 | `−3 + 5 = 2` | `Adding 5 means moving 5 to the right.` | `5 right →` | Ring at −3, arrow to the right, dot at 2. |
| Lesson case | 3, −, −4 | `3 − (−4) = 7` | `Subtracting −4 is the same as adding 4: move 4 to the right.` | `4 right →` | Ring at 3, arrow right, dot at 7. |
| Lesson case | 3, +, 4 | `3 + 4 = 7` | `Adding 4 means moving 4 to the right.` | `4 right →` | Same picture as the line above: that is the point of the lesson. |
| Add negative | 4, +, −9 | `4 + (−9) = −5` | `Adding −9 means moving 9 to the left.` | `← 9 left` | Arrow to the left. |
| Subtract positive | −3, −, 5 | `−3 − 5 = −8` | `Subtracting 5 means moving 5 to the left.` | `← 5 left` | Arrow to the left. |
| Extreme low | −10, −, 10 | `−10 − 10 = −20` | `Subtracting 10 means moving 10 to the left.` | `← 10 left` | Dot on the left end tick (x = 16). Its whole box (x from 9 to 23) lies inside the SVG. Arc height 24. |
| Extreme high | 10, −, −10 | `10 − (−10) = 20` | `Subtracting −10 is the same as adding 10: move 10 to the right.` | `10 right →` | Dot on the right end tick, inside the SVG. |
| b = 0, + | −3, +, 0 | `−3 + 0 = −3` | `Adding 0 leaves the number where it is.` | `no move` (centred over −3) | No arrow. Dot inside the ring at −3. |
| b = 0, − | −3, −, 0 | `−3 − 0 = −3` | `Subtracting 0 leaves the number where it is.` | `no move` | As above. |
| Small jump | 0, +, 1 | `0 + 1 = 1` | `Adding 1 means moving 1 to the right.` | `1 right →` | At 375 px the ring and dot overlap (6.9 px apart); the arc is 8 px high and the arrowhead points down onto the dot. Acceptable: row A and the readout carry the meaning. |
| Reset | any → −3, +, 5 | `−3 + 5 = 2` | default | default | Default picture. |

A negative second number is always in brackets; a negative start or result is not.

### 4.2 Fraction mode

| State | d, n | `data-readout` (EN) | Steps caption (EN) | Picture |
|---|---|---|---|---|
| Default | 4, 3 | `3/4 = 0.75` | `3 steps of 1/4 from 0.` | 3 hops, point at 0.75, label 3 over 4. |
| Improper, simplifies | 4, 6 | `6/4 = 3/2 = 1 1/2 = 1.5` | `6 steps of 1/4 from 0.` | Point between 1 and 2. |
| Whole | 4, 8 | `8/4 = 2` | `8 steps of 1/4 from 0.` | Point on the 2 tick. |
| n = 0 | 5, 0 | `0/5 = 0` | `0 steps: the point stays at 0.` | No hops. Point on 0. Label 0 over 5, clamped 1rem from the left edge. |
| Recurring | 3, 1 | `1/3 ≈ 0.333 (recurring)` | `1 step of 1/3 from 0.` | |
| Recurring, mixed | 6, 10 | `10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)` | `10 steps of 1/6 from 0.` | At 375 px the readout wraps before `≈`. |
| Terminating, 3 places | 8, 3 | `3/8 = 0.375` | `3 steps of 1/8 from 0.` | |
| Recurring | 12, 7 | `7/12 ≈ 0.583 (recurring)` | `7 steps of 1/12 from 0.` | |
| Extreme | 12, 36 | `36/12 = 3` | `36 steps of 1/12 from 0.` | 36 hops (7.7 px wide, 4 px high at 375 px). Point on the right end (x = W − 16), label clamped 1rem from the right edge. |
| d = 1 | 1, 2 | `2/1 = 2` | `2 steps of 1 from 0.` | Minor ticks coincide with the whole ticks. |
| Clamp | 12, 30 → d = 4 | `12/4 = 3` | `12 steps of 1/4 from 0.` | n is clamped from 30 to 12. |
| Clamp not needed | 4, 3 → d = 2 | `3/2 = 1 1/2 = 1.5` | `3 steps of 1/2 from 0.` | n stays 3; the point moves from 0.75 to 1.5. |
| Reset | any → 4, 3 | `3/4 = 0.75` | default | Default picture. |

---

## 5. Readout formats

### 5.1 Integer equation (`data-readout`)

`{a} {op} {bTerm} = {r}`

- `{op}` is `+` or `−` (U+2212), with one space on each side.
- `{bTerm}` is `{b}` when b ≥ 0 and `({b})` when b < 0, e.g. `(−4)`.
- All negative numbers use U+2212. No `−0`.
- Same in both languages (integers have no decimal separator).

### 5.2 Fraction readout (`data-readout`)

Let `[n', d'] = simplify(n, d)`. Build the parts in this order, joined by single spaces:

1. Always `{n}/{d}`.
2. If `(n', d') ≠ (n, d)` and `d' ≠ 1`: `= {n'}/{d'}`.
3. If `d' = 1` (n is a multiple of d, including n = 0): `= {n'}` and **stop**.
4. If `n' > d'`: `= {w} {r}/{d'}` with `w = floor(n'/d')`, `r = n' mod d'` (one space
   between `w` and `r/d'`).
5. The decimal:
   - If `d'` has no prime factors other than 2 and 5: `= {exact}`, the exact value with no
     trailing zeros (`0.75`, `1.5`, `0.375`, `0.2`). With d ≤ 12 this is at most 3 decimal
     places.
   - Otherwise: `≈ {rounded} ({recurring})`, the value rounded to exactly 3 decimal places
     (`toFixed(3)`), followed by a space and the word in brackets: `(recurring)` /
     `(berulang)`.

Indonesian: the same string with the decimal point replaced by a comma (`0,75`, `1,5`,
`≈ 0,333 (berulang)`). Fractions keep the slash (`3/4`); mixed numbers keep the space
(`1 1/2`).

| n/d | English | Indonesian |
|---|---|---|
| 3/4 | `3/4 = 0.75` | `3/4 = 0,75` |
| 6/4 | `6/4 = 3/2 = 1 1/2 = 1.5` | `6/4 = 3/2 = 1 1/2 = 1,5` |
| 8/4 | `8/4 = 2` | `8/4 = 2` |
| 0/5 | `0/5 = 0` | `0/5 = 0` |
| 1/3 | `1/3 ≈ 0.333 (recurring)` | `1/3 ≈ 0,333 (berulang)` |
| 10/6 | `10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)` | `10/6 = 5/3 = 1 2/3 ≈ 1,667 (berulang)` |
| 3/8 | `3/8 = 0.375` | `3/8 = 0,375` |
| 7/12 | `7/12 ≈ 0.583 (recurring)` | `7/12 ≈ 0,583 (berulang)` |
| 5/4 | `5/4 = 1 1/4 = 1.25` | `5/4 = 1 1/4 = 1,25` |
| 2/6 | `2/6 = 1/3 ≈ 0.333 (recurring)` | `2/6 = 1/3 ≈ 0,333 (berulang)` |
| 36/12 | `36/12 = 3` | `36/12 = 3` |
| 1/11 | `1/11 ≈ 0.091 (recurring)` | `1/11 ≈ 0,091 (berulang)` |

### 5.3 Values inside sentences

In the fraction description (section 6.3), `{value}` is:

- the whole number `{k}` when `d' = 1`;
- the exact decimal when it terminates (`0.75` / `0,75`);
- `about({rounded})` when it recurs: `about 0.333` / `sekitar 0,333`.

---

## 6. Strings

Proposed keys for a new `numberLine` section in `src/i18n/en.ts` and `id.ts`. Functions
take already formatted strings (real minus, decimal comma), as the `sim` section does.

### 6.1 Integer mode

| Key | English | Indonesian |
|---|---|---|
| `integersTitle` | `Simulation: number line` | `Simulasi: garis bilangan` |
| `integersInstructions` | `Change the numbers to see the jump.` | `Ubah bilangannya untuk melihat lompatannya.` |
| `startNumber` | `Start number a` | `Bilangan awal a` |
| `secondNumber` | `Second number b` | `Bilangan kedua b` |
| `operation` | `Operation` | `Operasi` |
| `add` | `Add` | `Tambah` |
| `subtract` | `Subtract` | `Kurang` |
| `reset` | `Reset` | `Atur ulang` |
| `start` | `start` | `awal` |
| `moveRight(n)` | `{n} right →` | `{n} ke kanan →` |
| `moveLeft(n)` | `← {n} left` | `← {n} ke kiri` |
| `noMove` | `no move` | `tidak bergerak` |
| `explainAddPositive(b)` (op +, b > 0) | `Adding {b} means moving {b} to the right.` | `Menambahkan {b} berarti bergerak {b} satuan ke kanan.` |
| `explainAddNegative(b, n)` (op +, b < 0) | `Adding {b} means moving {n} to the left.` | `Menambahkan {b} berarti bergerak {n} satuan ke kiri.` |
| `explainSubtractPositive(b)` (op −, b > 0) | `Subtracting {b} means moving {b} to the left.` | `Mengurangkan {b} berarti bergerak {b} satuan ke kiri.` |
| `explainSubtractNegative(b, n)` (op −, b < 0) | `Subtracting {b} is the same as adding {n}: move {n} to the right.` | `Mengurangkan {b} sama dengan menambahkan {n}: bergerak {n} satuan ke kanan.` |
| `explainAddZero` (op +, b = 0) | `Adding 0 leaves the number where it is.` | `Menambahkan 0 membuat bilangannya tetap di tempat.` |
| `explainSubtractZero` (op −, b = 0) | `Subtracting 0 leaves the number where it is.` | `Mengurangkan 0 membuat bilangannya tetap di tempat.` |

Examples: `explainAddNegative('−4', '4')` → `Adding −4 means moving 4 to the left.`;
`explainSubtractNegative('−4', '4')` →
`Mengurangkan −4 sama dengan menambahkan 4: bergerak 4 satuan ke kanan.`

Slider spoken values in this mode are just the formatted number (`−3`), so they need no
string.

### 6.2 Fraction mode

| Key | English | Indonesian |
|---|---|---|
| `fractionsTitle` | `Simulation: fractions on the number line` | `Simulasi: pecahan pada garis bilangan` |
| `fractionsInstructions` | `Change the values to move the point.` | `Ubah nilainya untuk memindahkan titiknya.` |
| `partsPerWhole` | `Parts in each whole d` | `Bagian tiap satu utuh d` |
| `numberOfParts` | `Number of parts n` | `Banyak bagian n` |
| `partsPerWholeValue(d)` | d = 1: `1 part in each whole`; otherwise `{d} parts in each whole` | `{d} bagian tiap satu utuh` |
| `partsValue(n)` | n = 1: `1 part`; otherwise `{n} parts` (also `0 parts`) | `{n} bagian` |
| `recurring` | `recurring` | `berulang` |
| `steps(n, size)` | n = 1: `1 step of {size} from 0.`; n ≥ 2: `{n} steps of {size} from 0.` | `{n} langkah sebesar {size} dari 0.` |
| `noSteps` (n = 0) | `0 steps: the point stays at 0.` | `0 langkah: titiknya tetap di 0.` |
| `about(x)` | `about {x}` | `sekitar {x}` |

`{size}` in `steps` is `1/{d}`, or `1` when d = 1. Examples: `3 steps of 1/4 from 0.`,
`2 steps of 1 from 0.`, `1 langkah sebesar 1/3 dari 0.`

### 6.3 Accessible descriptions (SVG `aria-label`)

| Key | English | Indonesian |
|---|---|---|
| `integerDescription(a, move, r)` | `Number line from −20 to 20. Start at {a}, {move}, end at {r}.` | `Garis bilangan dari −20 sampai 20. Mulai di {a}, {move}, berakhir di {r}.` |
| `describeRight(n)` | `move {n} to the right` | `bergerak {n} satuan ke kanan` |
| `describeLeft(n)` | `move {n} to the left` | `bergerak {n} satuan ke kiri` |
| `describeStay` | `do not move` | `tidak bergerak` |
| `fractionDescription(d, n, value)` (d ≥ 2) | `Number line from 0 to 3, each whole split into {d} equal parts. The point is at {n}/{d}, which is {value}.` | `Garis bilangan dari 0 sampai 3, setiap satu utuh dibagi menjadi {d} bagian sama besar. Titiknya di {n}/{d}, yaitu {value}.` |
| `fractionDescriptionWholes(n, value)` (d = 1) | `Number line from 0 to 3, marked at every whole number. The point is at {n}/1, which is {value}.` | `Garis bilangan dari 0 sampai 3, ditandai di setiap bilangan bulat. Titiknya di {n}/1, yaitu {value}.` |

Full examples:

- Default integers (EN): `Number line from −20 to 20. Start at −3, move 5 to the right, end at 2.`
- Default integers (ID): `Garis bilangan dari −20 sampai 20. Mulai di −3, bergerak 5 satuan ke kanan, berakhir di 2.`
- b = 0 (EN): `Number line from −20 to 20. Start at −3, do not move, end at −3.`
- Default fractions (EN): `Number line from 0 to 3, each whole split into 4 equal parts. The point is at 3/4, which is 0.75.`
- 1/3 (ID): `Garis bilangan dari 0 sampai 3, setiap satu utuh dibagi menjadi 3 bagian sama besar. Titiknya di 1/3, yaitu sekitar 0,333.`
- 8/4 (EN): `… The point is at 8/4, which is 2.`

Interface text follows the page language (`lang` prop from the URL), also inside an English
lesson on `/id/`; the root carries `lang={lang}`.

---

## 7. Colours and sizes

Contrast is measured against the surface (`white` / `slate-950`); text inside the readout
panel against `slate-50` / `slate-900`. Every mark is at least 3:1, every text at least 4.5:1.

| Element | Light | Dark | Size | Contrast (light / dark) |
|---|---|---|---|---|
| Card border | `border-slate-200` | `border-slate-800` | 1 px, `rounded-2xl`, `p-4 sm:p-5` | (structure) |
| Title | `text-slate-900` | `text-white` | 16 px, `font-semibold` | 17.9 / 20.2 |
| Instruction | `text-slate-500` | `text-slate-400` | 14 px | 4.76 / 7.87 |
| Slider label / legend | `text-slate-700` | `text-slate-200` | 14 px, `font-medium` | 10.4 / 16.4 |
| Slider value | `text-slate-600` | `text-slate-300` | 14 px mono | 7.58 / 13.6 |
| Slider track/thumb | `accent-brand-600` | `accent-brand-400` | `h-6` (from `SimSlider`) | – |
| Segment, unselected | `text-slate-700`, border `slate-300`, hover `bg-slate-50` | `text-slate-200`, border `slate-700`, hover `bg-slate-800` | 48 × 44 px, `text-lg` mono | 10.4 / 16.4 |
| Segment, selected | `bg-brand-600 text-white` | `bg-brand-500 text-slate-950` | same | 5.17 / 5.48 |
| Reset | `border-slate-300 text-slate-700 hover:bg-slate-50` | `border-slate-700 text-slate-200 hover:bg-slate-800` | classes as in `UniformMotionSim` | 10.4 / 16.4 |
| Focus ring | `outline-brand-600` | `outline-brand-400` | 2 px, offset 2 px (global `:focus-visible`) | 5.17 / 7.93 |
| Axis | `stroke-slate-500` | `stroke-slate-400` | 2 px | 4.76 / 7.87 |
| Ticks (all) | `stroke-slate-500` | `stroke-slate-400` | 1 px (minor), 2 px (major, zero, wholes) | 4.76 / 7.87 |
| Tick labels, `start` | `text-slate-500` | `text-slate-400` | 12 px | 4.76 / 7.87 |
| Start marker (ring) | `fill-white stroke-slate-600` | `fill-slate-950 stroke-slate-300` | r 7, stroke 2 | 7.58 / 13.6 |
| Jump arc + arrowhead | `stroke-brand-600`, head `fill-brand-600` | `stroke-brand-500`, head `fill-brand-500` | stroke 2; head 8 × 8 | 5.17 / 5.48 |
| Fraction hops | `stroke-brand-600` | `stroke-brand-500` | stroke 2, height 4–12 | 5.17 / 5.48 |
| Result / fraction point | `fill-brand-600 stroke-white` | `fill-brand-500 stroke-slate-950` | r 5, stroke 2 (8 px dot + 2 px ring) | 5.17 / 5.48 |
| Jump label, fraction label | `text-brand-700` | `text-brand-300` | 12 px / 14 px mono, `font-medium` | 6.70 / 11.2 |
| Readout panel | `bg-slate-50` | `bg-slate-900` | `rounded-xl px-4 py-3` | – |
| Readout text | `text-slate-800` | `text-slate-100` | 14 px, 16 px from `sm` | 14.0 / 16.3 |
| Explanation / steps | `text-slate-600` | `text-slate-300` | 14 px | 7.24 / 12.0 |

Notes:

- Brand marks use `brand-500` in dark mode, matching `UniformMotionSim` and `LineChart`.
- The axis and ticks are one step darker than in `UniformMotionSim` (`slate-400` there):
  `slate-400` on white is 2.56:1, below the 3:1 minimum.
- Start vs result is told apart by shape (hollow ring vs filled dot), not only by colour.
- No other colours, gradients or shadows. Accent stays on the selected segment, the arrow,
  the hops, the point and its label.
- Font weights used: 400, 500, 600. Smallest text 12 px (tick labels, row labels).

---

## 8. Keyboard, screen readers, motion

- **Tab order** = DOM order = visual order (sections 2.1 and 3.1). No `tabindex` anywhere.
- **Focus**: the global `:focus-visible` ring on sliders and Reset; on the segmented control
  the ring is drawn on the visible segment via `peer-focus-visible` (section 2.3).
- **Live region**: the readout panel is `aria-live="polite"`, so a change announces the
  readout and the sentence under it. HTML labels around the line are `aria-hidden`; the SVG
  has `role="img"` and the description from section 6.3.
- **Motion**: nothing animates. The arc, the hops and the point redraw instantly on every
  change. An SVG path's shape cannot be animated with a CSS transition reliably, and moving
  only the dot would leave it out of step with the arrow. Instant updates also satisfy
  `prefers-reduced-motion` with no extra code. If motion is added later, use a `transform`
  transition of 150 ms ease-out on the point only, removed under
  `prefers-reduced-motion: reduce`.

## 9. Test hooks

| Selector | Element |
|---|---|
| `[data-simulation="number-line"]`, `[data-simulation="fraction-line"]` | root, with `lang` |
| `[data-readout]` | equation / fraction readout `p` |
| `[data-explanation]` | integer explanation `p` |
| `[data-steps]` | fraction steps caption `p` |
| `[data-jump]` | arrow group (absent when b = 0) |
| `[data-start-point]`, `[data-result-point]` | integer markers |
| `[data-point]` | fraction point |
| `getByLabel('Start number a')`, `getByLabel('Second number b')`, `getByLabel('Parts in each whole d')`, `getByLabel('Number of parts n')` | sliders |
| `getByRole('radio', { name: 'Add' })`, `getByRole('radio', { name: 'Subtract' })` | operation |
| `getByRole('button', { name: 'Reset' })` | reset |

Keyboard path for the Part C test "3 − (−4)": focus Start number, press End then
ArrowLeft 7 times (10 → 3); focus the `Add` radio (Tab from the slider) and press
ArrowRight (Subtract is checked); focus Second number, press Home then ArrowRight 6 times
(−10 → −4). Readout: `3 − (−4) = 7`.

---

## 10. Changes to the brief, with reasons

1. **Jump label reads `4 right →` / `← 4 left`, not `+5`.** The brief allowed either. A
   signed label is ambiguous for subtraction: in `3 − (−4)` the move is to the right, but the
   second number is −4. Words plus an arrow glyph say the direction without colour.
2. **Tick labels only at multiples of 5, on every width.** The brief allowed every integer
   on wide screens, but the card is never wider than about 665 px inside: integers are at
   most 15.7 px apart, and a label like `−18` needs about 24 px.
3. **The SVG is drawn at its real pixel width** (section 1.1) instead of a fixed `viewBox`.
   With 41 ticks or 36 steps, a scaled drawing makes 0.8 px ticks on phones and 17 px dots on
   desktop. Real pixels keep every mark at the size in section 7.
4. **Axis and ticks in `slate-500` / `slate-400`**, not the `slate-400` / `slate-600` of the
   uniform-motion track, to reach 3:1 against the card.
5. **Fraction steps drawn as small hops**, one per step of 1/d, not alternating shades.
   Alternating brand shades would need a light shade below 3:1 (`brand-300` on white is
   1.9:1). Hops stay countable at 7.7 px and echo the integer jump.
6. **Added a steps caption** under the fraction readout (`3 steps of 1/4 from 0.`). It states
   the first learning goal ("n/d means n steps of size 1/d from 0") in words, which the
   brief only showed in the picture.
7. **Fraction description says "split into 4 equal parts"**, not "split into quarters".
   Ordinal names would need 12 words per language, and Indonesian has no natural set of them
   for this sentence.
8. **The readout wraps only between parts** (`whitespace-nowrap` spans), so a mixed number
   such as `1 2/3` never breaks across lines at 375 px.
9. **No animation** (section 8).
10. **Indonesian word for "recurring" is `berulang`**, as Part C proposed.

## 11. Open questions

- Indonesian sentences use `satuan` ("bergerak 5 satuan ke kanan"), the usual wording for
  number-line moves in Indonesian textbooks; the English keeps "moving 5 to the right"
  from the brief. The short labels (`5 ke kanan →`) leave it out. A native reviewer may
  prefer `Mengurangi dengan −4` to the more formal `Mengurangkan −4`.
- The operation options show `+` and `−` but are named `Add` / `Subtract`. Speech-input
  users who say "click plus" may not match the name. Acceptable for symbols in my view;
  if the Leader disagrees, the segments can show `+ Add` / `− Subtract` (about 100 px each),
  which still fits the middle column at 640 px.
