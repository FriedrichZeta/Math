# Batch 1: Arithmetic

Chapter 1 of the mathematics roadmap (`docs/curriculum/mathematics-roadmap.md`). The batch
has 6 lessons, one reusable interactive part (the **number line**), and the `lang` fix for
quizzes on untranslated `/id/` pages.

Binding rules: `docs/superpowers/specs/2026-12-14-math-curriculum-design.md` and
`docs/authoring-guide.md`. Model lesson for tone, depth and structure:
`src/content/lessons/mathematics/algebra/linear-equations.mdx`.

The brief has three parts:

- **Part A**, the content brief, is for the Coder, who writes the MDX.
- **Part B** is the Designer brief.
- **Part C** is the Coder's build plan.

---

## Part A: Content brief

### Rules for all six lessons

- **Paths and ids.** Lessons go in `src/content/lessons/mathematics/arithmetic/<slug>.mdx`,
  with id `mathematics/arithmetic/<slug>`. Do not create Indonesian files: the `/id/` pages
  fall back to English with the notice.
- **Original text.** Write short sentences for 15–18-year-olds, one idea per paragraph. The
  outline gives the decisions and numbers; write your own prose. Aim for the length and
  density of `linear-equations.mdx`.
- **Negative numbers.** Always put them in math so KaTeX shows a real minus sign: write
  `$-8$ °C`, not `-8 °C`. Units go outside the math. Write currency as `€52`, matching the
  model lesson. Write numbers without thousands separators (`1800`, `48760`) in text and
  math, so a later Indonesian translation has no comma clash.
- **Fractions.** Use `$\frac{3}{4}$`. Write mixed numbers as `$2\tfrac{3}{4}$`. Use
  `\begin{aligned}` for working on several lines, as in the model lesson.
- **MDX.** Never use a bare `<` in text; write it in math, e.g. `$-7 < -2$`.
- **Every lesson ends** with `## Common mistakes` and then `## Summary` (4–6 bullets).
- **Quizzes.** The YAML below is final and checked twice. Paste it as given. Every option is
  quoted, because options contain `$`, `%`, `€` or a leading minus sign. `answer` matches
  one option exactly.
- **Code blocks.** Every expected output below was run in Node and Python 3. Re-run each block
  once after writing it. If you change a number, recompute the expected output.
- **Simulations.** Add a `<Simulation name="…" />` line only once that simulation is
  registered (Part C, step 6). Until then the build fails on the unknown name. Leave a
  `{/* SIM: number-line */}` MDX comment where it will go.

---

### Lesson 1: `negative-numbers`

```yaml
title: Negative Numbers
description: Use the number line to compare, add, subtract, multiply and divide negative numbers.
order: 1
duration: 25
level: basic
objectives:
  - Place and compare negative numbers on a number line
  - Find the absolute value of a number
  - Add and subtract with negative numbers
  - Multiply and divide with negative numbers using the sign rules
quiz:
  questions:
    - question: What is $-6 + 9$?
      options: ['$-15$', '$-3$', '$3$', '$15$']
      answer: '$3$'
      explanation: Start at $-6$ on the number line and move 9 to the right. You land on 3.
    - question: What is $4 - (-3)$?
      options: ['$1$', '$-1$', '$7$', '$-7$']
      answer: '$7$'
      explanation: Subtracting a negative is the same as adding its opposite, so $4 - (-3) = 4 + 3 = 7$.
    - question: What is $(-8) \times (-5)$?
      options: ['$-40$', '$40$', '$-13$', '$13$']
      answer: '$40$'
      explanation: Two factors with the same sign give a positive product, and $8 \times 5 = 40$.
    - question: Which list is in order from smallest to largest?
      options: ['$-9, -4, 0, 2$', '$-4, -9, 0, 2$', '$0, -4, -9, 2$', '$2, 0, -4, -9$']
      answer: '$-9, -4, 0, 2$'
      explanation: On the number line $-9$ is furthest left, so it is the smallest; $-4$ comes next because it is to the right of $-9$.
    - question: At 6 am the temperature is $-5$ °C. By 2 pm it has risen by 12 °C. What is the temperature at 2 pm?
      options: ['$-17$ °C', '$-7$ °C', '$7$ °C', '$17$ °C']
      answer: '$7$ °C'
      explanation: Rising means adding, so $-5 + 12 = 7$ °C.
```

**Intro (no heading).** Give everyday negatives: a winter morning at $-8$ °C, a bank account
overdrawn by €20 ($-20$), the Dead Sea shore at about 430 m below sea level ($-430$ m).
Define **integers**: the whole numbers, their negatives, and 0.

**`## The number line`**
- Positive numbers are to the right of 0 and negative numbers to the left. Further right
  means greater.
- Example: $-2 > -7$, because $-2$ is to the right of $-7$.
- Ordering example: put $3, -5, 0, -1, 4$ in order to get $-5, -1, 0, 3, 4$.

**`## Absolute value`**
- The absolute value is the distance from 0, so it is never negative: $|-6| = 6$,
  $|6| = 6$, $|0| = 0$.
- For two negative numbers, the one with the larger absolute value is the smaller number.

**`## Adding and subtracting`**
- Start at the first number. Adding a positive number moves you right; adding a negative
  number moves you left.
- `### Adding a negative number`. Examples: $-3 + 5 = 2$; $4 + (-9) = -5$;
  $-2 + (-6) = -8$.
- `### Subtracting a negative number`. Subtracting means adding the opposite:
  $a - b = a + (-b)$. Examples:
  - $3 - 7 = 3 + (-7) = -4$
  - $3 - (-4) = 3 + 4 = 7$
  - $-5 - (-2) = -5 + 2 = -3$
- `<Callout type="tip">`: when two signs meet, `+ (−)` and `− (+)` act like a minus, and
  `− (−)` acts like a plus.
- **Simulation:** `<Simulation name="number-line" />`. Put one lead-in sentence before it:
  "Set the number line to $3 - (-4)$, then to $3 + 4$. You land on the same number."

**`## Multiplying and dividing`**
- A pattern shows why a negative times a negative is positive. The answers go up by 2 on
  each row, so the pattern carries on past zero:

  | Product | Answer |
  |---|---|
  | $3 \times (-2)$ | $-6$ |
  | $2 \times (-2)$ | $-4$ |
  | $1 \times (-2)$ | $-2$ |
  | $0 \times (-2)$ | $0$ |
  | $(-1) \times (-2)$ | $2$ |
  | $(-2) \times (-2)$ | $4$ |

- Sign rules table: same signs give a positive answer; different signs give a negative
  answer. The rules for × and ÷ are the same.
- Examples: $(-4) \times 3 = -12$; $(-5) \times (-6) = 30$; $(-24) \div 6 = -4$;
  $(-18) \div (-3) = 6$.
- Several factors: count the negative factors. An odd count gives a negative answer, an
  even count a positive one. $(-1) \times (-2) \times (-3) = -6$, and
  $(-2) \times (-5) \times 4 = 40$.
