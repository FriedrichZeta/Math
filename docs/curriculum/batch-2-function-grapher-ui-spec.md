# Batch 2: Function grapher, UI spec

Designer spec for `FunctionGrapherSim` and its first preset, `proportion-grapher` (Part B of
`batch-2-ratio-and-proportion.md`). The Coder builds from this file, and Playwright asserts
its strings verbatim. It follows the batch-1 number-line spec and the component as built
(`src/components/sims/NumberLineSim.tsx`).

Conventions in this file:

- `−` is U+2212, `≈` U+2248, `÷` U+00F7, `×` U+00D7. Spaces are plain U+0020.
- `{k}`, `{x}`, `{y}` are numbers formatted by `formatNumber` (Part C, step 4): trimmed,
  real minus, never `−0`, decimal comma in Indonesian.
- Sizes are CSS pixels. Colours are Tailwind classes, written `light / dark`.
- "Surface" means the card background: `white` / `slate-950`.

---

## 1. Shared structure (every preset)

Top to bottom, in the number-line card:

| # | Block | Classes / notes |
|---|---|---|
| 1 | Card (root) | `not-prose my-8 rounded-2xl border border-slate-200 p-4 sm:p-5 dark:border-slate-800`. Attributes: `data-simulation="{preset name}"`, `lang={lang}`. |
| 2 | Header | As the number line: `flex flex-wrap items-baseline justify-between gap-2`; title `font-semibold text-slate-900 dark:text-white`; instruction `text-sm text-slate-500 dark:text-slate-400`. |
| 3 | Controls grid | `mt-4 grid gap-4`. With 2–4 controls add `sm:grid-cols-2` (2 × 2 for four). With one control, no column class. A choice whose segments do not fit half the grid at 640 px (about 260 px) gets `sm:col-span-2`. The `proportion-grapher` segments fit. |
| 4 | Actions | `mt-4 flex gap-2`. Reset (secondary style, as the number line). Room for one more button: a secondary action goes to the **right** of Reset. A primary action such as Play goes to the **left**, in the primary style of `UniformMotionSim`. |
| 5 | Plot | `relative mt-5 h-60 sm:h-80` (240 px, then 320 px from 640 px). Contains one SVG drawn at real pixel size (section 4). |
| 6 | Trace slider | `mt-3`, a full-width `SimSlider` under the plot (section 3). |
| 7 | Legend (only with 2 or more curves) | `mt-2 flex flex-wrap gap-x-4 gap-y-1`, above the trace slider (section 5.1). Not shown in this preset. |
| 8 | Readout panel | `mt-4 rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-900`, `aria-live="polite"`. Up to three monospace lines and one sentence (section 7.2). |
| 9 | Table of values (optional) | `mt-4`, under the readout at **every** width (section 6). |

**Why the table sits under the readout and never beside the plot.** The card is at most
about 665 px wide inside. A side table would shrink the plot to about 400 px and push the
table into a narrow vertical layout. That would break the left-to-right reading
(x = 1, 2, 3 …) that the lesson's own tables use.

**Tab order** = visual order: choice (one stop) → slider(s) → Reset → trace slider. The plot
and the table are not focusable. The trace slider is the keyboard route to the plot.

**Controls that depend on a choice.** `preset.params(values)` lists the visible controls.
When the choice changes, the slider it swaps is a different element: key it by the param
`id` (`kDirect` / `kInverse`) and give each its own `useId()`. Each relationship keeps its
own value in state, so switching back restores it. Focus stays on the radio that was used.

---

## 2. Layout

Measured inner card widths (batch-1 spec §1.1): 309 px at 375, 550 px at 640, 662–665 px
at ≥ 1024. The plot fills the inner width.

### 2.1 At 375 px (one column)

```
┌─ card 343 ─────────────────────────────┐
│ Simulation: direct and inverse         │  header, wraps
│ proportion                             │
│ Choose a relationship and a constant,  │
│ then move the point.                   │
│                                        │
│ Relationship                           │  fieldset legend
│ ┌────────────────┬──────────────────┐  │  segmented radio group
│ │ Direct: y = kx │ Inverse: y = k/x │  │  (≈ 245 px, 44 px high)
│ └────────────────┴──────────────────┘  │
│                                        │
│ Constant k                           2 │  SimSlider (swapped by the choice)
│ ━━━━━━━━━━━━━━━━━━━━━━━━━●──────────── │
│ ┌───────┐                              │
│ │ Reset │                              │
│ └───────┘                              │
│   y                                    │  plot, 309 × 240
│ 25┼───────────────────────────┐        │
│ 20┤                    ╱      │        │
│ 15┤                ╱          │        │
│ 10┤            ╱              │        │
│  5┤        ●╱ ← trace (4, 8)  │        │
│  0└──╱─┴───┴───┴───┴───┴──────┘ x      │
│      2   4   6   8   10                │
│                                        │
│ Point x                              4 │  trace SimSlider, full width
│ ━━━━━━━━━━━━●───────────────────────── │
│ ┌────────────────────────────────────┐ │
│ │ y = 2x                             │ │  data-readout
│ │ Point: (4, 8)                      │ │  data-trace = "(4, 8)"
│ │ y ÷ x = 8 ÷ 4 = 2                  │ │  data-invariant
│ │ Direct proportion: y ÷ x is the    │ │  data-caption (sans)
│ │ same at every point.               │ │
│ └────────────────────────────────────┘ │
│ ┌────────────────────────────────────┐ │
│ │ Table of values for y = 2x         │ │  caption
│ │ x │  1 │  2 │  3 │ ▓4▓ │  5 │  6   │ │
│ │ y │  2 │  4 │  6 │ ▓8▓ │ 10 │ 12   │ │  x = 4 column highlighted
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```

