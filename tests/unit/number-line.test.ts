import { describe, expect, it } from 'vitest';
import {
  applyMove,
  explainMove,
  formatEquation,
  formatInteger,
  fractionDescription,
  fractionReadout,
  fractionReadoutParts,
  fractionValue,
  gcd,
  hopPath,
  integerDescription,
  jump,
  jumpLabel,
  moveDirection,
  simplify,
  stepsCaption,
  terminates,
} from '../../src/lib/math/number-line';
import { t } from '../../src/i18n';

describe('applyMove', () => {
  it('adds or subtracts the second number', () => {
    expect(applyMove(-3, '+', 5)).toBe(2);
    expect(applyMove(3, '-', -4)).toBe(7);
    expect(applyMove(4, '+', -9)).toBe(-5);
  });

  it('reaches both ends of the axis', () => {
    expect(applyMove(-10, '-', 10)).toBe(-20);
    expect(applyMove(10, '+', 10)).toBe(20);
  });
});

describe('moveDirection', () => {
  it('is right when the move adds a positive amount', () => {
    expect(moveDirection('+', 5)).toBe('right');
    expect(moveDirection('-', -4)).toBe('right');
  });

  it('is left when the move adds a negative amount', () => {
    expect(moveDirection('+', -4)).toBe('left');
    expect(moveDirection('-', 5)).toBe('left');
  });

  it('is none for a move of zero', () => {
    expect(moveDirection('+', 0)).toBe('none');
    expect(moveDirection('-', 0)).toBe('none');
  });
});

describe('formatEquation', () => {
  it('uses a real minus sign (U+2212) for signs and for subtracting', () => {
    expect(formatEquation(-3, '+', 5, 2, 'en')).toBe('−3 + 5 = 2');
    expect(formatEquation(-10, '-', 10, -20, 'en')).toBe('−10 − 10 = −20');
    expect(formatEquation(-3, '+', 5, 2, 'en')).not.toContain('-');
  });

  it('puts a negative second number in brackets', () => {
    expect(formatEquation(3, '-', -4, 7, 'en')).toBe('3 − (−4) = 7');
    expect(formatEquation(4, '+', -9, -5, 'en')).toBe('4 + (−9) = −5');
  });

  it('writes zero without a sign', () => {
    expect(formatEquation(3, '-', 0, 3, 'en')).toBe('3 − 0 = 3');
    expect(formatEquation(-2, '+', 2, 0, 'en')).toBe('−2 + 2 = 0');
  });

  it('is the same in Indonesian, as integers have no decimal separator', () => {
    expect(formatEquation(3, '-', -4, 7, 'id')).toBe('3 − (−4) = 7');
  });
});

describe('gcd', () => {
  it('finds the highest common factor', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(gcd(84, 360)).toBe(12);
    expect(gcd(7, 12)).toBe(1);
  });

  it('treats zero as divisible by everything', () => {
    expect(gcd(0, 5)).toBe(5);
    expect(gcd(5, 0)).toBe(5);
  });
});

describe('simplify', () => {
  it('divides the top and the bottom by their HCF', () => {
    expect(simplify(6, 4)).toEqual([3, 2]);
    expect(simplify(18, 24)).toEqual([3, 4]);
    expect(simplify(8, 4)).toEqual([2, 1]);
  });

  it('leaves a fraction in simplest form unchanged', () => {
    expect(simplify(3, 4)).toEqual([3, 4]);
  });

  it('writes zero as 0/1', () => {
    expect(simplify(0, 5)).toEqual([0, 1]);
  });
});

describe('terminates', () => {
  it('is true when the simplest denominator has only the prime factors 2 and 5', () => {
    expect(terminates(7, 40)).toBe(true);
    expect(terminates(3, 8)).toBe(true);
    expect(terminates(0, 7)).toBe(true);
  });

  it('is false when the simplest denominator has another prime factor', () => {
    expect(terminates(5, 12)).toBe(false);
    expect(terminates(1, 3)).toBe(false);
  });

  it('simplifies first', () => {
    expect(terminates(6, 3)).toBe(true);
    expect(terminates(3, 12)).toBe(true);
  });
});