- `<Callout type="warning" title="Two negatives make a positive — only sometimes">`. This is
  true for × and ÷ (and for `− (−)`), but not for adding: $-3 + (-5) = -8$.

**`## Worked examples`**
1. **Temperature.** At 6 am it is $-8$ °C. By noon it has risen by 13 °C, and by midnight
   it has fallen by 7 °C. At noon it is $-8 + 13 = 5$ °C. At midnight it is $5 - 7 = -2$ °C.
2. **Difference.** The day's highest temperature is 5 °C and the lowest is $-2$ °C. The
   difference is $5 - (-2) = 7$ °C.
3. **Submarine.** A submarine at $-120$ m rises 45 m: $-120 + 45 = -75$ m. It then dives to
   three times that depth: $3 \times (-75) = -225$ m.
- Runnable code. Lead-in: "Predict each answer, then press Run. Change the numbers and try
  again."

  ````md
  ```js run
  console.log(-3 + 5);
  console.log(3 - (-4));
  console.log((-5) * (-6));
  console.log(-24 / 6);
  ```
  ````

  Output: `2`, `7`, `30`, `-4` (one per line).

**`## Common mistakes`**
- Thinking $-7$ is greater than $-2$ because 7 is greater than 2. On the number line $-7$ is
  further left, so it is smaller.
- Using "two negatives make a positive" when adding: $-3 + (-5) = -8$, not 8.
- Getting $3 - (-4)$ wrong: it is 7, not $-1$.
- Writing $-3 - 5 = -2$. Start at $-3$ and move 5 to the left: the answer is $-8$.
- Losing the sign with several factors. Count the negative factors.

**`## Summary`**: about 5 bullets covering the points above.

---

### Lesson 2: `order-of-operations`

```yaml
title: Order of Operations
description: Work out expressions in the right order, from brackets and powers to adding and subtracting.
order: 2
duration: 20
level: basic
objectives:
  - Use the agreed order of operations
  - Work from left to right when operations have equal priority
  - Tell the square of a negative number apart from the negative of a square
  - Treat a fraction bar as brackets
quiz:
  questions:
    - question: What is $8 + 2 \times 5$?
      options: ['$50$', '$18$', '$20$', '$15$']
      answer: '$18$'
      explanation: Multiply first, $2 \times 5 = 10$, then add, $8 + 10 = 18$.
    - question: What is $18 \div 3 \times 2$?
      options: ['$3$', '$12$', '$6$', '$9$']
      answer: '$12$'
      explanation: Division and multiplication have equal priority, so work from left to right, $18 \div 3 = 6$ and $6 \times 2 = 12$.
    - question: What is $-4^2$?
      options: ['$-16$', '$16$', '$-8$', '$8$']
      answer: '$-16$'
      explanation: The power is done before the minus sign, so $-4^2 = -(4^2) = -16$. Only $(-4)^2$ equals 16.
    - question: What is $\frac{6 + 9}{8 - 3}$?
      options: ['$1$', '$3$', '$5$', '$15$']
      answer: '$3$'
      explanation: The fraction bar groups the top and the bottom, so it is $15 \div 5 = 3$.
    - question: What is $2 \times (7 - 3)^2$?
      options: ['$32$', '$64$', '$16$', '$80$']
      answer: '$32$'
      explanation: Brackets first ($4$), then the power ($16$), then multiply, $2 \times 16 = 32$.
```

**Intro.** Two friends work out $2 + 3 \times 4$. One gets 20 and the other gets 14. Who is
right? Maths needs one agreed order, so everybody gets the same answer.

**`## Why we need an order`**: work through $2 + 3 \times 4 = 2 + 12 = 14$. The answer 20
comes from adding first, which breaks the rules.

**`## The order of operations`**: a numbered list.
1. **Brackets**, innermost first.
2. **Powers** (and roots). Define $2^3 = 2 \times 2 \times 2 = 8$ in one line, and say that
   powers get a full chapter later.
3. **Multiplication and division**, from left to right.
4. **Addition and subtraction**, from left to right.

Then add `<Callout type="warning">`: memory aids like BIDMAS or PEMDAS do **not** mean ×
before ÷ or + before −. Operations of equal priority go left to right.

**`## Powers and negative numbers`**
- $(-3)^2 = (-3) \times (-3) = 9$, but $-3^2 = -(3^2) = -9$.
- Runnable code:

  ````md
  ```python run
  print(-3**2)
  print((-3)**2)
  print(48 / 6 / 2)
  ```
  ````

  Output: `-9`, `9`, `4.0`. Add one sentence: Python's `/` always gives a decimal, hence
  `4.0`.
- `<Callout type="note">`: JavaScript refuses to guess. `-3 ** 2` is an error there, and you
  must write `(-3) ** 2` or `-(3 ** 2)`.

**`## The fraction bar as brackets`**
- $\frac{8 + 4}{5 - 2} = \frac{12}{3} = 4$.
- In a calculator or code, write `(8 + 4) / (5 - 2)`.

**`## Worked examples`** (each in `aligned` working)
1. $20 - 12 \div 4 \times 2 = 20 - 3 \times 2 = 20 - 6 = 14$
2. $(5 - 2)^2 \times 4 - 10 = 3^2 \times 4 - 10 = 9 \times 4 - 10 = 36 - 10 = 26$
3. $48 \div 6 \div 2 = 8 \div 2 = 4$ (not $48 \div 3 = 16$)
4. $3 \times [10 - (2 + 4)] = 3 \times [10 - 6] = 3 \times 4 = 12$
5. $-2 \times (-3)^2 + 5 = -2 \times 9 + 5 = -18 + 5 = -13$
- Exercise. The starter prints 14; the fix `(2 + 3) * 4` prints 20.

  ````md
  ```js exercise expected="20" hint="Brackets are worked out first. Where do they need to go?"
  // Add brackets so that this prints 20.
  console.log(2 + 3 * 4);
  ```
  ````

**`## Common mistakes`**
- Working strictly from left to right: $2 + 3 \times 4$ is not 20.
- Doing every × before any ÷: $18 \div 3 \times 2$ is 12, not 3.
- Mixing up $-3^2$ (which is $-9$) and $(-3)^2$ (which is 9).
- Forgetting that a fraction bar groups the whole top and the whole bottom.
- Typing $\frac{6+9}{8-3}$ as `6 + 9 / 8 - 3` instead of `(6 + 9) / (8 - 3)`.

**`## Summary`**

---

### Lesson 3: `factors-and-multiples`