(The plot sketch is schematic; the single `0` sits below-left of the origin, section 4.3.)

### 2.2 At ≥ 1024 px (two-column controls)

```
┌─ card ≈ 704 ───────────────────────────────────────────────────────────────┐
│ Simulation: direct and inverse proportion                                  │
│                         Choose a relationship and a constant, then move the point.│
│                                                                            │
│ Relationship                          Constant k                         2 │
│ ┌────────────────┬──────────────────┐ ━━━━━━━━━━━━━━━━━━━━━●────────────── │
│ │ Direct: y = kx │ Inverse: y = k/x │                                      │
│ └────────────────┴──────────────────┘                                      │
│ ┌───────┐                                                                  │
│ │ Reset │                                                                  │
│ └───────┘                                                                  │
│   y                                                                        │
│ 25┼──────────────────────────────────────────────────────────────┐         │
│   │  plot area 606 × 268                                         │         │
│  …│                                                              │         │
│  0└──────────────────────────────────────────────────────────────┘ x       │
│     2            4            6            8           10                  │
│ Point x                                                                  4 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━●─────────────────────────────────────────────── │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ y = 2x / Point: (4, 8) / y ÷ x = 8 ÷ 4 = 2 / caption (four lines)       │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
│ ┌────────────────────────────────────────────────────────────────────────┐ │
│ │ Table of values for y = 2x                                             │ │
│ │ x │   1   │   2   │   3   │  ▓4▓  │   5   │   6   │                    │ │
│ │ y │   2   │   4   │   6   │  ▓8▓  │  10   │  12   │                    │ │
│ └────────────────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────┘
```

At 640–1023 px: the same, with a 550-px plot that is 320 px high. The header's title and
instruction sit on one line when they fit (`flex-wrap`).

---

## 3. Controls (`proportion-grapher`)

| Control | Type | Visible label | Range / options | Default | Display at right | Spoken value | Keyboard |
|---|---|---|---|---|---|---|---|
| Relationship | native radio group in a `<fieldset>` (the number-line segment control) | legend `Relationship` | `Direct: y = kx`, `Inverse: y = k/x` | Direct | – | native checked state | One Tab stop on the checked option; ←/↑ and →/↓ move and select (wrapping); Space selects. |
| Constant k (direct) | `SimSlider` | `Constant k` | 0.5 to 2.5, step 0.5 | 2 | `{k}` (`2,5` in id) | `{k}` | ←/↓ −0.5, →/↑ +0.5, Home 0.5, End 2.5 |
| Constant k (inverse) | `SimSlider` (replaces the one above) | `Constant k` | 1 to 25, step 1 | 12 | `{k}` | `{k}` | ±1, Home 1, End 25 |
| Point x | trace `SimSlider` | `Point x` | 1 to 10, step 1 | 4 | `{x}` | `{x}` | ±1, Home 1, End 10 |
| Plot | pointer only | – | snaps to 1 … 10 | – | – | – | none (use Point x) |
| Reset | `<button type="button">` | `Reset` | – | – | – | – | Enter/Space. Restores Direct, k = 2 (direct), k = 12 (inverse), x = 4. Focus stays on Reset. |

**Segment labels are the accessible names.** As decided for the number line in batch 1, each
radio's accessible name is exactly its visible text: `Direct: y = kx` and
`Inverse: y = k/x` (Indonesian: `Senilai: y = kx`, `Berbalik: y = k/x`). There is no
`sr-only` text. The segment class is the number-line class as built:
`flex h-11 items-center justify-center rounded-md px-3 text-sm font-medium whitespace-nowrap …`.
Measured in Inter 14 px, the group is about 245 px (English) and 255 px (Indonesian) wide.
That fits 309 px at 375, and the 267-px half column at 640.

**Pointer on the plot.** On the SVG:

- `pointerdown`: call `setPointerCapture` and set the trace;
- `pointermove`: set the trace while the pointer is captured;
- `pointerup` / `pointercancel`: release.

The value is `x.invert(px)`, clamped to the trace range and snapped to the step:
`min + round((v − min) / step) × step`. Hovering without pressing does nothing. The SVG has
`touch-pan-y select-none cursor-pointer`. A vertical swipe scrolls the page, because the
browser cancels the pointer; a horizontal drag moves the point. Clicking near x = 8 sets
Point x to 8.

---

## 4. Drawing rules

### 4.1 Size, no layout shift

- The plot `div` has a fixed CSS height: `h-60 sm:h-80`.
- Measure **width and height** with the shared figure hook. Extend `useFigureWidth` in
  `shared.tsx` to return `contentRect.height` as well; the number line ignores it.
  Defaults before measurement: 640 × 320.
