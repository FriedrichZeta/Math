# Mathematics roadmap: arithmetic to introductory calculus

Status: batch 1 (arithmetic) built. Updated for batch 2: chapter 2 now has three lessons, and the
function grapher is first built in chapter 2. Binding design:
`docs/superpowers/specs/2026-12-14-math-curriculum-design.md`.

The path has **11 chapters and 50 lessons** for students aged 15–18. It is written in English
first and built **one chapter per batch**, with a check-in after each one. Lesson ids have the
form `mathematics/<chapter>/<lesson>`. In the tables, prerequisites inside the same chapter
give only the lesson slug, and prerequisites in other chapters give `<chapter>/<lesson>`.

**About prerequisites.** The user decided there will be no `prerequisites` field. The
prerequisites below are for planning. Each lesson names them in its text, as a
"Before you start" line with links (from batch 2 on).

**Levels.** Chapters 1–4 are `basic`. Most lessons from chapter 6 on are `intermediate`.

**Code and interactive parts.** "JS" and "Py" are runnable blocks (`run`) or auto-checked
blocks (`exercise`). Interactive parts are listed by their planned simulation names; see the
list further down.

## Where the existing lesson fits

`mathematics/algebra/linear-equations` keeps its id and its file. It becomes **lesson 3 of
chapter 4 (Algebra)**, after "Algebraic Expressions" and "Expanding Brackets". This fits:
its examples expand brackets and clear fractions, which chapters 1 and 4 teach first. The
`algebra` chapter's `order` changes from 1 to 4, and the lesson's `order` changes from 1 to 3
once lessons 4.1 and 4.2 exist. Until then it stays `order: 1`.

## Chapter overview

| Order | Chapter slug | Title | Description | Lessons |
|---|---|---|---|---|
| 1 | `arithmetic` | Arithmetic | Negative numbers, order of operations, factors, fractions, decimals and percentages. | 6 |
| 2 | `ratio-and-proportion` | Ratio and Proportion | Compare quantities, work with rates and units, and spot proportional relationships. | 3 |
| 3 | `powers-and-roots` | Powers and Roots | Exponent laws, scientific notation, square roots and surds. | 3 |
| 4 | `algebra` (exists) | Algebra | Work with unknowns and solve equations step by step. (unchanged) | 5 |
| 5 | `linear-functions` | Functions and Linear Graphs | What a function is, gradients, straight lines and simultaneous equations. | 5 |
| 6 | `quadratics` | Quadratics | Factorise, solve and graph quadratic expressions, and transform graphs. | 5 |
| 7 | `exponentials-and-logarithms` | Exponentials and Logarithms | Inverse functions, growth and decay, geometric sequences, logarithms and e. | 5 |
| 8 | `trigonometry` | Trigonometry | Triangles, the unit circle, trigonometric graphs, identities and equations. | 5 |
| 9 | `limits` | Limits | What a limit is, how to evaluate one, and continuity. | 3 |
| 10 | `derivatives` | Derivatives | The derivative, the rules of differentiation, tangents and optimisation. | 6 |
| 11 | `integrals` | Integrals | Antiderivatives, area under a curve and the fundamental theorem. | 4 |

Planned batches: one per chapter, in this order. Batch 1 is `arithmetic`.

## Lessons by chapter

### 1. Arithmetic (`arithmetic`), batch 1

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `negative-numbers` | Negative Numbers | Place, compare and calculate with negative numbers using the number line and sign rules. | none | basic | 25 | JS run · **number-line** |
| 2 | `order-of-operations` | Order of Operations | Evaluate expressions with brackets, powers and mixed operations in the agreed order. | negative-numbers | basic | 20 | JS exercise, Py run |
| 3 | `factors-and-multiples` | Factors, Multiples and Primes | Find prime factorisations, the HCF and the LCM, and use them to solve problems. | order-of-operations | basic | 25 | JS exercise, Py run |
| 4 | `fractions` | Fractions | Simplify and compare fractions, and use all four operations with fractions and mixed numbers. | factors-and-multiples, negative-numbers | basic | 30 | Py run + exercise · **fraction-line** |
| 5 | `decimals` | Decimals and Rounding | Convert between fractions and decimals, round to decimal places and significant figures, and estimate. | fractions | basic | 25 | JS run + exercise · **fraction-line** |
| 6 | `percentages` | Percentages | Use multipliers for percentage change, reverse percentages and repeated change. | decimals | basic | 30 | JS exercise |