```yaml
title: Factors, Multiples and Primes
description: Break numbers into primes and use the HCF and LCM to solve problems.
order: 3
duration: 25
level: basic
objectives:
  - Find the factors and multiples of a number
  - Recognise prime numbers
  - Write a number as a product of prime factors
  - Find the highest common factor and the lowest common multiple
  - Use the HCF and LCM to solve problems
quiz:
  questions:
    - question: Which of these numbers is prime?
      options: ['21', '27', '29', '33']
      answer: '29'
      explanation: 29 has exactly two factors, 1 and 29. The others are $3 \times 7$, $3 \times 9$ and $3 \times 11$.
    - question: Which is the prime factorisation of 60?
      options: ['$2^2 \times 3 \times 5$', '$2 \times 3 \times 10$', '$2^2 \times 15$', '$4 \times 3 \times 5$']
      answer: '$2^2 \times 3 \times 5$'
      explanation: All the others multiply to 60 but contain a number that is not prime (10, 15 or 4).
    - question: What is the highest common factor (HCF) of 24 and 40?
      options: ['4', '8', '120', '240']
      answer: '8'
      explanation: $24 = 2^3 \times 3$ and $40 = 2^3 \times 5$. They share $2^3 = 8$.
    - question: What is the lowest common multiple (LCM) of 6 and 8?
      options: ['2', '14', '24', '48']
      answer: '24'
      explanation: Multiples of 8 are 8, 16, 24, … and 24 is the first one that 6 also divides.
    - question: Two lights flash together. One flashes every 4 seconds and the other every 10 seconds. After how many seconds do they next flash together?
      options: ['2 s', '14 s', '20 s', '40 s']
      answer: '20 s'
      explanation: They meet at common multiples of 4 and 10, and the lowest is 20.
```

**`## Factors and multiples`**
- A factor divides a number exactly; a multiple is a number in its times table.
- Factors of 36 in pairs: $1 \times 36$, $2 \times 18$, $3 \times 12$, $4 \times 9$,
  $6 \times 6$. So the factors are 1, 2, 3, 4, 6, 9, 12, 18 and 36. Stop when the pairs meet.
- Multiples of 6: 6, 12, 18, 24, 30, …
- Divisibility tests table:

  | Divisible by | Test |
  |---|---|
  | 2 | the last digit is even |
  | 3 | the digit sum is divisible by 3 |
  | 5 | the number ends in 0 or 5 |
  | 9 | the digit sum is divisible by 9 |
  | 10 | the number ends in 0 |

  Example: 2316 has digit sum $2 + 3 + 1 + 6 = 12$. It is divisible by 3
  ($2316 = 3 \times 772$) but not by 9.
- Exercise. The starter prints `5 7 35`; the fix `=== 0` prints the expected output.

  ````md
  ```js exercise expected="1 2 3 4 6 9 12 18 36" hint="d is a factor of n when the remainder n % d is 0."
  // This should list the factors of 36, but it has a bug.
  const n = 36;
  const factors = [];
  for (let d = 1; d <= n; d++) {
    if (n % d === 1) factors.push(d);
  }
  console.log(factors.join(' '));
  ```
  ````

**`## Prime numbers`**
- A prime has exactly two factors, 1 and itself. The primes below 30 are 2, 3, 5, 7, 11, 13,
  17, 19, 23 and 29. 2 is the only even prime.
- `<Callout type="note">`: 1 is not prime, because it has only one factor. Leaving 1 out
  means every number has exactly one prime factorisation.

**`## Prime factorisation`**
- Factor tree for 360: $360 = 36 \times 10 = (4 \times 9) \times (2 \times 5)
  = 2 \times 2 \times 3 \times 3 \times 2 \times 5 = 2^3 \times 3^2 \times 5$. Draw it as
  a bulleted or indented breakdown, or as `aligned` steps; an image is not needed.
- Second example: $84 = 2^2 \times 3 \times 7$.
- `<Callout type="tip">`: whichever split you start with, you end with the same primes.

**`## Highest common factor and lowest common multiple`**
- Define HCF (also called the GCD, greatest common divisor) and LCM.
- **Listing method, for 12 and 18.**
  - Factors of 12: 1, 2, 3, 4, 6, 12. Factors of 18: 1, 2, 3, 6, 9, 18. So the HCF is 6.
  - Multiples of 12: 12, 24, 36, … Multiples of 18: 18, 36, … So the LCM is 36.
- **Prime method, for 84 and 360.** $84 = 2^2 \times 3 \times 7$ and
  $360 = 2^3 \times 3^2 \times 5$.
  - HCF: take the lowest power of each shared prime, $2^2 \times 3 = 12$.
  - LCM: take the highest power of every prime,
    $2^3 \times 3^2 \times 5 \times 7 = 2520$.
  - Check: $12 \times 2520 = 30240 = 84 \times 360$. For two numbers, HCF × LCM is the
    product of the numbers.
- Runnable code:

  ````md
  ```python run
  import math
  print(math.gcd(84, 360), math.lcm(84, 360))
  ```
  ````

  Output: `12 2520`.

**`## Word problems`**
1. **Buses.** Bus A leaves every 12 minutes and bus B every 18 minutes. Both leave at 8:00.
   They next leave together after LCM(12, 18) = 36 minutes, at 8:36.
2. **Packs.** 48 pencils and 60 erasers are packed into identical packs with nothing left
   over. The greatest number of packs is HCF(48, 60) = 12, and each pack holds 4 pencils
   and 5 erasers.
- `<Callout type="tip">`: "at the same time again" points to the LCM. "Split into the
  largest equal groups" points to the HCF.

**`## Common mistakes`**
- Calling 1 a prime number.
- Mixing up HCF and LCM. The HCF is never bigger than the smaller number, and the LCM is
  never smaller than the larger one.
- Leaving a non-prime in a "prime" factorisation, e.g. $2 \times 3 \times 10$.
- Missing factor pairs. Work through the pairs in order until they meet.
- In the prime method, taking primes that only one number has into the HCF.

**`## Summary`**

---

### Lesson 4: `fractions`

