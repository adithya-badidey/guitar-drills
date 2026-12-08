/**
 * Part: everything that's dealt (design Section 5.1).
 * One pool, one order, one pin and one value, for every piece of a drill.
 */

export type Rng = () => number;

export interface NumberRange {
  readonly min: number;
  readonly max: number;
  readonly step?: number;
}

export type Order =
  | 'random'
  /** each option once before any repeats */
  | 'shuffle'
  /** the pool's own order, carrying on from the last drill */
  | 'in order'
  /** keys round the cycle of 4ths, from a random start */
  | 'cycle of 4ths';

export interface Pool<T = unknown> {
  readonly options: readonly T[] | NumberRange;
  readonly order: Order;
  /** drills per value before moving on (default 1) */
  readonly passes?: number;
}

export interface Part<T = unknown> {
  readonly pool: Pool<T>;
  readonly pinned: boolean;
  readonly value: T;
}

/** Where an ordered pool has got to, so the next drill carries on from there. */
export interface Deck {
  readonly position: number;
  readonly passesLeft: number;
  /** remaining options of a shuffle, as indexes */
  readonly bag: readonly number[];
}

export const isRange = <T>(options: Pool<T>['options']): options is NumberRange =>
  !Array.isArray(options);

/** Stable identity for comparing dealt values. */
export const valueKey = (value: unknown): string => JSON.stringify(value);

export const sameValue = (a: unknown, b: unknown): boolean => valueKey(a) === valueKey(b);

export function poolSize(pool: Pool): number {
  if (!isRange(pool.options)) return pool.options.length;
  const { min, max, step = 1 } = pool.options;
  return Math.floor((max - min) / step) + 1;
}

export function inPool<T>(pool: Pool<T>, value: T): boolean {
  if (isRange(pool.options)) {
    const { min, max } = pool.options;
    return typeof value === 'number' && value >= min && value <= max;
  }
  return pool.options.some((o) => sameValue(o, value));
}

const pick = (rng: Rng, n: number): number => Math.min(n - 1, Math.floor(rng() * n));

/** A pitch class's place on the cycle of 4ths starting from C: C F B♭ E♭ … */
const fourthsIndex = (pc: number): number => (pc * 5) % 12;

/**
 * Deals one value from a pool (FR-11). A pinned part keeps its value; an unpinned
 * part takes the next value in the pool's order, never repeating back-to-back when
 * the pool has more than one option.
 */
export function deal<T>(
  part: { pool: Pool<T>; pinned: boolean; value: T | undefined },
  deck: Deck | undefined,
  rng: Rng,
): { value: T; deck: Deck | undefined } {
  const { pool } = part;
  if (part.pinned && part.value !== undefined) return { value: part.value, deck };

  const passes = Math.max(1, pool.passes ?? 1);
  if (deck && deck.passesLeft > 1 && part.value !== undefined && inPool(pool, part.value)) {
    return { value: part.value, deck: { ...deck, passesLeft: deck.passesLeft - 1 } };
  }

  if (isRange(pool.options)) {
    const { min, max, step = 1 } = pool.options;
    const count = poolSize(pool);
    let value = min + pick(rng, count) * step;
    if (count > 1 && value === part.value)
      value = min + ((pick(rng, count - 1) + 1 + (value - min) / step) % count) * step;
    return { value: Math.min(max, value) as T, deck: { position: 0, passesLeft: passes, bag: [] } };
  }

  const options = pool.options;
  if (options.length === 0) throw new Error('A pool is never empty');
  const previous =
    part.value === undefined ? -1 : options.findIndex((o) => sameValue(o, part.value));
  let index: number;

  switch (pool.order) {
    case 'in order': {
      index = deck
        ? (deck.position + 1) % options.length
        : previous >= 0
          ? (previous + 1) % options.length
          : 0;
      break;
    }
    case 'cycle of 4ths': {
      // Options are pitch classes; walk them round the cycle, starting at random.
      const sorted = [...options.keys()].sort(
        (a, b) => fourthsIndex(options[a] as number) - fourthsIndex(options[b] as number),
      );
      const at = deck ? (deck.position + 1) % sorted.length : pick(rng, sorted.length);
      return { value: options[sorted[at]!]!, deck: { position: at, passesLeft: passes, bag: [] } };
    }
    case 'shuffle': {
      let bag = deck?.bag.length ? [...deck.bag] : [...options.keys()];
      if (bag.length > 1) bag = bag.filter((i) => i !== previous);
      index = bag[pick(rng, bag.length)]!;
      const rest = (deck?.bag.length ? deck.bag : [...options.keys()]).filter((i) => i !== index);
      return { value: options[index]!, deck: { position: index, passesLeft: passes, bag: rest } };
    }
    default: {
      index = pick(rng, options.length);
      if (options.length > 1 && index === previous)
        index = (index + 1 + pick(rng, options.length - 1)) % options.length;
    }
  }
  return { value: options[index]!, deck: { position: index, passesLeft: passes, bag: [] } };
}