- `<svg viewBox="0 0 {W} {H}" class="absolute inset-0 block h-full w-full touch-pan-y select-none cursor-pointer" role="img" aria-label={description}>`.
  The box height comes from CSS, so measuring never moves the page. Before measurement, the
  default drawing is scaled to fit (default `preserveAspectRatio`).

| | 375 px | 640 px | ≥ 1024 px |
|---|---|---|---|
| SVG `W × H` | 309 × 240 | 550 × 320 | 662 × 320 |
| Plot area (inside margins) | 253 × 188 | 494 × 268 | 606 × 268 |
| x: px per unit (0 to 10) | 25.3 | 49.4 | 60.6 |
| y: px per unit (0 to 25) | 7.5 | 10.7 | 10.7 |

### 4.2 Margins (the same for every preset)

`top 24, right 20, bottom 28, left 36`. Plot area: `plotLeft = 36`,
`plotRight = W − 20`, `plotTop = 24`, `plotBottom = H − 28`.

- The left margin holds y tick labels up to 4 characters (`−10`, `3π/2`).
- The bottom margin holds x tick labels (baseline 18 px under the x-axis).
- The top margin holds the `y` name; the right margin holds the `x` name.

Scales: `createScale([xMin, xMax], [plotLeft, plotRight])` and
`createScale([yMin, yMax], [plotBottom, plotTop])`.

### 4.3 Axes, gridlines, tick labels, axis names

Where the axes go (one rule covers both cases):

- **Horizontal axis** at `y = 0` if 0 is within the y-range, otherwise at `plotBottom`.
- **Vertical axis** at `x = 0` if 0 is within the x-range, otherwise at `plotLeft`.

The `proportion-grapher` preset has the origin at the bottom-left corner. Chapter-5 presets
(−10 to 10) have the axes cross in the middle.

| Element | Rule |
|---|---|
| Gridlines | One per tick value, across the whole plot area, 1 px. Snap to half pixels (`Math.round(px) + 0.5`) so they are crisp. `stroke-slate-200 dark:stroke-slate-800`. They are quiet on purpose and are not data marks. |
| Axes | 2 px, `stroke-slate-500 dark:stroke-slate-400`, across the plot area at the positions above. Drawn **after** the curves (section 4.6). No arrowheads and no tick marks; gridlines mark the ticks. |
| x tick labels | SVG `<text>`, `text-anchor="middle"`, baseline at `axisY + 18`, `text-xs fill-slate-500 dark:fill-slate-400`. |
| y tick labels | `text-anchor="end"`, at `axisX − 8`, `dy="0.32em"`, same classes. |
| Origin `0` | When both axes pass through the origin, draw **one** `0` at (`axisX − 8`, `axisY + 18`), `text-anchor="end"`, and skip the 0 label on both axes. In this preset that `0` sits in the bottom-left corner of the margins. |
| Labels inside the plot | Middle-origin presets: tick labels fall inside the plot. They get a surface halo so gridlines do not cut them: `stroke-white dark:stroke-slate-950`, `stroke-width 3`, `[paint-order:stroke]`. |
| Axis names | Italic serif, as in KaTeX: `font-serif italic text-sm fill-slate-600 dark:fill-slate-300`. `x` at (`plotRight + 8`, `axisY`), `text-anchor="start"`, `dy="0.32em"`: just past the right end of the horizontal axis. `y` at (`axisX`, `plotTop − 10`), `text-anchor="middle"`: just above the top end of the vertical axis. The same rule holds for both axis positions. |
| Label thinning | If two neighbouring tick labels on an axis would be closer than (`label width + 8 px`), estimated as `7 px × characters` for x, show every second label, keeping 0 and the ends. Gridlines stay at every tick. The proportion ticks never need it: the x labels are 50 px apart at 375. |

Middle-origin sketch (chapter 5, −10 to 10, for reference):

```
                 y
        ┌────────┼────────┐
       5┤        │        │
        ├────────┼────────┤ x
      −5┤   −5  0│   5    │
        └────────┼────────┘
```

### 4.4 Curves and gaps

- One `<path>` per segment from `sampleSegments` (about one sample per 2 px of plot
  width). Attributes: `data-curve="{curve id}"`, `data-role="primary" | "secondary"`.
- Primary curve: `stroke-brand-600 dark:stroke-brand-500`, 3 px, `fill="none"`,
  `stroke-linecap="round" stroke-linejoin="round"`.
- All curves sit in one `<g data-curves clip-path="url(#{clipId})">`, where `clipId` comes
  from `useId()`. The clip rectangle is exactly the plot area:
  `<rect data-plot-area x={plotLeft} y={plotTop} width={plotW} height={plotH}>` inside
  `<clipPath>`.
- **Gaps.** Nothing is drawn between segments. A gap is simply the end of one path and the
  start of the next.
- **Leaving the plot.** A curve leaves through the plot edge it crosses, because the sampler
  keeps points up to one plot-height beyond the edge and the clip cuts them there. For this
  to look right, a segment must not *end* inside the plot next to a dropped sample. See
  change 4 in section 12 (edge refinement); without it, `y = 1/x` at 375 px would start in
  mid-air at about (0.08, 12.5), 2 px from the y-axis, instead of leaving through the top.