```yaml
title: Fractions
description: Simplify, compare, add, subtract, multiply and divide fractions and mixed numbers.
order: 4
duration: 30
level: basic
objectives:
  - Explain what a fraction means and place it on a number line
  - Simplify fractions and find equivalent fractions
  - Convert between mixed numbers and improper fractions
  - Compare fractions using a common denominator
  - Add, subtract, multiply and divide fractions
quiz:
  questions:
    - question: What is $\frac{1}{3} + \frac{1}{6}$?
      options: ['$\frac{2}{9}$', '$\frac{1}{2}$', '$\frac{2}{6}$', '$\frac{1}{9}$']
      answer: '$\frac{1}{2}$'
      explanation: Use the common denominator 6, so $\frac{2}{6} + \frac{1}{6} = \frac{3}{6} = \frac{1}{2}$.
    - question: Write $\frac{24}{36}$ in its simplest form.
      options: ['$\frac{2}{3}$', '$\frac{4}{6}$', '$\frac{12}{18}$', '$\frac{3}{4}$']
      answer: '$\frac{2}{3}$'
      explanation: The HCF of 24 and 36 is 12, so divide the top and the bottom by 12. The fractions $\frac{4}{6}$ and $\frac{12}{18}$ are equal to it but not fully simplified.
    - question: What is $\frac{2}{5} \times \frac{15}{4}$?
      options: ['$\frac{3}{2}$', '$\frac{17}{9}$', '$\frac{8}{75}$', '$\frac{6}{5}$']
      answer: '$\frac{3}{2}$'
      explanation: Multiply the tops and the bottoms, $\frac{30}{20}$, then simplify to $\frac{3}{2}$.
    - question: What is $\frac{5}{6} \div \frac{1}{3}$?
      options: ['$\frac{5}{18}$', '$\frac{5}{2}$', '$\frac{2}{5}$', '$\frac{4}{3}$']
      answer: '$\frac{5}{2}$'
      explanation: Dividing by $\frac{1}{3}$ is multiplying by 3, so $\frac{5}{6} \times 3 = \frac{15}{6} = \frac{5}{2}$.
    - question: Which is larger, $\frac{3}{7}$ or $\frac{2}{5}$?
      options: ['$\frac{3}{7}$', '$\frac{2}{5}$', 'They are equal']
      answer: '$\frac{3}{7}$'
      explanation: With the common denominator 35 they are $\frac{15}{35}$ and $\frac{14}{35}$, so $\frac{3}{7}$ is larger.
```

**`## What a fraction means`**
- In $\frac{3}{4}$, the whole is split into 4 equal parts and we take 3. The top is the
  **numerator** and the bottom the **denominator**.
- A fraction is also a division: $\frac{3}{4} = 3 \div 4$. It is also a point on the
  number line, three quarter-steps from 0.
- Negative fractions follow lesson 1's sign rules:
  $-\frac{3}{4} = \frac{-3}{4} = \frac{3}{-4}$.

**`## Equivalent fractions`**
- Multiplying or dividing the top and the bottom by the same non-zero number keeps the value:
  $\frac{2}{3} = \frac{4}{6} = \frac{8}{12}$.
- To simplify, divide by the HCF (link to lesson 3). For $\frac{18}{24}$ the HCF is 6, so
  $\frac{18}{24} = \frac{3}{4}$.
- **Simulation:** `<Simulation name="fraction-line" />`. Lead-in: "Show $\frac{1}{2}$ (2
  parts in each whole, 1 part). Then choose 4 parts in each whole and 2 parts. The point
  doesn't move: $\frac{1}{2} = \frac{2}{4}$."

**`## Mixed numbers`**
- $\frac{11}{4} = 2\tfrac{3}{4}$, because $11 = 2 \times 4 + 3$.
- $3\tfrac{2}{5} = \frac{17}{5}$, because $3 \times 5 + 2 = 17$.

**`## Comparing fractions`**
- Compare $\frac{5}{8}$ and $\frac{3}{5}$ with the common denominator 40:
  $\frac{25}{40} > \frac{24}{40}$, so $\frac{5}{8}$ is larger.
- `<Callout type="tip">`: you can also convert both to decimals (next lesson).

**`## Adding and subtracting fractions`**: use the LCM of the denominators.
- $\frac{1}{4} + \frac{2}{3} = \frac{3}{12} + \frac{8}{12} = \frac{11}{12}$
- $\frac{5}{6} - \frac{3}{8} = \frac{20}{24} - \frac{9}{24} = \frac{11}{24}$
- $2\tfrac{1}{2} + 1\tfrac{3}{4} = \frac{5}{2} + \frac{7}{4} = \frac{10}{4} + \frac{7}{4}
  = \frac{17}{4} = 4\tfrac{1}{4}$
- Runnable code:

  ````md
  ```python run
  from fractions import Fraction
  print(Fraction(1, 4) + Fraction(2, 3))
  print(Fraction(18, 24))
  print(Fraction(3, 4) / Fraction(2, 5))
  ```
  ````

  Output: `11/12`, `3/4`, `15/8`.
- Exercise. The starter prints `29/24`; changing `+` to `-` prints `11/24`.

  ````md
  ```python exercise expected="11/24" hint="Change one symbol."
  from fractions import Fraction
  # Make this print the answer to 5/6 - 3/8.
  print(Fraction(5, 6) + Fraction(3, 8))
  ```
  ````

**`## Multiplying fractions`**
- Multiply the tops and the bottoms, then simplify:
  $\frac{2}{3} \times \frac{9}{10} = \frac{18}{30} = \frac{3}{5}$. Or cancel first, which
  gives the same $\frac{3}{5}$.
- "Of" means ×: $\frac{3}{4}$ of 20 is 15.
- Mixed numbers: convert first. $2\tfrac{1}{2} \times 1\tfrac{1}{2} = \frac{5}{2} \times
  \frac{3}{2} = \frac{15}{4} = 3\tfrac{3}{4}$.

**`## Dividing fractions`**
- Why it works: $6 \div \frac{1}{2} = 12$, because there are twelve halves in 6. Dividing
  by a fraction is the same as multiplying by its reciprocal.
- $\frac{3}{4} \div \frac{2}{5} = \frac{3}{4} \times \frac{5}{2} = \frac{15}{8} = 1\tfrac{7}{8}$
- Word problem: a recipe needs $\frac{3}{4}$ cup of sugar per batch, and you have
  $2\tfrac{1}{4}$ cups. That makes $\frac{9}{4} \div \frac{3}{4} = \frac{9}{4} \times
  \frac{4}{3} = 3$ batches.
- `<Callout type="warning">`: flip only the fraction you divide **by** (the second one).

**`## Common mistakes`**
- Adding tops and bottoms: $\frac{1}{4} + \frac{2}{3}$ is not $\frac{3}{7}$.
- Flipping the wrong fraction, or forgetting to flip when dividing.
- Multiplying the parts of mixed numbers separately: $2\tfrac{1}{2} \times 1\tfrac{1}{2}$ is
  not $2\tfrac{1}{4}$, it is $3\tfrac{3}{4}$.
- Leaving an answer unsimplified.

**`## Summary`**

---

### Lesson 5: `decimals`