### 2. Ratio and Proportion (`ratio-and-proportion`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `ratios` | Ratios | Simplify ratios, link them to fractions, share an amount in a given ratio, and use map scales. | arithmetic/fractions, arithmetic/factors-and-multiples | basic | 25 | Py exercise (share in a ratio) |
| 2 | `rates-and-units` | Rates and Unit Conversions | Compare unit rates, use speed and density, and convert units, including area units and km/h to m/s. | ratios, arithmetic/decimals | basic | 25 | JS run + exercise (km/h to m/s) |
| 3 | `direct-and-inverse-proportion` | Direct and Inverse Proportion | Recognise $y = kx$ and $y = k/x$ from tables, formulas and graphs, and use them to solve problems. | rates-and-units, arithmetic/percentages | basic | 30 | JS run (table check) · **proportion-grapher** |

Batch 2 split the planned "Ratios and Rates" lesson in two. Unit conversion was a real gap
before chapter 3: scientific notation, the physics lessons and gradient-as-rate all need
compound units and area units, and one 25-minute lesson could not hold them alongside
ratios.

### 3. Powers and Roots (`powers-and-roots`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `exponent-laws` | Exponent Laws | Use the laws of exponents, including zero and negative exponents. | arithmetic/order-of-operations, arithmetic/fractions | basic | 25 | JS run (`**`) |
| 2 | `scientific-notation` | Scientific Notation | Write very large and very small numbers in standard form and calculate with them. | exponent-laws, arithmetic/decimals | basic | 20 | JS run (`toExponential`) |
| 3 | `roots-and-surds` | Roots, Surds and Fractional Exponents | Simplify square roots, rationalise denominators, and read $a^{1/n}$ as a root. | exponent-laws, arithmetic/factors-and-multiples | intermediate | 30 | Py run |

### 4. Algebra (`algebra`, already exists)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `algebraic-expressions` | Algebraic Expressions | Write expressions from words, collect like terms and substitute values. | arithmetic/order-of-operations, arithmetic/negative-numbers | basic | 20 | JS run (substitution) |
| 2 | `expanding-brackets` | Expanding Brackets | Expand single and double brackets, including $(a + b)^2$. | algebraic-expressions, powers-and-roots/exponent-laws | basic | 25 | none |
| 3 | `linear-equations` (**exists**) | Linear Equations | Solve $ax + b = c$ step by step and check the answer. | expanding-brackets, arithmetic/fractions | basic | 20 | none yet |
| 4 | `rearranging-formulas` | Rearranging Formulas | Change the subject of a formula, e.g. make $t$ the subject of $v = u + at$. | linear-equations | basic | 20 | Py exercise |
| 5 | `linear-inequalities` | Linear Inequalities | Solve inequalities, flip the sign when multiplying or dividing by a negative, and show the solution on a number line. | linear-equations | basic | 25 | **number-line** (inequality mode, added later) |

### 5. Functions and Linear Graphs (`linear-functions`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `functions` | Functions | Use $f(x)$ notation, find domain and range, and read a graph as input → output. | algebra/algebraic-expressions, ratio-and-proportion/direct-and-inverse-proportion | basic | 25 | JS run (functions in code) · **function-grapher** |
| 2 | `gradient` | Gradient of a Line | Calculate gradient as rise over run and read it as a rate of change. | functions, ratio-and-proportion/rates-and-units | basic | 20 | **line-grapher** |
| 3 | `equation-of-a-line` | Equation of a Straight Line | Find $y = mx + c$ from a gradient and a point, or from two points; parallel and perpendicular lines. | gradient, algebra/rearranging-formulas | basic | 30 | **function-grapher** |
| 4 | `simultaneous-linear-equations` | Simultaneous Linear Equations | Solve two linear equations by substitution, elimination and graphing. | equation-of-a-line, algebra/linear-equations | intermediate | 30 | Py exercise · **function-grapher** (two lines) |
| 5 | `arithmetic-sequences` | Arithmetic Sequences and Series | Find the $n$th term and the sum of an arithmetic sequence, and link it to linear functions. | equation-of-a-line | basic | 25 | JS exercise (loop sum) |