- **Inverse at x = 0.** `y = k/x` is undefined at 0. The sampler drops x = 0. The curve
  enters through the **top edge** at `x = k/25`:
  - k = 12: 0.48, so 12 px from the y-axis at 375 and 29 px at 1024;
  - k = 25: 1;
  - k = 1: 0.04, so 1 px at 375 and 2.4 px at 1024. For k = 1 the curve hugs the y-axis
    near the top. That is the true graph. The axis is drawn over the curve, so the two never
    look merged into one line.

  The curve never reaches the x-axis (y = k/10 ≥ 0.1 at the right edge).

### 4.5 Trace point and guides

- **Guides** (`<g data-trace-guides>`): dashed lines from the point to each axis, a vertical
  one to `axisY` and a horizontal one to `axisX`. 1 px, `stroke-dasharray="3 3"`,
  `stroke-slate-500 dark:stroke-slate-400`. Not clipped.
- **Point** (`data-trace-point`): circle at the trace, `r = 5`, `stroke-width 2`,
  `fill-brand-600 stroke-white dark:fill-brand-500 dark:stroke-slate-950`. This is the
  number-line point. Not clipped: at (1, 25) or (10, 25) it overhangs the plot edge by
  6 px into the margin, and stays fully visible.
- No coordinate label on the plot: the readout directly below says `Point: (4, 8)`, and an
  on-plot label would collide with the curve at 375 px.

### 4.6 Draw order

1. gridlines
2. shaded region (extension)
3. reference lines (extension)
4. curves (clipped)
5. axes
6. tick labels, the origin `0`, axis names
7. trace guides
8. marked points (extension)
9. trace point
10. marked-point labels (extension)

---

## 5. Extension points (look only; built later)

### 5.1 Second curve

- `data-role="secondary"`: 3 px, `stroke-dasharray="8 5"`, `stroke-slate-700 dark:stroke-slate-300`
  (10.4:1 / 13.6:1). It differs from the primary curve in dash pattern **and** lightness,
  not only in hue. It is clipped like the primary.
- The trace point stays on the primary curve.
- **Legend**, not direct labels: an HTML row under the plot (block 7) with one item per
  curve. Each item is `inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200`:
  a 24 × 8 px inline SVG swatch with the same stroke, dash and colour as the curve, then the
  curve's name from the preset, e.g. `y = f(x)` and `y = f⁻¹(x)`. A legend needs no
  collision logic and stays readable at 375 px. Direct labels would fight the trace point
  and each other near intersections.

### 5.2 Reference lines (y = x, asymptotes)

- Full width or height of the plot, clipped. 1 px, `stroke-dasharray="6 4"`,
  `stroke-slate-500 dark:stroke-slate-400` (4.76:1 / 7.87:1). They are quieter than curves
  (3 px, brand) and axes (2 px, solid).
- An optional label from the preset (e.g. `y = x`, `x = 2`) is placed inside the plot, 4 px
  from the line's top or right end: `text-xs fill-slate-500 dark:fill-slate-400`, surface
  halo.

### 5.3 Marked points (intercepts, vertex, intersections)

- Marker: hollow circle, `r = 4`, stroke 2, `fill-white stroke-slate-700 dark:fill-slate-950 dark:stroke-slate-200`.
  It differs from the trace point (filled, brand) in fill and colour.
- Label (`text-xs font-medium fill-slate-700 dark:fill-slate-200`, surface halo), e.g.
  `(2, 0)` or a preset string such as `vertex (1, −4)`.
- Placement: try in order above-right (+8, −8), above-left, below-right, below-left. Take the
  first whose box:
  - stays inside the plot area;
  - does not overlap the trace point's box (point ± 12 px);
  - does not overlap a label already placed.

  If none fits, use above-right.
- Hooks: `data-marked-point="{id}"`.

### 5.4 Gaps, holes and jumps

- **Asymptote / undefined value:** segments end; nothing joins them (section 4.4). A
  vertical asymptote may also be shown as a reference line (5.2) if the preset lists it.
- **Removable hole** (e.g. `(x² − 1)/(x − 1)` at x = 1): an open circle on the curve, `r = 4`,
  stroke 2 in the curve's colour, filled with the surface.
- **Jump with defined endpoint:** the endpoint the function takes is a filled circle `r = 4`
  in the curve's colour; the other end is an open circle, as on an inequality number line.

### 5.5 Equal scales

When `equalScale` is set, one unit has the same length on both axes:

- Take the box the preset asks for (x-range and y-range).
- `unit = min(plotW / xSpan, plotH / ySpan)`.
- Widen the **other** range symmetrically about its centre until it fills its side
  (`span = plotSize / unit`).
- The plot height stays as in CSS (240 / 320): equal scale never changes the layout.
- The preset's whole box is always visible. Ticks come from the preset's list, which should
  cover a generous range (e.g. −20 to 20); only the ones inside the widened range are drawn.

Example, a −10 to 10 box on both axes:

| Width | Plot area | 1 unit | x-range | y-range |
|---|---|---|---|---|
| 375 px | 253 × 188 | 9.4 px | widened to about −13.5 to 13.5 | −10 to 10 |
| ≥ 1024 px | 606 × 268 | 13.4 px | about −22.6 to 22.6 | −10 to 10 |

### 5.6 Text tick labels