describe('fractionReadout', () => {
  it.each([
    [3, 4, '3/4 = 0.75'],
    [6, 4, '6/4 = 3/2 = 1 1/2 = 1.5'],
    [8, 4, '8/4 = 2'],
    [0, 5, '0/5 = 0'],
    [1, 3, '1/3 ≈ 0.333 (recurring)'],
    [10, 6, '10/6 = 5/3 = 1 2/3 ≈ 1.667 (recurring)'],
    [3, 8, '3/8 = 0.375'],
    [7, 12, '7/12 ≈ 0.583 (recurring)'],
    [5, 4, '5/4 = 1 1/4 = 1.25'],
    [2, 6, '2/6 = 1/3 ≈ 0.333 (recurring)'],
    [36, 12, '36/12 = 3'],
    [1, 11, '1/11 ≈ 0.091 (recurring)'],
    [2, 1, '2/1 = 2'],
    [1, 5, '1/5 = 0.2'],
  ])('reads %i/%i in English', (n, d, expected) => {
    expect(fractionReadout(n, d, 'en')).toBe(expected);
  });

  it.each([
    [6, 4, '6/4 = 3/2 = 1 1/2 = 1,5'],
    [1, 3, '1/3 ≈ 0,333 (berulang)'],
    [3, 4, '3/4 = 0,75'],
    [8, 4, '8/4 = 2'],
    [0, 5, '0/5 = 0'],
    [10, 6, '10/6 = 5/3 = 1 2/3 ≈ 1,667 (berulang)'],
    [3, 8, '3/8 = 0,375'],
    [7, 12, '7/12 ≈ 0,583 (berulang)'],
    [5, 4, '5/4 = 1 1/4 = 1,25'],
    [2, 6, '2/6 = 1/3 ≈ 0,333 (berulang)'],
    [1, 11, '1/11 ≈ 0,091 (berulang)'],
  ])('reads %i/%i in Indonesian, with a decimal comma', (n, d, expected) => {
    expect(fractionReadout(n, d, 'id')).toBe(expected);
  });

  it('handles every fraction the simulation can show', () => {
    for (let d = 1; d <= 12; d++) {
      for (let n = 0; n <= 3 * d; n++) {
        const text = fractionReadout(n, d, 'en');
        expect(text.startsWith(`${n}/${d} `)).toBe(true);
        const last = text.split(/ [=≈] /).pop()!.replace(' (recurring)', '');
        // The final value is the decimal (or the whole number), close to n/d.
        expect(Math.abs(Number(last) - n / d)).toBeLessThan(0.0005);
        // An exact decimal never needs more than 3 places when d ≤ 12.
        if (!text.includes('≈')) expect(last.split('.')[1]?.length ?? 0).toBeLessThanOrEqual(3);
      }
    }
  });
});

describe('fractionReadoutParts', () => {
  it('splits the readout so it can wrap only before = or ≈', () => {
    expect(fractionReadoutParts(10, 6, 'en')).toEqual(['10/6', '= 5/3', '= 1 2/3', '≈ 1.667 (recurring)']);
    expect(fractionReadoutParts(3, 4, 'en')).toEqual(['3/4', '= 0.75']);
  });

  it('joins with single spaces into the readout', () => {
    for (const [n, d] of [[3, 4], [6, 4], [0, 5], [10, 6], [36, 12]]) {
      expect(fractionReadoutParts(n, d, 'id').join(' ')).toBe(fractionReadout(n, d, 'id'));
    }
  });
});

describe('fractionValue', () => {
  it('is the whole number, the exact decimal, or "about" the rounded decimal', () => {
    expect(fractionValue(8, 4, 'en')).toBe('2');
    expect(fractionValue(0, 5, 'en')).toBe('0');
    expect(fractionValue(3, 4, 'en')).toBe('0.75');
    expect(fractionValue(3, 4, 'id')).toBe('0,75');
    expect(fractionValue(1, 3, 'en')).toBe('about 0.333');
    expect(fractionValue(1, 3, 'id')).toBe('sekitar 0,333');
  });
});

describe('formatInteger', () => {
  it('uses a real minus sign and never writes −0', () => {
    expect(formatInteger(-3)).toBe('−3');
    expect(formatInteger(5)).toBe('5');
    expect(formatInteger(-0)).toBe('0');
  });
});