```yaml
title: Decimals and Rounding
description: Convert fractions to decimals, round sensibly and estimate answers.
order: 5
duration: 25
level: basic
objectives:
  - Read the place value of each digit in a decimal
  - Convert between fractions and decimals, including recurring decimals
  - Round to a number of decimal places or significant figures
  - Estimate an answer before calculating it
quiz:
  questions:
    - question: Which number is the largest?
      options: ['0.6', '0.58', '0.508', '0.06']
      answer: '0.6'
      explanation: Written with three decimal places they are 0.600, 0.580, 0.508 and 0.060, so 0.6 is the largest.
    - question: What is $\frac{3}{8}$ as a decimal?
      options: ['0.38', '0.375', '3.8', '0.83']
      answer: '0.375'
      explanation: $3 \div 8 = 0.375$.
    - question: Round 0.07264 to 2 significant figures.
      options: ['0.07', '0.073', '0.0726', '0.072']
      answer: '0.073'
      explanation: The first significant figure is the 7. Keep 7 and 2; the next digit is 6, so round up to 0.073.
    - question: Which fraction gives a recurring decimal?
      options: ['$\frac{3}{20}$', '$\frac{7}{8}$', '$\frac{5}{6}$', '$\frac{9}{25}$']
      answer: '$\frac{5}{6}$'
      explanation: Its denominator, 6, has the prime factor 3. The others have only 2s and 5s, so they terminate (0.15, 0.875, 0.36).
    - question: What is $0.4 \times 0.3$?
      options: ['1.2', '0.12', '0.012', '12']
      answer: '0.12'
      explanation: $4 \times 3 = 12$, and the question has two decimal places in total, so the answer is 0.12.
```

**`## Place value`**: a table for 3.472 (units 3, tenths 4, hundredths 7, thousandths 2),
so $3.472 = 3 + \frac{4}{10} + \frac{7}{100} + \frac{2}{1000}$.

**`## Comparing decimals`**
- Pad with zeros: 0.5 = 0.50, which is greater than 0.45.
- Ordering 0.3, 0.29 and 0.305 gives 0.29, 0.3, 0.305.

**`## Fractions to decimals`**
- $\frac{7}{20} = \frac{35}{100} = 0.35$ and $\frac{3}{8} = 3 \div 8 = 0.375$.
- Recurring decimals:
  - $\frac{1}{3} = 0.333\ldots = 0.\overline{3}$
  - $\frac{2}{11} = 0.1818\ldots = 0.\overline{18}$
  - $\frac{5}{12} = 0.41666\ldots = 0.41\overline{6}$
- Rule (link to lesson 3): in simplest form, a fraction terminates exactly when its
  denominator has no prime factors other than 2 and 5.
  - $\frac{7}{40}$ terminates ($40 = 2^3 \times 5$): $0.175$.
  - $\frac{5}{12}$ recurs ($12 = 2^2 \times 3$).
- **Simulation:** `<Simulation name="fraction-line" />`. Lead-in: "Choose 8 parts in each
  whole and 3 parts: the readout shows 0.375. Then choose 3 parts in each whole and 1 part.
  The decimal never ends, so it is shown rounded."

**`## Decimals to fractions`**
- $0.65 = \frac{65}{100} = \frac{13}{20}$
- $0.125 = \frac{125}{1000} = \frac{1}{8}$

**`## Calculating with decimals`**
- $0.3 \times 0.4 = 0.12$: work out $3 \times 4 = 12$, and the question has two decimal
  places.
- $4.5 \div 0.15 = 450 \div 15 = 30$: multiply both numbers by 100 first.
- Runnable code:

  ````md
  ```js run
  console.log(0.1 + 0.2);
  console.log((0.1 + 0.2).toFixed(2));
  ```
  ````

  Output: `0.30000000000000004`, `0.30`.
- `<Callout type="note">`: computers store decimals in binary, so tiny errors appear. Round
  when you show a result.

**`## Rounding`**
- `### Decimal places`
  - 3.14159 is 3.14 to 2 d.p. and 3.142 to 3 d.p.
  - 2.4951 is 2.50 to 2 d.p. Keep the zero: it shows the accuracy.
- `### Significant figures`
  - The first non-zero digit is the first significant figure.
  - 48760 is 49000 to 2 s.f. and 48800 to 3 s.f.
  - 0.004072 is 0.0041 to 2 s.f.
- Exercise. The starter prints `7.4`; changing it to `toFixed(2)` prints `7.38`.

  ````md
  ```js exercise expected="7.38" hint="toFixed(n) rounds to n decimal places."
  // Round 7.3846 to 2 decimal places.
  console.log((7.3846).toFixed(1));
  ```
  ````

**`## Estimating`**
- Round each number to 1 s.f.: $6.12 \times 39.8 \approx 6 \times 40 = 240$. The exact
  answer is 243.576.
- `<Callout type="tip">`: estimate first, so you can spot a misplaced decimal point.

**`## Common mistakes`**
- Thinking a longer decimal is bigger: 0.45 is less than 0.5.
- Dropping a needed zero: 2.4951 to 2 d.p. is 2.50, not 2.5.
- Losing the place value when rounding: 48760 to 2 s.f. is 49000, not 49.
- Counting leading zeros as significant figures.
- Misplacing the point: $0.3 \times 0.4$ is 0.12, not 1.2.

**`## Summary`**

---

### Lesson 6: `percentages`

```yaml
title: Percentages
description: Find percentages of amounts, percentage changes and original values with multipliers.
order: 6
duration: 30
level: basic
objectives:
  - Convert between percentages, fractions and decimals
  - Find a percentage of an amount
  - Calculate a percentage increase or decrease
  - Use multipliers for percentage changes
  - Find the original value after a percentage change
quiz:
  questions:
    - question: What is 30% of 70?
      options: ['21', '2.1', '210', '40']
      answer: '21'
      explanation: $0.3 \times 70 = 21$. Or 10% of 70 is 7, so 30% is $3 \times 7 = 21$.
    - question: A price rises from €50 to €60. What is the percentage increase?
      options: ['10%', '16.7%', '20%', '60%']
      answer: '20%'
      explanation: The change is €10, and $\frac{10}{50} = 0.2 = 20\%$. Always divide by the original value.
    - question: Which multiplier gives a 15% decrease?
      options: ['0.15', '0.85', '1.15', '1.85']
      answer: '0.85'
      explanation: After a 15% decrease, $100\% - 15\% = 85\%$ is left, so multiply by 0.85.
    - question: After a 25% discount a game costs €36. What was the original price?
      options: ['€45', '€48', '€27', '€61']
      answer: '€48'
      explanation: The sale price is 75% of the original, so the original is $36 \div 0.75 = 48$ euros.
    - question: A price goes up by 10% and then down by 10%. What happens overall?
      options: ['It is unchanged', 'It is 1% lower', 'It is 1% higher', 'It is 20% lower']
      answer: 'It is 1% lower'
      explanation: $1.1 \times 0.9 = 0.99$, so the final price is 99% of the original.
```

Inside math, write `\%` (KaTeX treats a bare `%` as a comment). In plain text, `%` is fine.

**`## What a percentage is`**
- "Per cent" means "per hundred": $35\% = \frac{35}{100} = 0.35 = \frac{7}{20}$.
- Conversion table:

  | Percentage | Fraction | Decimal |
  |---|---|---|
  | 50% | 1/2 | 0.5 |
  | 25% | 1/4 | 0.25 |
  | 10% | 1/10 | 0.1 |
  | 12.5% | 1/8 | 0.125 |
  | 150% | 3/2 | 1.5 |

  Write the fractions in math, e.g. `$\frac{1}{2}$`. Percentages above 100% are allowed.