Ticks are always `{ value, label }` pairs from the preset; the component never formats tick
values itself. Labels such as `π/2`, `π`, `3π/2`, `−π` use the same classes as numbers.
The thinning rule (4.3) uses the label's character count.

### 5.7 Shaded region

- One fill rule: the area between the curve and the horizontal axis (or `plotBottom`),
  from `a` to `b`. Fill `fill-brand-600/15 dark:fill-brand-500/25`, no stroke, clipped,
  drawn under the curves. This is the `LineChart` shade.
- The boundaries x = a and x = b are drawn as 1 px solid
  `stroke-brand-600 dark:stroke-brand-500` lines from the axis to the curve, so the region's
  edges do not rely on the fill's low contrast.
- Hook: `data-region`.

---

## 6. Table of values

```
┌──────────────────────────────────────┐  rounded-xl border (L1 surface)
│ Table of values for y = 12/x         │  <caption>
├────┬─────┬─────┬─────┬─────┬─────┬───┤
│ x  │  1  │  2  │  3  │ ▓4▓ │  5  │ 6 │  x row: slate-50 background
├────┼─────┼─────┼─────┼─────┼─────┼───┤
│ y  │ 12  │  6  │  4  │ ▓3▓ │ 2.4 │ 2 │
└────┴─────┴─────┴─────┴─────┴─────┴───┘
```

| Part | Markup and classes |
|---|---|
| Wrapper | `<div class="mt-4 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">` |
| Table | `<table data-table class="w-full table-fixed border-collapse text-sm tabular-nums">` |
| Caption | `<caption class="caption-top px-3 pt-2 pb-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200">` with `tableCaption(formula)`. |
| Rows | `<tr data-row="x">` then `<tr data-row="y">`. Each row has a `border-t border-slate-200 dark:border-slate-800` hairline. The x row has `bg-slate-50 dark:bg-slate-900`. |
| Row header | `<th scope="row" class="w-6 py-2 text-center font-serif italic font-normal text-slate-700 dark:text-slate-200">` with `x` / `y`. |
| Cells | `<td class="px-0 py-2 text-center text-slate-800 dark:text-slate-100">`. No vertical borders. |
| Current column | When trace x is one of the table's xs (here x ≤ 6), both cells of that column get `data-current` and `bg-brand-50 font-semibold text-brand-800 dark:bg-brand-950 dark:text-brand-200`. Weight and background mark it, not hue alone. Otherwise no column is marked. |

**Fit at 375 px.** The table is 309 px wide. The row header is 24 px, so each of the 6 columns
is 47 px. The widest cell, `≈ 8.33`, measures 43.8 px in Inter 14 px (about 39–41 px in
Roboto or SF), so it fits on one line with `px-0`. If a font is wider, the cell may wrap at
the space after `≈` (normal wrapping). It must never overflow or scroll. The text content
stays `≈ 8.33`.

The table is **not** in the live region. It changes with k, and reading 12 cells on every
step would drown the readout.

---

## 7. Readout formats and strings

### 7.1 Formats (`proportion-grapher`)

Let `sep` be `,` (en) or `;` (id).

| Line | Direct (`y = kx`) | Inverse (`y = k/x`) |
|---|---|---|
| `data-readout` (formula) | `y = {k}x`; when k = 1, `y = x` | `y = {k}/x` (k = 1 gives `y = 1/x`) |
| `data-trace` | `({x}{sep} {y})` | `({x}{sep} {yTrace})` |
| `data-invariant` | `y ÷ x = {y} ÷ {x} = {k}` | `x × y = {x} × {yExact} = {k}` |
| `data-caption` | `captionDirect` | `captionInverse` |

- `{y}` for direct is always exact (a multiple of 0.5).
- For inverse, let `[p, q] = simplify(k, x)` and let `y = k/x` be formatted by `formatNumber`.
  - If `y` is exact (at most 2 decimal places): `yTrace = yExact = {y}`.
  - Otherwise: `yTrace = {p}/{q} ≈ {y}` and `yExact = {p}/{q}`. `{y}` is the 2-dp text.
- Table cells: exact → `{y}`; otherwise `≈ {y}`. The table never shows fractions.

The trace line is rendered as
`<p class="…mono…"><span>{tracePrefix}</span> <span data-trace>(4, 8)</span></p>`. The
prefix (`Point:` / `Titik:`) is outside `data-trace`, so `data-trace` holds exactly the
coordinates.

| Case | `data-readout` | `data-trace` | `data-invariant` |
|---|---|---|---|
| Direct, k = 2, x = 4 | `y = 2x` | `(4, 8)` | `y ÷ x = 8 ÷ 4 = 2` |
| Direct, k = 1, x = 4 | `y = x` | `(4, 4)` | `y ÷ x = 4 ÷ 4 = 1` |
| Direct, k = 2.5, x = 3 | `y = 2.5x` | `(3, 7.5)` | `y ÷ x = 7.5 ÷ 3 = 2.5` |
| Direct, k = 2.5, x = 3 (id) | `y = 2,5x` | `(3; 7,5)` | `y ÷ x = 7,5 ÷ 3 = 2,5` |
| Inverse, k = 12, x = 4 | `y = 12/x` | `(4, 3)` | `x × y = 4 × 3 = 12` |
| Inverse, k = 12, x = 7 | `y = 12/x` | `(7, 12/7 ≈ 1.71)` | `x × y = 7 × 12/7 = 12` |
| Inverse, k = 12, x = 9 | `y = 12/x` | `(9, 4/3 ≈ 1.33)` | `x × y = 9 × 4/3 = 12` |
| Inverse, k = 12, x = 5 (id) | `y = 12/x` | `(5; 2,4)` | `x × y = 5 × 2,4 = 12` |
| Inverse, k = 12, x = 7 (id) | `y = 12/x` | `(7; 12/7 ≈ 1,71)` | `x × y = 7 × 12/7 = 12` |