describe('integer mode sentences', () => {
  it.each([
    ['+', 5, 'Adding 5 means moving 5 to the right.', '5 right →'],
    ['+', -4, 'Adding −4 means moving 4 to the left.', '← 4 left'],
    ['-', 5, 'Subtracting 5 means moving 5 to the left.', '← 5 left'],
    ['-', -4, 'Subtracting −4 is the same as adding 4: move 4 to the right.', '4 right →'],
    ['+', 0, 'Adding 0 leaves the number where it is.', 'no move'],
    ['-', 0, 'Subtracting 0 leaves the number where it is.', 'no move'],
  ] as const)('explains %s %i in English', (op, b, explanation, label) => {
    expect(explainMove(op, b, 'en')).toBe(explanation);
    expect(jumpLabel(op, b, 'en')).toBe(label);
  });

  it.each([
    ['+', 5, 'Menambahkan 5 berarti bergerak 5 satuan ke kanan.', '5 ke kanan →'],
    ['+', -4, 'Menambahkan −4 berarti bergerak 4 satuan ke kiri.', '← 4 ke kiri'],
    ['-', 5, 'Mengurangi dengan 5 berarti bergerak 5 satuan ke kiri.', '← 5 ke kiri'],
    ['-', -4, 'Mengurangi dengan −4 sama dengan menambah 4: bergerak 4 satuan ke kanan.', '4 ke kanan →'],
    ['+', 0, 'Menambahkan 0 membuat bilangannya tetap di tempat.', 'tidak bergerak'],
    ['-', 0, 'Mengurangi dengan 0 membuat bilangannya tetap di tempat.', 'tidak bergerak'],
  ] as const)('explains %s %i in Indonesian', (op, b, explanation, label) => {
    expect(explainMove(op, b, 'id')).toBe(explanation);
    expect(jumpLabel(op, b, 'id')).toBe(label);
  });

  it('describes the picture for screen readers', () => {
    expect(integerDescription(-3, '+', 5, 'en')).toBe(
      'Number line from −20 to 20. Start at −3, move 5 to the right, end at 2.',
    );
    expect(integerDescription(-3, '+', 5, 'id')).toBe(
      'Garis bilangan dari −20 sampai 20. Mulai di −3, bergerak 5 satuan ke kanan, berakhir di 2.',
    );
    expect(integerDescription(-3, '+', 0, 'en')).toBe(
      'Number line from −20 to 20. Start at −3, do not move, end at −3.',
    );
    expect(integerDescription(3, '-', 5, 'en')).toBe(
      'Number line from −20 to 20. Start at 3, move 5 to the left, end at −2.',
    );
  });
});

describe('fraction mode sentences', () => {
  it('captions the steps', () => {
    expect(stepsCaption(3, 4, 'en')).toBe('3 steps of 1/4 from 0.');
    expect(stepsCaption(1, 3, 'en')).toBe('1 step of 1/3 from 0.');
    expect(stepsCaption(2, 1, 'en')).toBe('2 steps of 1 from 0.');
    expect(stepsCaption(0, 5, 'en')).toBe('0 steps: the point stays at 0.');
    expect(stepsCaption(1, 3, 'id')).toBe('1 langkah sebesar 1/3 dari 0.');
    expect(stepsCaption(0, 5, 'id')).toBe('0 langkah: titiknya tetap di 0.');
  });

  it('describes the picture for screen readers', () => {
    expect(fractionDescription(3, 4, 'en')).toBe(
      'Number line from 0 to 3, each whole split into 4 equal parts. The point is at 3/4, which is 0.75.',
    );
    expect(fractionDescription(1, 3, 'id')).toBe(
      'Garis bilangan dari 0 sampai 3, setiap satu utuh dibagi menjadi 3 bagian sama besar. Titiknya di 1/3, yaitu sekitar 0,333.',
    );
    expect(fractionDescription(8, 4, 'en')).toMatch(/The point is at 8\/4, which is 2\.$/);
    expect(fractionDescription(2, 1, 'en')).toBe(
      'Number line from 0 to 3, marked at every whole number. The point is at 2/1, which is 2.',
    );
  });

  it('gives the spoken slider values', () => {
    const en = t('en').numberLine;
    const id = t('id').numberLine;
    expect(en.partsPerWholeValue(1)).toBe('1 part in each whole');
    expect(en.partsPerWholeValue(4)).toBe('4 parts in each whole');
    expect(en.partsValue(0)).toBe('0 parts');
    expect(en.partsValue(1)).toBe('1 part');
    expect(id.partsPerWholeValue(4)).toBe('4 bagian tiap satu utuh');
    expect(id.partsValue(3)).toBe('3 bagian');
  });
});

describe('jump', () => {
  it('rises from the start ring and lands on the result', () => {
    const j = jump(100, 200);
    expect(j.path).toBe('M 100 36 Q 150 -12 200 37');
    expect(j.head[0]).toEqual([200, 37]);
  });

  it('keeps the arc between 8 and 24 px high', () => {
    expect(jump(100, 105).path).toBe('M 100 36 Q 102.5 20 105 37');
    expect(jump(0, 1000).path).toBe('M 0 36 Q 500 -12 1000 37');
  });

  it('points the arrowhead along the end of the arc, 8 px long and 8 px wide', () => {
    const [[tx, ty], [ax, ay], [bx, by]] = jump(300, 100).head;
    const baseX = (ax + bx) / 2;
    const baseY = (ay + by) / 2;
    expect(Math.hypot(tx - baseX, ty - baseY)).toBeCloseTo(8);
    expect(Math.hypot(ax - bx, ay - by)).toBeCloseTo(8);
    // Moving left, the head comes down from the upper right.
    expect(baseX).toBeGreaterThan(tx);
    expect(baseY).toBeLessThan(ty);
  });
});

describe('hopPath', () => {
  it('draws one bump between two neighbouring ticks', () => {
    expect(hopPath(16, 36, 10)).toBe('M 16 28 Q 26 8 36 28');
  });
});