**`## Percentage of an amount`**
- 15% of 80 is $0.15 \times 80 = 12$. Mentally: 10% is 8 and 5% is 4, so 12.
- One amount as a percentage of another: 18 out of 24 is $\frac{18}{24} = 0.75 = 75\%$.

**`## Percentage change`**
- Percentage change = $\frac{\text{change}}{\text{original}} \times 100\%$.
- A price goes from €40 to €46: $\frac{6}{40} = 0.15$, a 15% increase.
- A population goes from 2500 to 2150: $\frac{-350}{2500} = -0.14$, a 14% decrease.
- `<Callout type="warning">`: divide by the **original** value, not the new one.

**`## Multipliers`**
- An increase of $p\%$ means multiplying by $1 + \frac{p}{100}$. A decrease of $p\%$ means
  multiplying by $1 - \frac{p}{100}$.
- A salary of €1800 rises by 5%: $1800 \times 1.05 = 1890$, so €1890.
- A €65 jacket at 20% off: $65 \times 0.8 = 52$, so €52.

**`## Reverse percentages`**
- After a 20% discount the price is €52, so the original is $52 \div 0.8 = 65$, so €65. It is not
  $52 \times 1.2 = 62.40$.
- A price including 11% tax is €333, so the price before tax is $333 \div 1.11 = 300$, so €300.

**`## Repeated percentage change`**
- €200 goes up by 10% and then down by 10%: $200 \times 1.1 = 220$, then
  $220 \times 0.9 = 198$. Overall that is $\times 0.99$, a 1% decrease.
- Compound interest: €1000 at 5% a year for 3 years gives
  $1000 \times 1.05^3 = 1157.625$, about €1157.63. Add one sentence: this is exponential
  growth, which gets its own chapter later.
- Exercise. The starter prints `2010.00 / 2020.00 / 2030.00`. The fixes `amount * 1.1` and
  `amount + amount * 0.1` both print the expected output (checked in Node).

  ````md
  ```js exercise expected="2200.00\n2420.00\n2662.00" hint="A 10% increase means multiplying by 1.1."
  // €2000 grows by 10% each year. Print the amount after each of 3 years.
  let amount = 2000;
  for (let year = 1; year <= 3; year++) {
    amount = amount + 10;
    console.log(amount.toFixed(2));
  }
  ```
  ````

**`## Common mistakes`**
- Dividing by the new value when working out a percentage change.
- Reversing a percentage by applying it to the new value (€52 × 1.2) instead of dividing by
  the multiplier.
- Adding successive percentages: +10% and then −10% is not "no change".
- Using 0.15 as the multiplier for a 15% decrease; it should be 0.85.
- Confusing 0.5% with 0.5 (which is 50%).

**`## Summary`**

---

## Part B: Designer brief, the number line

### Why this part

The number line is the picture behind integers, fractions, decimals and, later, inequalities
and limits. Batch 1 uses it in 3 of the 6 lessons, and the roadmap reuses it in
`algebra/linear-inequalities`. A fraction-only visualiser would serve one lesson.

### One component, two modes

The component is `NumberLineSim`, registered under two simulation names:

| Simulation name | Mode | Embedded in |
|---|---|---|
| `number-line` | integer jumps | `arithmetic/negative-numbers` |
| `fraction-line` | fractions | `arithmetic/fractions`, `arithmetic/decimals` |

Both modes share the axis drawing, the colours, the readout panel and the card layout. A
later batch adds an `inequality` mode (an open or closed endpoint plus a shaded ray), so
keep the layout open to a third mode.

### Mode 1: `number-line` (integer jumps)

**What the student should learn.** Adding a positive number moves right, and adding a
negative number moves left. Subtracting is the same as adding the opposite, so
$3 - (-4)$ lands where $3 + 4$ does. The answer is a position on the line.

**What the student can change:**

- **Start number**: a slider from −10 to 10, step 1, default **−3**.
- **Operation**: two options, **+** (accessible name "Add") and **−** ("Subtract"). Default
  **+**.
- **Second number**: a slider from −10 to 10, step 1, default **5**.
- **Reset**: restores the defaults.

There is no Play button: the picture updates as the values change.

**What it must show:**

- **The axis.** It runs from −20 to 20, so every result fits, with a tick at every integer.
  At minimum, label 0 and every multiple of 5; on wide screens every integer may be
  labelled. Use a real minus sign (−).
- **The start point**: a neutral marker with a small "start" label, as in the
  uniform-motion simulation.
- **The jump**: an arrow from the start to the result, above the axis, labelled with the
  move, e.g. "+5" or "4 right". Its direction must be obvious without colour.
- **The result point**: in the brand colour.
- **The equation readout**, in a monospace font, e.g. `−3 + 5 = 2` or `3 − (−4) = 7`. The
  second number goes in brackets when it is negative. Mark the element `data-readout`.
- **An explanation line** under the equation. Proposed English text; refine it and give
  Indonesian:
  - + with b > 0: "Adding 5 means moving 5 to the right."
  - + with b < 0: "Adding −4 means moving 4 to the left."
  - − with b > 0: "Subtracting 5 means moving 5 to the left."
  - − with b < 0: "Subtracting −4 is the same as adding 4: move 4 to the right."
  - b = 0: "Adding 0 leaves the number where it is." / "Subtracting 0 leaves the number
    where it is."
- **The SVG's accessible name**, e.g. "Number line from −20 to 20. Start at −3, move 5 to
  the right, end at 2."

### Mode 2: `fraction-line` (fractions)

**What the student should learn.**

- $\frac{n}{d}$ means $n$ steps of size $\frac{1}{d}$ from 0.
- Equivalent fractions land on the same point.
- One point can be written as a fraction, in simplest form, as a mixed number and as a
  decimal.
- Some decimals end, and some recur.

**What the student can change:**

- **Parts in each whole** ($d$): a slider from 1 to 12, step 1, default **4**.
- **Number of parts** ($n$): a slider from 0 to $3d$, step 1, default **3**. When $d$
  changes, keep $n$ and clamp it to $3d$. Keep this rule simple and predictable; don't try
  to keep the point's position.
- **Reset**: restores the defaults.

**What it must show:**

- **The axis** from 0 to 3, with 0, 1, 2 and 3 labelled. There is a minor tick at every
  $\frac{1}{d}$, so at $d = 12$ there are 36 small steps; check this is legible at 375 px.
- **The steps** from 0 to $\frac{n}{d}$, marked as $n$ visible segments (for example
  alternating shades, or small arcs), and a point at $\frac{n}{d}$ in the brand colour.