Readout classes: the three mono lines use the number line's `READOUT` class
(`font-mono text-sm text-slate-800 tabular-nums sm:text-base dark:text-slate-100`); lines 2
and 3 add `mt-1`. The caption uses `CAPTION` (`mt-1 text-sm text-slate-600 dark:text-slate-300`).
The longest line at 375 px, `Titik: (7; 12/7 ≈ 1,71)`, is 23 characters, about 195 px:
no wrap.

### 7.2 Strings: shared (`grapher`)

| Key | English | Indonesian |
|---|---|---|
| `reset` | `Reset` | `Atur ulang` |
| `traceLabel` | `Point x` | `Titik x` |
| `tracePrefix` | `Point:` | `Titik:` |
| `tableCaption(formula)` | `Table of values for {formula}` | `Tabel nilai untuk {formula}` |
| `axisX` | `x` | `x` |
| `axisY` | `y` | `y` |

The table's row headers use `axisX` / `axisY`. A later preset with other variables (t, v)
overrides them in its own section.

### 7.3 Strings: `grapher.proportion`

| Key | English | Indonesian |
|---|---|---|
| `title` | `Simulation: direct and inverse proportion` | `Simulasi: perbandingan senilai dan berbalik nilai` |
| `instructions` | `Choose a relationship and a constant, then move the point.` | `Pilih jenis perbandingan dan konstantanya, lalu geser titiknya.` |
| `relationship` | `Relationship` | `Jenis perbandingan` |
| `direct` | `Direct: y = kx` | `Senilai: y = kx` |
| `inverse` | `Inverse: y = k/x` | `Berbalik: y = k/x` |
| `constant` | `Constant k` | `Konstanta k` |
| `captionDirect` | `Direct proportion: y ÷ x is the same at every point.` | `Perbandingan senilai: y ÷ x sama di setiap titik.` |
| `captionInverse` | `Inverse proportion: x × y is the same at every point.` | `Perbandingan berbalik nilai: x × y sama di setiap titik.` |
| `descriptionDirect(formula, point)` | `Graph of {formula} for x from 0 to 10: a straight line through the origin. The point is at {point}.` | `Grafik {formula} untuk x dari 0 sampai 10: garis lurus yang melalui titik asal. Titiknya di {point}.` |
| `descriptionInverse(formula, point)` | `Graph of {formula} for x from 0 to 10: a curve that falls steeply and then levels off, never touching the axes. The point is at {point}.` | `Grafik {formula} untuk x dari 0 sampai 10: kurva yang turun tajam lalu melandai, tanpa pernah menyentuh sumbu. Titiknya di {point}.` |

`{formula}` is the `data-readout` text and `{point}` the `data-trace` text. Examples:

- `Graph of y = 2x for x from 0 to 10: a straight line through the origin. The point is at (4, 8).`
- `Grafik y = 12/x untuk x dari 0 sampai 10: kurva yang turun tajam lalu melandai, tanpa pernah menyentuh sumbu. Titiknya di (7; 12/7 ≈ 1,71).`

Tick labels come from the preset: x `0, 2, 4, 6, 8, 10`; y `0, 5, 10, 15, 20, 25`. They are
the same in both languages, and the two `0`s merge into one (4.3).

"Senilai" and "berbalik nilai" are the standard Indonesian school terms for direct and
inverse proportion. The segment uses the short `Berbalik` so that the group fits a half
column at 640 px; the caption and title use the full term.

---

## 8. States (`proportion-grapher`)