### 6. Quadratics (`quadratics`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `factorising` | Factorising | Factorise with common factors, $x^2 + bx + c$, and the difference of two squares. | algebra/expanding-brackets, arithmetic/factors-and-multiples | basic | 30 | none |
| 2 | `solving-quadratics-by-factorising` | Solving Quadratics by Factorising | Solve quadratic equations with the zero-product rule. | factorising, algebra/linear-equations | basic | 20 | none |
| 3 | `quadratic-formula` | Completing the Square and the Quadratic Formula | Complete the square, use the quadratic formula, and use the discriminant to count solutions. | solving-quadratics-by-factorising, powers-and-roots/roots-and-surds | intermediate | 35 | JS exercise (formula solver) |
| 4 | `quadratic-functions` | Graphs of Quadratic Functions | Sketch parabolas from their roots, vertex and $y$-intercept. | quadratic-formula, linear-functions/functions | intermediate | 30 | **function-grapher** |
| 5 | `transforming-graphs` | Transformations of Graphs | Translate, stretch and reflect graphs: $f(x) + a$, $f(x + a)$, $af(x)$, $f(ax)$. | quadratic-functions | intermediate | 30 | **function-grapher** |

### 7. Exponentials and Logarithms (`exponentials-and-logarithms`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `composite-and-inverse-functions` | Composite and Inverse Functions | Combine functions, undo them, and see an inverse as a reflection in $y = x$. | linear-functions/functions, quadratics/transforming-graphs | intermediate | 30 | **function-grapher** |
| 2 | `exponential-functions` | Exponential Growth and Decay | Model growth and decay with $y = a \cdot b^x$ and compare it with linear growth. | powers-and-roots/exponent-laws, arithmetic/percentages, linear-functions/functions | intermediate | 25 | JS run · **function-grapher** |
| 3 | `geometric-sequences-and-series` | Geometric Sequences and Series | Find the $n$th term, finite sums and the sum to infinity when $\lvert r \rvert < 1$. | exponential-functions, linear-functions/arithmetic-sequences | intermediate | 30 | Py exercise |
| 4 | `logarithms` | Logarithms | Define the logarithm as the inverse of an exponential and use the laws of logarithms. | composite-and-inverse-functions, exponential-functions | intermediate | 30 | none |
| 5 | `exponential-equations` | Exponential Equations and the Number e | Solve $a^x = b$ with logarithms, and meet $e$ and $\ln$. | logarithms | intermediate | 30 | Py run (compounding approaches $e$) |

### 8. Trigonometry (`trigonometry`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `right-triangle-trigonometry` | Right-Angled Triangles | Use Pythagoras' theorem and sin, cos and tan to find sides and angles. | powers-and-roots/roots-and-surds, algebra/rearranging-formulas | basic | 30 | Py run (degrees vs radians) |
| 2 | `sine-and-cosine-rules` | The Sine and Cosine Rules | Solve any triangle, and find its area with $\tfrac12 ab \sin C$. | right-triangle-trigonometry | intermediate | 30 | none |
| 3 | `radians-and-the-unit-circle` | Radians and the Unit Circle | Measure angles in radians and define sin and cos for any angle. | right-triangle-trigonometry | intermediate | 30 | **unit-circle** |
| 4 | `trigonometric-graphs` | Graphs of Sine, Cosine and Tangent | Read period and amplitude, and transform $y = a\sin(bx + c) + d$. | radians-and-the-unit-circle, quadratics/transforming-graphs | intermediate | 30 | **unit-circle** · **function-grapher** |
| 5 | `trigonometric-identities-and-equations` | Identities and Equations | Use $\sin^2 x + \cos^2 x = 1$ and $\tan x = \sin x / \cos x$, and solve equations in an interval. | trigonometric-graphs | intermediate | 35 | **unit-circle** |

### 9. Limits (`limits`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `what-is-a-limit` | What Is a Limit? | Estimate limits from tables and graphs, including one-sided limits. | linear-functions/functions, exponentials-and-logarithms/geometric-sequences-and-series | intermediate | 25 | JS run (table of values) · **function-grapher** (trace) |
| 2 | `evaluating-limits` | Evaluating Limits | Evaluate limits by substitution, by factorising and with the limit laws. | what-is-a-limit, quadratics/factorising | intermediate | 30 | none |
| 3 | `limits-at-infinity-and-continuity` | Limits at Infinity and Continuity | Describe behaviour as $x \to \infty$, find asymptotes, and decide whether a function is continuous. | evaluating-limits | intermediate | 25 | **function-grapher** |

