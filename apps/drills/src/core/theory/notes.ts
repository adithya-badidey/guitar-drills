/**
 * Notes are always a letter plus an accidental, never just a pitch number,
 * so G♭ and F♯ stay distinct in every key (design Section 3.2).
 */

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
export type Letter = (typeof LETTERS)[number];

/** Semitones above C of each natural letter. */
const NATURAL = [0, 2, 4, 5, 7, 9, 11] as const;

export interface Note {
  readonly letter: Letter;
  /** -2 = double flat … +2 = double sharp */
  readonly acc: number;
}

/** A pitch class, 0 (C) to 11 (B). */
export type PitchClass = number;

export const mod = (n: number, m: number): number => ((n % m) + m) % m;

export const letterIndex = (letter: Letter): number => LETTERS.indexOf(letter);

export const pitchClass = (n: Note): PitchClass => mod(NATURAL[letterIndex(n.letter)]! + n.acc, 12);

const ACC_TEXT: Record<string, number> = {
  '': 0,
  b: -1,
  '♭': -1,
  bb: -2,
  '♭♭': -2,
  '𝄫': -2,
  '#': 1,
  '♯': 1,
  '##': 2,
  '♯♯': 2,
  x: 2,
  '𝄪': 2,
};

/** Parses "E", "Eb", "E♭", "F#", "Bbb". */
export function note(text: string): Note {
  const letter = text[0]?.toUpperCase() as Letter;
  const acc = ACC_TEXT[text.slice(1)];
  if (!LETTERS.includes(letter) || acc === undefined) throw new Error(`Not a note: "${text}"`);
  return { letter, acc };
}

const ACC_SYMBOL: Record<number, string> = { [-2]: '𝄫', [-1]: '♭', 0: '', 1: '♯', 2: '𝄪' };

export function noteName(n: Note): string {
  const symbol = ACC_SYMBOL[n.acc] ?? (n.acc < 0 ? '♭' : '♯').repeat(Math.abs(n.acc));
  return n.letter + symbol;
}

export const sameNote = (a: Note, b: Note): boolean => a.letter === b.letter && a.acc === b.acc;

/** An interval as letter steps plus semitones, so spelling survives transposition. */
export interface Interval {
  readonly steps: number;
  readonly semitones: number;
}

/** Moves a note up by an interval, keeping the spelling the interval implies. */
export function transpose(n: Note, by: Interval): Note {
  const fromIndex = letterIndex(n.letter);
  const toIndex = mod(fromIndex + by.steps, 7);
  const target = pitchClass(n) + by.semitones;
  let acc = mod(target - NATURAL[toIndex]!, 12);
  if (acc > 6) acc -= 12;
  return { letter: LETTERS[toIndex]!, acc };
}

/** Semitones of each major-scale degree, 1 to 7. */
const MAJOR_SEMITONES = [0, 2, 4, 5, 7, 9, 11] as const;

export interface Degree {
  /** 1-based scale degree, may exceed 7 (9, 11, 13) */
  readonly number: number;
  readonly acc: number;
}

/** Parses a degree such as "3", "b3", "#4", "bb7", "b9". */
export function degree(text: string): Degree {
  const match = /^([b#♭♯]*)(\d+)$/.exec(text);
  if (!match) throw new Error(`Not a degree: "${text}"`);
  const acc = [...match[1]!].reduce((sum, c) => sum + (c === 'b' || c === '♭' ? -1 : 1), 0);
  return { number: Number(match[2]), acc };
}

export function degreeName(d: Degree): string {
  const prefix = d.acc < 0 ? '♭'.repeat(-d.acc) : '♯'.repeat(d.acc);
  return prefix + d.number;
}

export function degreeInterval(d: Degree): Interval {
  const steps = d.number - 1;
  return { steps, semitones: MAJOR_SEMITONES[steps % 7]! + 12 * Math.floor(steps / 7) + d.acc };
}

/** Semitones above the root, 0 to 11. */
export const degreeSemitones = (d: Degree): number => mod(degreeInterval(d).semitones, 12);