| State | How | readout / trace / invariant | Table y row (current column) | Picture |
|---|---|---|---|---|
| Default | load | `y = 2x` / `(4, 8)` / `y ÷ x = 8 ÷ 4 = 2` | 2, 4, 6, 8, 10, 12 (x = 4) | Line from the origin to (10, 20); point at (4, 8). |
| k = 2.5 direct | k slider End | `y = 2.5x` / `(4, 10)` / `y ÷ x = 10 ÷ 4 = 2.5` | 2.5, 5, 7.5, 10, 12.5, 15 (x = 4) | Line ends at the top-right corner (10, 25). |
| k = 0.5 direct | k slider Home | `y = 0.5x` / `(4, 2)` / `y ÷ x = 2 ÷ 4 = 0.5` | 0.5, 1, 1.5, 2, 2.5, 3 (x = 4) | Shallow line to (10, 5). Near the origin it runs under the x-axis stroke for a few px, as it should. |
| k = 1 direct | | `y = x` / `(4, 4)` / `y ÷ x = 4 ÷ 4 = 1` | 1, 2, 3, 4, 5, 6 | |
| x = 1 direct | Point x Home | `y = 2x` / `(1, 2)` / `y ÷ x = 2 ÷ 1 = 2` | x = 1 highlighted | |
| x = 10 direct | Point x End | `y = 2x` / `(10, 20)` / `y ÷ x = 20 ÷ 10 = 2` | none highlighted | Point on the right edge. With k = 2.5 the point is at the top-right corner, overhanging into the margins, fully visible. |
| Inverse default | choose Inverse | `y = 12/x` / `(4, 3)` / `x × y = 4 × 3 = 12` | 12, 6, 4, 3, 2.4, 2 (x = 4) | One segment; enters through the top at x = 0.48, ends at (10, 1.2). |
| Inverse, x = 7 | Point x to 7 | `y = 12/x` / `(7, 12/7 ≈ 1.71)` / `x × y = 7 × 12/7 = 12` | none highlighted | |
| Inverse, x = 1 | Point x Home | `(1, 12)` / `x × y = 1 × 12 = 12` | x = 1 | |
| Inverse, x = 10 | Point x End | `(10, 1.2)` / `x × y = 10 × 1.2 = 12` | none | |
| k = 25 inverse | k slider End | `y = 25/x` / `(4, 6.25)` / `x × y = 4 × 6.25 = 25` | 25, 12.5, ≈ 8.33, 6.25, 5, ≈ 4.17 (x = 4) | Enters through the top at x = 1. With x = 1 the point is at (1, 25) on the top edge. With x = 3: `(3, 25/3 ≈ 8.33)`, `x × y = 3 × 25/3 = 25`. |
| k = 1 inverse | k slider Home | `y = 1/x` / `(4, 0.25)` / `x × y = 4 × 0.25 = 1` | 1, 0.5, ≈ 0.33, 0.25, 0.2, ≈ 0.17 | Hugs the y-axis near the top (enters at x = 0.04) and stays just above the x-axis. Needs the edge refinement (change 4) to reach the top. |
| Remembered k | Inverse, k → 20; choose Direct; choose Inverse | Direct shows `y = 2x`; back to Inverse shows `y = 20/x` | | Each slider keeps its own value. |
| Pointer | click the plot near x = 8 | trace x = 8, e.g. `(8, 16)` | none highlighted | Point x slider shows 8. |
| Drag | press and drag horizontally | trace follows, snapping to whole numbers | | A vertical swipe scrolls the page instead. |
| Reset | from any state | Direct, k = 2 (direct), k = 12 (inverse), x = 4 | default | Default picture. After Reset, choosing Inverse shows `y = 12/x`. |

---

## 9. Colours and sizes

Contrast is measured against the surface (white / slate-950); readout text is measured
against slate-50 / slate-900; table highlight text against its own background. Marks are at
least 3:1, text at least 4.5:1.

| Element | Light | Dark | Size | Contrast (light / dark) |
|---|---|---|---|---|
| Card, header, sliders, segments, Reset, focus ring | as the number line (batch-1 spec §7, and the built component) | | | |
| Gridlines | `stroke-slate-200` | `stroke-slate-800` | 1 px | 1.23 / 1.38 (quiet on purpose; not data) |
| Axes | `stroke-slate-500` | `stroke-slate-400` | 2 px | 4.76 / 7.87 |
| Tick labels, origin `0` | `fill-slate-500` | `fill-slate-400` | 12 px | 4.76 / 7.87 |
| Axis names `x`, `y` | `fill-slate-600` | `fill-slate-300` | 14 px italic serif | 7.58 / 13.6 |
| Primary curve | `stroke-brand-600` | `stroke-brand-500` | 3 px, round caps | 5.17 / 5.48 |
| Trace guides | `stroke-slate-500` | `stroke-slate-400` | 1 px, dash 3 3 | 4.76 / 7.87 |
| Trace point | `fill-brand-600 stroke-white` | `fill-brand-500 stroke-slate-950` | r 5, ring 2 | 5.17 / 5.48 |
| Secondary curve (ext.) | `stroke-slate-700` | `stroke-slate-300` | 3 px, dash 8 5 | 10.4 / 13.6 |
| Reference line (ext.) | `stroke-slate-500` | `stroke-slate-400` | 1 px, dash 6 4 | 4.76 / 7.87 |
| Marked point (ext.) | `fill-white stroke-slate-700` | `fill-slate-950 stroke-slate-200` | r 4, stroke 2 | 10.4 / 16.4 |
| Marked-point label (ext.) | `fill-slate-700` | `fill-slate-200` | 12 px medium, halo | 10.4 / 16.4 |
| Shaded region (ext.) | `fill-brand-600/15` | `fill-brand-500/25` | edges 1 px brand | (area; edges 5.17 / 5.48) |
| Readout lines | `text-slate-800` | `text-slate-100` | 14 px mono, 16 px from `sm` | 14.0 / 16.3 |
| Caption | `text-slate-600` | `text-slate-300` | 14 px | 7.24 / 12.0 |
| Table border, hairlines | `border-slate-200` | `border-slate-800` | 1 px | (structure) |
| Table caption, row headers | `text-slate-700` | `text-slate-200` | 14 px | 10.4 / 16.4 |
| Table x row background | `bg-slate-50` | `bg-slate-900` | | |
| Table cells | `text-slate-800` | `text-slate-100` | 14 px, tabular | 14.6 / 18.4 |
| Current column | `bg-brand-50 text-brand-800 font-semibold` | `bg-brand-950 text-brand-200 font-semibold` | | 8.01 / 10.3 |