### 10. Derivatives (`derivatives`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `the-derivative` | The Derivative | Find the gradient of a curve as the limit of secant gradients (first principles). | limits/evaluating-limits, linear-functions/gradient | intermediate | 30 | **tangent-secant** |
| 2 | `differentiation-rules` | Differentiation Rules | Differentiate with the power, constant-multiple and sum rules. | the-derivative, powers-and-roots/exponent-laws | intermediate | 25 | JS exercise (numerical check of a derivative) |
| 3 | `derivatives-of-special-functions` | Derivatives of Exponential, Log and Trig Functions | Differentiate $e^x$, $\ln x$, $\sin x$ and $\cos x$. | differentiation-rules, exponentials-and-logarithms/exponential-equations, trigonometry/trigonometric-graphs | intermediate | 25 | **tangent-secant** |
| 4 | `product-quotient-and-chain-rules` | Product, Quotient and Chain Rules | Differentiate products, quotients and composite functions. | derivatives-of-special-functions, exponentials-and-logarithms/composite-and-inverse-functions | intermediate | 35 | none |
| 5 | `tangents-and-rates-of-change` | Tangents and Rates of Change | Find the equation of a tangent, and read velocity as the derivative of position. | differentiation-rules, linear-functions/equation-of-a-line | intermediate | 25 | **tangent-secant** (links to physics uniform motion) |
| 6 | `stationary-points-and-optimisation` | Stationary Points and Optimisation | Find and classify maxima and minima, and solve optimisation problems. | tangents-and-rates-of-change, quadratics/quadratic-functions | intermediate | 35 | Py run · **function-grapher** (with $f'$ overlay) |

### 11. Integrals (`integrals`)

| # | Slug | Title | Goal | Prerequisites | Level | Min | Code / interactive |
|---|---|---|---|---|---|---|---|
| 1 | `antiderivatives` | Antiderivatives | Reverse differentiation and explain the $+C$. | derivatives/differentiation-rules, derivatives/derivatives-of-special-functions | intermediate | 25 | none |
| 2 | `area-under-a-curve` | Area Under a Curve | Estimate area with rectangles (Riemann sums) and watch the estimate approach a limit. | antiderivatives, limits/what-is-a-limit | intermediate | 30 | JS exercise (Riemann sum) · **area-under-curve** |
| 3 | `the-fundamental-theorem` | The Definite Integral and the Fundamental Theorem | Evaluate definite integrals with antiderivatives, and see why this gives the area. | area-under-a-curve | intermediate | 30 | **area-under-curve** |
| 4 | `applications-of-integration` | Applications of Integration | Find areas between curves, and displacement from velocity. | the-fundamental-theorem, derivatives/tangents-and-rates-of-change | intermediate | 30 | **area-under-curve** (links to physics uniform motion) |

Total: 6 + 3 + 3 + 5 + 5 + 5 + 5 + 5 + 3 + 6 + 4 = **50 lessons**, about 1,365 minutes (23 hours).

## Interactive parts the path needs (in the order they are first needed)

Every part follows the existing simulation pattern: `src/components/sims/`, `registry.ts`,
`Simulation.astro`, i18n strings in `en`/`id`, 375 px, keyboard, dark mode. Its pure maths
goes in `src/lib/math/` and is tested with Vitest.

| # | Part (simulation names) | First needed | Used by | What it does |
|---|---|---|---|---|
| 1 | **Number line** (`number-line`, `fraction-line`); **batch 1** | arithmetic/negative-numbers | arithmetic/negative-numbers, arithmetic/fractions, arithmetic/decimals; later algebra/linear-inequalities (new `inequality` mode: open or closed endpoint plus a shaded ray) | Integer jumps for + and −; points at $n/d$ with fraction, mixed-number and decimal readouts |
| 2 | **Function grapher with sliders**: one component, one simulation name per preset. Batch 2 builds `proportion-grapher`; later presets are e.g. `line-grapher`, `two-lines-grapher`, `parabola-grapher`, `exponential-grapher`, `trig-grapher` | ratio-and-proportion/direct-and-inverse-proportion (batch 2) | ratio-and-proportion/direct-and-inverse-proportion; linear-functions/functions, gradient, equation-of-a-line, simultaneous-linear-equations; quadratics/quadratic-functions, transforming-graphs; exponentials-and-logarithms/composite-and-inverse-functions, exponential-functions; trigonometry/trigonometric-graphs; limits/what-is-a-limit, limits-at-infinity-and-continuity; derivatives/stationary-points-and-optimisation | Plots one or more functions from a family with coefficient sliders; a trace point with a coordinate readout; an optional table of values; later reference lines ($y = x$, asymptotes) and marked points. Drawn at real pixel width like the number line, with `lib/chart/scale`; presets live in `src/lib/math/grapher/` (see `batch-2-ratio-and-proportion.md`) |
| 3 | **Unit circle** (`unit-circle`) | trigonometry/radians-and-the-unit-circle | trigonometry/radians-and-the-unit-circle, trigonometric-graphs, trigonometric-identities-and-equations | An angle slider (degrees/radians); the point $(\cos\theta, \sin\theta)$; sin and cos segments; linked sine graph |
| 4 | **Tangent/secant explorer** (`tangent-secant`) | derivatives/the-derivative | derivatives/the-derivative, derivatives-of-special-functions, tangents-and-rates-of-change | A curve, a point $x$, a gap $h$ slider; the secant gradient readout approaches the tangent gradient as $h \to 0$ |
| 5 | **Area under a curve** (`area-under-curve`) | integrals/area-under-a-curve | integrals/area-under-a-curve, the-fundamental-theorem, applications-of-integration | Bounds $a$ and $b$, a number of rectangles $n$, left/right/midpoint; Riemann sum vs exact integral |

Optional, low priority: an area model for brackets (algebra/expanding-brackets,
quadratics/factorising) and a right-triangle explorer (trigonometry/right-triangle-trigonometry).
Each needs a decision at the start of its batch.

## Sources consulted (scope and order only; all lesson text is original)

Web search worked. Table-of-contents and outline information came from search results; I
did not read the full documents.

- OpenStax, *Prealgebra 2e*. It runs whole numbers → language of algebra → integers →
  fractions → decimals → … → properties of real numbers. This shaped chapter 1's order
  (integers before fractions before decimals). https://openstax.org/books/prealgebra-2e/pages/preface
- OpenStax, *Elementary Algebra 2e*: the place of exponents, polynomials and factorising
  before quadratics. https://openstax.org/books/elementary-algebra-2e/pages/preface
- OpenStax, *Precalculus 2e*. Its order is functions → linear functions → polynomial and
  rational → exponential and logarithmic → trigonometry (chapters 5–8, unit circle first).
  It shaped chapters 5–8. https://openstax.org/books/precalculus-2e/pages/preface
- OpenStax, *Calculus Volume 1*. Its order is functions and graphs → limits → derivatives →
  applications of derivatives → integration → applications of integration. It shaped
  chapters 9–11. https://openstax.org/books/calculus-volume-1/pages/index
- IB Diploma, *Mathematics: Analysis and Approaches SL*. It has five topics: number and
  algebra (including sequences and series), functions, geometry and trigonometry, statistics
  and probability, and calculus. It sets the target depth of chapters 7–11.
  https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/dp-mathematics-analysis-and-approaches-guide-en.pdf
- Indonesia, *Kurikulum Merdeka*, CP Matematika SMA, Fase E (grade X) and Fase F (XI–XII),
  SK BSKAP 032/2024. Fase E covers exponents and logarithms, and arithmetic and geometric
  sequences and series. Fase F covers composite and inverse functions and circles.
  Calculus sits in *Matematika Tingkat Lanjut*. I placed sequences beside linear and
  exponential functions to match this. I saw only summaries, not the full CP text; the
  calculus placement is from my own knowledge.
  https://kurikulum.kemdikbud.go.id/file/cp/dasmen/40.%20CP%20Matematika%20Tingkat%20Lanjut.pdf

## Not in this roadmap (deliberately)

Statistics and probability, vectors, matrices, complex numbers, and Euclidean geometry
(circles, congruence, transformations of shapes) are all in the IB and Kurikulum Merdeka
syllabuses. They are outside "arithmetic to introductory calculus". They could become
later chapters.

## User decisions (after batch 1)

- English only for now. € is the currency in examples.
- Statistics, probability and geometry stay out for now.
- Prerequisites go in the lesson text, with links. The lesson schema gets no field for
  them.