- **A fraction label** at the point. A stacked fraction is fine if it stays readable.
- **The readout** (`data-readout`), built by these rules in this order:
  1. Always show `n/d`.
  2. If the fraction simplifies and the simplest denominator isn't 1, add
     `= n'/d'`.
  3. If $n$ is a multiple of $d$, add `= k` (a whole number) and stop.
  4. If $n' > d'$, add the mixed number `= w r/d'`.
  5. Add the decimal. Show it exactly if it terminates (with $d \le 12$ that is never more
     than 3 decimal places). Otherwise show `≈` and the value rounded to 3 decimal places,
     with the word "recurring".

  Reference cases (English; Indonesian uses a decimal comma):

  | n/d | Readout |
  |---|---|
  | 3/4 (default) | `3/4 = 0.75` |
  | 6/4 | `6/4 = 3/2 = 1 1/2 = 1.5` |
  | 8/4 | `8/4 = 2` |
  | 0/5 | `0/5 = 0` |
  | 1/3 | `1/3 ≈ 0.333 (recurring)` |
  | 10/6 | `10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)` |
  | 3/8 | `3/8 = 0.375` |
  | 7/12 | `7/12 ≈ 0.583 (recurring)` |

  You may present mixed numbers and fractions more nicely, for example as stacked digits.
  If you do, also give a plain-text form for the `data-readout` text, so tests and screen
  readers get one clear string.
- **The SVG's accessible name**, e.g. "Number line from 0 to 3 split into quarters. The
  point is at 3/4, which is 0.75."

### Constraints

- **Look.** Match `src/components/sims/UniformMotionSim.tsx`:
  - a rounded card with a border (`rounded-2xl border p-4 sm:p-5`), a title and a one-line
    instruction at the top;
  - native range sliders through `SimSlider` (visible label, value shown at the right,
    `aria-valuetext`);
  - buttons in the same styles: brand-filled primary, bordered secondary;
  - a readout panel `bg-slate-50 dark:bg-slate-900` in a monospace font;
  - HTML labels under the SVG, so the text stays readable at any width.

  No new colours outside the brand and slate scales, and no decorative effects.
- **Widths.** 375 px phones up to desktop, with no horizontal page scroll. Say how the
  controls stack at 375 px (one column) and at ≥ 640 px (the uniform-motion simulation uses
  `sm:grid-cols-3`). Say how tick labels thin out at narrow widths.
- **Keyboard.** Everything works by keyboard. Sliders use the arrow keys and Home/End. The
  operation toggle is a radio group (arrow keys move between options) or two toggle
  buttons with `aria-pressed`; pick one and say why. Focus rings must be visible. Tab order
  follows the visual order.
- **Screen readers.** Each control has an accessible name and a spoken value. The readout
  panel is `aria-live="polite"`.
- **Motion.** If the jump arrow or the point animates, keep it under about 200 ms and turn
  it off under `prefers-reduced-motion`.
- **Light and dark mode.** Give the colour (Tailwind class) for every element in both modes.
  The arrow and points must meet at least 3:1 contrast against the card in both.
- **Languages.** Interface strings come in English and Indonesian. List every string
  (titles, instructions, control labels, spoken values, operation names, explanation
  sentences, the readout words "recurring"/"start", accessible descriptions) in a two-column
  table, English and Indonesian. Indonesian uses a decimal comma (`0,75`, `≈ 0,333`).
  Interface text follows the page language: on `/id/` it is Indonesian even inside an
  English (untranslated) lesson.

### What to deliver

A **written UI spec** (Markdown, no code), saved as
`docs/curriculum/batch-1-number-line-ui-spec.md`. It covers:

1. Layout at 375 px and at ≥ 1024 px for each mode (an ASCII sketch or a precise
   description).
2. Each control: type, label, range, default, keyboard behaviour, accessible name.
3. States: the defaults; extreme values (−10 − 10 = −20; 36/12 = 3); b = 0; n = 0; reset.
4. Exact readout formats and all strings in English and Indonesian.
5. Colours and sizes for light and dark mode.
6. Anything in this brief you'd change, with the reason.

---

## Part C: Coder brief

Work in this order. Don't change lesson ids.

### Step 1: Chapter and subject files

- **Create** `src/content/chapters/mathematics/arithmetic.yaml`:

  ```yaml
  title: Arithmetic
  description: Negative numbers, order of operations, factors, fractions, decimals and percentages.
  order: 1
  ```

  There is no Indonesian chapter file; the `/id/` page falls back to English.
- **Edit** `src/content/chapters/mathematics/algebra.yaml`: change `order: 1` to
  `order: 4` (its final place in the roadmap). Leave everything else, and leave
  `linear-equations.mdx` (including its `order: 1`) untouched.
- **Update the subject descriptions.** The current ones speak only of algebra.
  - `src/content/subjects/mathematics.yaml`:

    ```yaml
    description: Build strong foundations, from arithmetic to algebra and beyond.
    ```

  - `src/content/id/subjects/mathematics.yaml`:

    ```yaml
    description: Bangun dasar yang kuat, dari aritmetika ke aljabar dan seterusnya.
    ```

### Step 2: The six lessons

Write the lessons from Part A, in `src/content/lessons/mathematics/arithmetic/`:
`negative-numbers.mdx`, `order-of-operations.mdx`, `factors-and-multiples.mdx`,
`fractions.mdx`, `decimals.mdx`, `percentages.mdx`.

- Leave the `<Simulation>` lines as `{/* SIM: … */}` comments for now.
- Run `npm run build` after each lesson; it catches quiz and YAML mistakes.
- Check every code block's output in the browser (`npm run dev`).

### Step 3: Mark the language of quizzes and UI inside English content

On `/id/` pages of untranslated lessons, the content is English but the interface is
Indonesian. Mark each part with its own language. See `src/layouts/LessonLayout.astro`,
which already uses `contentLang` for the header and body.

- **Quiz section.** Give `<section aria-labelledby="quiz-title">` the attribute
  `lang={contentLang}`. Give its `<h2 id="quiz-title">` and the intro `<p>` the attribute
  `lang={lang}`, because they are interface text.
- **`src/components/quiz/Quiz.tsx`.** Every element whose text comes from `t(lang)` gets
  `lang={lang}`. That covers the progress line, Correct!/Not quite, the
  Next question/See results buttons, the result panel and its buttons. Questions, options
  and explanations keep no `lang` of their own and inherit `contentLang` from the section.
  The visible behaviour and the existing tests must not change.
- **Same problem elsewhere.** The batch-1 lessons are the first untranslated lessons with
  callouts, code runners and a simulation.
  - Callout label: add `lang={lang}` to the label element in
    `src/components/content/Callout.astro`.
  - Code runner: add `lang={lang}` on the root of `src/components/code/CodeRunner.tsx`.
  - New simulation: add `lang={lang}` on its root.

### Step 4: Logic for the number line, test first

Create `src/lib/math/number-line.ts` with pure functions, and `tests/unit/number-line.test.ts`
(Vitest). Use these signatures, or close ones:

- `applyMove(a, op: '+' | '-', b)`
  - `applyMove(-3, '+', 5) === 2`
  - `applyMove(3, '-', -4) === 7`
  - `applyMove(-10, '-', 10) === -20`