Weights: 400, 500, 600 only. Smallest text: 12 px (tick labels). No new colours, gradients or
shadows.

---

## 10. Keyboard, screen readers, motion

- **Keyboard:** see section 3. Focus rings are the global `:focus-visible` ring; on segments
  they come from `peer-focus-visible`, as on the number line. Everything the pointer does on
  the plot, the Point x slider does by keyboard.
- **Screen readers:**
  - The SVG is `role="img"` with `descriptionDirect` / `descriptionInverse` as its
    `aria-label`. Its text children (tick labels) are covered by that name.
  - The readout panel is `aria-live="polite"`. It speaks the formula, the trace (with its
    prefix), the invariant and the caption.
  - The table is a real `<table>` with `<caption>` and `th scope="row"`.
  - The relationship group is named by its legend, and each radio by its visible text.
- **Motion:** none. Curves and the point redraw instantly, during drags too. Nothing needs a
  `prefers-reduced-motion` rule.

---

## 11. Test hooks

| Selector | Element |
|---|---|
| `[data-simulation="proportion-grapher"]` | root, with `lang` |
| `svg[role="img"]` inside the root | the plot |
| `[data-plot-area]` | the clip rectangle (plot area) |
| `[data-curves]` | the clipped group; every curve path is inside it |
| `path[data-curve="direct"]`, `path[data-curve="inverse"]` | one path per segment; count = number of segments (inverse default: exactly 1) |
| `[data-trace-point]`, `[data-trace-guides]` | trace point and its guides |
| `[data-readout]`, `[data-trace]`, `[data-invariant]`, `[data-caption]` | readout lines |
| `[data-table]`, `tr[data-row="y"] td`, `td[data-current]` | table, y cells, current column (2 cells, or none) |
| `getByRole('radio', { name: 'Direct: y = kx', exact: true })`, `getByRole('radio', { name: 'Inverse: y = k/x', exact: true })` | relationship |
| `getByLabel('Constant k')`, `getByLabel('Point x')` | sliders |
| `getByRole('button', { name: 'Reset' })` | reset (enabled once hydrated) |

Indonesian equivalents: `Senilai: y = kx`, `Berbalik: y = k/x`, `Konstanta k`, `Titik x`,
`Atur ulang`.

"Stays inside the clip box": check that every `path[data-curve]` is a descendant of
`[data-curves]` and that its `clip-path` references the `clipPath` holding
`[data-plot-area]`. A path's own bounding box is unclipped and does extend above the plot,
because the sampler keeps points up to one plot-height beyond the edge.

---

## 12. Changes to the brief, with reasons

1. **File name.** The coordinator asked for `batch-2-function-grapher-ui-spec.md`; Part B
   says `batch-2-grapher-ui-spec.md`. I used the coordinator's name; the Leader may want to
   update Part B.
2. **Segment text is the accessible name:** `Direct: y = kx` / `Inverse: y = k/x`, not the
   names `Direct` / `Inverse` proposed in the table. This follows the batch-1 decision
   (accessible name = visible text) and makes tests use the exact names in section 11. The
   colon keeps "Direct y = kx" from reading as one phrase.
3. **Indonesian terms:** `senilai` / `berbalik nilai`, the school terms, with `Berbalik`
   alone on the segment so the group fits at 640 px.
4. **Sampler edge refinement (a Part C change, needed for the picture).** When a segment's
   first or last kept sample lies *strictly* inside `(yMin, yMax)` and its neighbour was
   dropped, bisect between them (up to 30 steps) for a finite x whose y is outside
   `[yMin, yMax]`, and add that point as the segment's new end. Without it, `y = 1/x`
   (k = 1, in range) starts at about (0.08, 12.5) at 375 px: half-way up the plot, next to
   the y-axis. The curve then looks like it stops instead of leaving through the top. The
   four sampler cases in Part C keep their results: their end points are on or beyond the
   edges, so nothing is refined.
5. **No coordinate label on the plot.** The trace is read from the readout line
   `Point: (4, 8)` right under the plot. A floating label collides with the curve at 375 px.
6. **Trace prefix outside `data-trace`**, so the hook keeps the exact `(4, 8)` form from the
   brief while sighted readers get the word `Point:`.
7. **Axes drawn over the curves**, so a curve that hugs an axis (k = 1 inverse; k = 0.5
   direct near the origin) never looks like it merges with it.
8. **One `0` at the origin** instead of two overlapping labels.
9. **Legend instead of direct labels** for a second curve: no collision logic, and readable
   at 375 px.
10. **The plot height is fixed in CSS** (240 / 320 px), and the SVG is measured in both
    directions. Equal scale widens a range; it never changes the height.

## 13. Open questions

- The current-column highlight shows only for x ≤ 6, as the brief says. Should the table
  instead show the 6 xs nearest the trace? I kept the brief's fixed 1–6, because the
  lesson's lead-in compares the columns x = 2 and x = 4.
- At k = 1 (inverse) the curve enters 1–2 px from the y-axis. That is correct, but the Leader
  may prefer a minimum k of 2 so that the "never touches the axes" message is clearer at a
  glance.
