import { describe, expect, it } from 'vitest';
import { deal, type Deck, type Pool } from './part';

const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 2 ** 32;
  return seed / 2 ** 32;
};

function run<T>(pool: Pool<T>, n: number, pinned = false, start?: T) {
  const rng = seeded(7);
  let value = start;
  let deck: Deck | undefined;
  const out: T[] = [];
  for (let i = 0; i < n; i++) {
    ({ value, deck } = deal({ pool, pinned, value }, deck, rng));
    out.push(value as T);
  }
  return out;
}

describe('deal (FR-11)', () => {
  it('never repeats an unpinned value back-to-back', () => {
    const out = run({ options: [1, 2, 3], order: 'random' }, 200);
    out.slice(1).forEach((v, i) => expect(v).not.toBe(out[i]));
  });

  it('keeps a pinned value (FR-4)', () => {
    expect(new Set(run({ options: [1, 2, 3], order: 'random' }, 20, true, 2))).toEqual(
      new Set([2]),
    );
  });

  it('deals in order, carrying on', () => {
    expect(run({ options: ['a', 'b', 'c'], order: 'in order' }, 5)).toEqual([
      'a',
      'b',
      'c',
      'a',
      'b',
    ]);
  });

  it('shuffles each option once before any repeats', () => {
    const out = run({ options: [0, 1, 2, 3, 4, 5], order: 'shuffle' }, 12);
    expect(new Set(out.slice(0, 6)).size).toBe(6);
    expect(new Set(out.slice(6)).size).toBe(6);
  });

  it('walks keys round the cycle of 4ths', () => {
    const out = run({ options: [...Array(12).keys()], order: 'cycle of 4ths' }, 13);
    out.slice(1).forEach((pc, i) => expect(pc).toBe((out[i]! + 5) % 12));
  });

  it('repeats each value for its passes', () => {
    expect(run({ options: ['a', 'b'], order: 'in order', passes: 2 }, 6)).toEqual([
      'a',
      'a',
      'b',
      'b',
      'a',
      'a',
    ]);
  });

  it('keeps range values inside the range (FR-7)', () => {
    const out = run<number>({ options: { min: 70, max: 120, step: 5 }, order: 'random' }, 100);
    out.forEach((v) => {
      expect(v).toBeGreaterThanOrEqual(70);
      expect(v).toBeLessThanOrEqual(120);
      expect(v % 5).toBe(0);
    });
    out.slice(1).forEach((v, i) => expect(v).not.toBe(out[i]));
  });
});