- `moveDirection(op, b)`: `'right' | 'left' | 'none'`
  - `('-', -4)` → `'right'`
  - `('+', -4)` → `'left'`
  - `('+', 0)` → `'none'`
- `formatEquation(a, op, b, result, lang)`
  - `→ '−3 + 5 = 2'`
  - `'3 − (−4) = 7'`
  - Use a real minus sign (U+2212) and brackets around a negative second number.
- `gcd(a, b)`, `simplify(n, d)`: `simplify(6, 4)` → `[3, 2]`; `simplify(0, 5)` → `[0, 1]`.
- `terminates(n, d)`: `terminates(7, 40) === true`, `terminates(5, 12) === false`, and
  `terminates(6, 3) === true` (it simplifies to 2/1).
- `fractionReadout(n, d, lang)` returns the readout string. Test every row of the reference
  table in Part B, and add Indonesian cases:
  - `fractionReadout(6, 4, 'id')` → `'6/4 = 3/2 = 1 1/2 = 1,5'`
  - `fractionReadout(1, 3, 'id')` → `'1/3 ≈ 0,333 (berulang)'`, or the Designer's
    Indonesian word.

Adjust the exact strings to the Designer's spec once it arrives; the maths cases stay the
same.

### Step 5: Build the component, after the Designer's spec

- **Component.** Create `src/components/sims/NumberLineSim.tsx` with props
  `{ lang: Lang; mode: 'integers' | 'fractions' }`.
  - Reuse `SimSlider` and `lib/chart/scale.ts`.
  - The root has `data-simulation="number-line"` or `data-simulation="fraction-line"`,
    and `lang={lang}`.
  - The readout element has `data-readout`.
- **Strings.** Add a `numberLine` section to `src/i18n/en.ts` and `src/i18n/id.ts`, with
  every string from the spec. `id.ts` is typed by `Dictionary`, so `astro check` catches
  missing keys.
- **Registry.** In `src/components/sims/registry.ts`:
  `SIMULATIONS = ['uniform-motion', 'number-line', 'fraction-line']`.
- **`src/components/content/Simulation.astro`.** Render
  `<NumberLineSim client:visible lang={…} mode="integers" />` for `number-line` and
  `mode="fractions"` for `fraction-line`.
- **Authoring guide.** Add both names to the "Available simulations" table in
  `docs/authoring-guide.md`.

### Step 6: Embed the simulations

Replace the `{/* SIM: … */}` comments:

- `negative-numbers`: `number-line`
- `fractions`: `fraction-line`
- `decimals`: `fraction-line`

Keep a blank line before and after each one.

### Step 7: Tests

**Vitest**
- `tests/unit/number-line.test.ts`, from step 4.
- Extend `tests/unit/sim-registry.test.ts` to cover the two new names.

**Playwright** (`tests/e2e/`). Run against the build.

- **Lesson content.** In `lesson-content.spec.ts`, add the six arithmetic lessons to
  `LESSONS` with `math: true`. Use these headings:
  - negative-numbers: 'The number line', 'Absolute value', 'Adding and subtracting',
    'Multiplying and dividing'
  - order-of-operations: 'Why we need an order', 'The order of operations',
    'Powers and negative numbers', 'The fraction bar as brackets'
  - factors-and-multiples: 'Factors and multiples', 'Prime numbers', 'Prime factorisation',
    'Highest common factor and lowest common multiple'
  - fractions: 'Equivalent fractions', 'Mixed numbers', 'Adding and subtracting fractions',
    'Dividing fractions'
  - decimals: 'Place value', 'Fractions to decimals', 'Rounding', 'Estimating'
  - percentages: 'Percentage change', 'Multipliers', 'Reverse percentages',
    'Repeated percentage change'

  The existing loop then also checks that there is no horizontal scroll at 375 px.
- **Subject page.** On `/mathematics/`:
  - "Arithmetic" is shown under "Chapter 1" and "Algebra" under "Chapter 2".
  - The summary reads `2 chapters · 7 lessons · about … min`.
  - The six arithmetic lessons are listed in order.
- **Lesson navigation.**
  - `/mathematics/arithmetic/negative-numbers/` has no "Previous lesson" link, and its
    "Next lesson" link is Order of Operations.
  - `/mathematics/arithmetic/percentages/` has "Next lesson" → Linear Equations.
  - `/mathematics/algebra/linear-equations/` has "Previous lesson" → Percentages.
- **Quiz.** Answer the `negative-numbers` quiz correctly ('$3$' etc. render as KaTeX, so
  match the option buttons by their rendered text or by index). The lesson then shows as
  Completed on `/mathematics/`.
- **Language marking.**
  - On `/id/mathematics/arithmetic/negative-numbers/`:
    - `[data-translation-notice]` is visible;
    - `section[aria-labelledby="quiz-title"]` has `lang="en"`;
    - `#quiz-title` has `lang="id"` and the text "Uji pemahamanmu";
    - "Soal 1 dari 5" is visible inside an element whose nearest `[lang]` is `id`;
    - the number-line root has `lang="id"`.
  - On `/id/mathematics/algebra/linear-equations/`, the quiz section has `lang="id"`.
  - On `/mathematics/arithmetic/negative-numbers/`, the quiz section has `lang="en"`.
- **Simulation** (`number-line.spec.ts`, modelled on `simulation.spec.ts`).
  - Integer mode:
    - Shows the default readout `−3 + 5 = 2`.
    - Keyboard: set the start to 3, choose Subtract, set the second number to −4, and the
      readout is `3 − (−4) = 7`.
    - Reset restores `−3 + 5 = 2`.
    - Extremes: −10 − 10 = −20 stays on the axis; the result marker's box lies within the
      SVG.
  - Fraction mode:
    - Shows the default `3/4 = 0.75`.
    - Set 4 parts in each whole and 6 parts, and the readout is `6/4 = 3/2 = 1 1/2 = 1.5`.
    - 3 parts in each whole and 1 part shows `≈ 0.333`.
    - Decreasing parts in each whole clamps the number of parts.
  - On `/id/`: the Indonesian labels are shown and the decimal comma is used (`0,75`).
  - Both modes fit at a 375 px viewport without page overflow.
  - In dark mode, the simulation renders and its readout is visible.

### Done means

1. All six lessons, the chapter file and the simulation (both modes) are in place. Lesson
   ids are exactly `mathematics/arithmetic/{negative-numbers, order-of-operations,
   factors-and-multiples, fractions, decimals, percentages}`.
   `mathematics/algebra/linear-equations` is unchanged.
2. Every code exercise accepts its intended fix and rejects the starter code; checked by
   hand in the browser.
3. These are all green, with no new warnings from `astro check`:
   - `npm run build`
   - `npx astro check`
   - `npx vitest run`
   - `npx playwright test --trace off`
4. Report back:
   - anything in this brief you changed, and why;
   - any quiz or example you found wrong.
