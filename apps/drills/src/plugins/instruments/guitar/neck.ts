/** The guitar's neck: 6 strings in standard tuning, frets 0 to 15 (Q-21). */
export const STRINGS = [1, 2, 3, 4, 5, 6] as const;
export const FRETS = 15;
/** Open-string pitch classes, string 1 (high E) to string 6 (low E). */
export const OPEN_PC: Readonly<Record<number, number>> = { 1: 4, 2: 11, 3: 7, 4: 2, 5: 9, 6: 4 };
/** Open-string MIDI notes, for sound. */
export const OPEN_MIDI: Readonly<Record<number, number>> = {
  1: 64,
  2: 59,
  3: 55,
  4: 50,
  5: 45,
  6: 40,
};

export type StringSet = readonly number[];

export interface FretRange {
  readonly from: number;
  readonly to: number;
}

export const WHOLE_NECK: FretRange = { from: 0, to: FRETS };

export const singleStrings: StringSet[] = STRINGS.map((s) => [s]);
export const adjacentPairs: StringSet[] = [1, 2, 3, 4, 5].map((s) => [s, s + 1]);
export const anyPairs: StringSet[] = STRINGS.flatMap((a) =>
  STRINGS.filter((b) => b > a).map((b) => [a, b]),
);
export const adjacentTriples: StringSet[] = [1, 2, 3, 4].map((s) => [s, s + 1, s + 2]);
export const adjacentFours: StringSet[] = [1, 2, 3].map((s) => [s, s + 1, s + 2, s + 3]);
export const allSix: StringSet = [...STRINGS];

/** 5-fret windows from frets 1–5 up to 8–12 (lesson 1.5). */
export const positions: FretRange[] = [...Array(8).keys()].map((i) => ({ from: i + 1, to: i + 5 }));
export const openPosition: FretRange = { from: 0, to: 4 };

export function describeStrings(set: StringSet): string {
  if (set.length === 6) return 'All six';
  return set.join(' + ');
}

export function describeFrets(range: FretRange): string {
  if (range.from === 0 && range.to === FRETS) return 'Whole neck';
  if (range.from === 0) return `Open position (frets 0–${range.to})`;
  return `Frets ${range.from}–${range.to}`;
}

/** Every fret on a string inside a range where a pitch class sounds. */
export function fretsOf(string: number, pc: number, range: FretRange): number[] {
  const open = OPEN_PC[string]!;
  const out: number[] = [];
  for (let fret = range.from; fret <= range.to; fret++)
    if ((open + fret) % 12 === pc) out.push(fret);
  return out;
}
