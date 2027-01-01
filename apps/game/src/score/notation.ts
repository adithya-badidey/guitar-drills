/**
 * Sheet music as text, and what the game needs to know about it.
 *
 * A bar is a list of notes such as `C5q F#5e rq G4h.`: the pitch as it is WRITTEN, then
 * w h q or e for the length, a dot, and ~ for a tie to the next note. `C5+E5q` is a chord.
 * Guitar sounds an octave lower than written.
 */

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const SEMITONES = [0, 2, 4, 5, 7, 9, 11];
const VALUES = { w: 4, h: 2, q: 1, e: 0.5 } as const;
export type Value = keyof typeof VALUES;
export type Accidental = '#' | 'b' | 'n';

export interface Pitch {
  /** what you hear, as a MIDI note */
  readonly midi: number;
  /** lines and spaces above the bottom line, which is 0 */
  readonly step: number;
  /** -1 flat, 0 natural, 1 sharp */
  readonly alter: number;
  readonly letter: number;
  /** such as F♯ */
  readonly name: string;
}

/** Something drawn on the staff. */
export interface Mark {
  readonly beat: number;
  readonly beats: number;
  readonly value: Value;
  readonly dotted: boolean;
  /** none for a rest */
  readonly pitches: readonly Pitch[];
  readonly accidentals: readonly (Accidental | null)[];
  readonly tied: boolean;
  /** the note to play that this belongs to, or null for a rest */
  readonly note: number | null;
  /** marks with the same beam are joined */
  readonly beam: number | null;
}

/** Something to play: tied marks are one note. */
export interface Note {
  readonly index: number;
  readonly beat: number;
  readonly beats: number;
  readonly pitches: readonly Pitch[];
}

export interface Meter {
  readonly top: number;
  readonly bottom: number;
  /** quarter notes in a bar, and in one felt beat */
  readonly bar: number;
  readonly pulse: number;
}
export const METERS = {
  '4/4': { top: 4, bottom: 4, bar: 4, pulse: 1 },
  '3/4': { top: 3, bottom: 4, bar: 3, pulse: 1 },
  '6/8': { top: 6, bottom: 8, bar: 3, pulse: 1.5 },
} as const satisfies Record<string, Meter>;
export type MeterName = keyof typeof METERS;

export interface Triad {
  readonly root: number;
  readonly third: number;
  readonly fifth: number;
}
export interface Score {
  readonly meter: Meter;
  /** sharps, or flats when negative */
  readonly sharps: number;
  /** felt beats a minute */
  readonly tempo: number;
  readonly marks: readonly Mark[];
  readonly notes: readonly Note[];
  /** the backing's chords, one or more to a bar */
  readonly chords: readonly (readonly Triad[])[];
  readonly bars: number;
  readonly beats: number;
}
export interface ScoreText {
  readonly meter: MeterName;
  readonly sharps: number;
  readonly tempo: number;
  readonly music: string;
  readonly chords: string;
}

export function parsePitch(text: string): Pitch {
  const m = /^([A-G])([#b]?)(\d)$/.exec(text);
  if (!m) throw new Error(`Not a pitch: ${text}`);
  const letter = LETTERS.indexOf(m[1]!);
  const alter = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  const octave = Number(m[3]);
  return {
    letter,
    alter,
    midi: octave * 12 + SEMITONES[letter]! + alter,
    step: octave * 7 + letter - 30,
    name: m[1]! + (alter > 0 ? '♯' : alter < 0 ? '♭' : ''),
  };
}

const SHARPS = [3, 0, 4, 1, 5, 2, 6];
/** What a key signature does to a letter. */
export const inKey = (letter: number, sharps: number): number =>
  sharps > 0 && SHARPS.slice(0, sharps).includes(letter)
    ? 1
    : sharps < 0 && SHARPS.slice(7 + sharps).includes(letter)
      ? -1
      : 0;
/** Where a key signature's signs sit on the staff. */
export const signature = (sharps: number): number[] =>
  sharps >= 0 ? [8, 5, 9, 6, 3, 7, 4].slice(0, sharps) : [4, 7, 3, 6, 2, 5, 1].slice(0, -sharps);

function triad(text: string): Triad {
  const m = /^([A-G][#b]?)(m?)$/.exec(text);
  if (!m) throw new Error(`Not a chord: ${text}`);
  const root = parsePitch(`${m[1]}4`).midi % 12;
  return { root, third: (root + (m[2] ? 3 : 4)) % 12, fifth: (root + 7) % 12 };
}

export const parseChords = (text: string): Triad[][] =>
  text
    .trim()
    .split(/\s+/)
    .map((c) => c.split('/').map(triad));

export function parseScore(text: ScoreText): Score {
  const meter = METERS[text.meter];
  const marks: Mark[] = [];
  const notes: Note[] = [];
  const bars = text.music.trim().split(/\s*\|\s*/);
  let beat = 0;
  let tying = false;
  let beam = 0;
  bars.forEach((bar, n) => {
    const start = n * meter.bar;
    const said = new Map<number, number>();
    for (const token of bar.split(/\s+/)) {
      const m = /^(r|[A-G][A-G#b\d+]*)([whqe])(\.?)(~?)$/.exec(token);
      if (!m) throw new Error(`Bar ${n + 1}: can't read ${token}`);
      const value = m[2] as Value;
      const beats = VALUES[value] * (m[3] ? 1.5 : 1);
      const pitches = m[1] === 'r' ? [] : m[1]!.split('+').map(parsePitch);
      const accidentals = pitches.map((p) => {
        // A sign lasts until the end of its bar, on its own line or space.
        const now = said.get(p.step) ?? inKey(p.letter, text.sharps);
        if (now === p.alter || tying) return null;
        said.set(p.step, p.alter);
        return p.alter > 0 ? '#' : p.alter < 0 ? 'b' : 'n';
      });
      if (pitches.length && tying) {
        const last = notes.at(-1)!;
        if (last.pitches.map((p) => p.midi).join() !== pitches.map((p) => p.midi).join())
          throw new Error(`Bar ${n + 1}: tie to another pitch`);
        notes[notes.length - 1] = { ...last, beats: last.beats + beats };
      } else if (pitches.length) notes.push({ index: notes.length, beat, beats, pitches });
      const before = marks.at(-1);
      const group = (b: number) => Math.floor((b - start) / meter.pulse + 1e-6);
      const joins =
        value === 'e' &&
        pitches.length > 0 &&
        before?.value === 'e' &&
        !before.dotted &&
        before.pitches.length > 0 &&
        before.beat >= start &&
        group(before.beat) === group(beat);
      if (joins && before.beam === null) marks[marks.length - 1] = { ...before, beam: ++beam };
      marks.push({
        beat,
        beats,
        value,
        dotted: !!m[3],
        pitches,
        accidentals,
        tied: !!m[4],
        note: pitches.length ? notes.length - 1 : null,
        beam: joins ? beam : null,
      });
      tying = !!m[4];
      beat += beats;
    }
    if (Math.abs(beat - start - meter.bar) > 1e-6)
      throw new Error(`Bar ${n + 1} has ${beat - start} beats, not ${meter.bar}`);
  });
  const chords = parseChords(text.chords);
  return {
    meter,
    sharps: text.sharps,
    tempo: text.tempo,
    marks,
    notes,
    chords: bars.map((_, i) => chords[i % chords.length]!),
    bars: bars.length,
    beats: beat,
  };
}

const OPEN = [64, 59, 55, 50, 45, 40];
/** Where to play a note near the nut: string 1 (thin) to 6, and fret. */
export function homeOf(midi: number): { string: number; fret: number } {
  const string = OPEN.findIndex((open) => midi >= open);
  return { string: string + 1, fret: midi - OPEN[string]! };
}
export const placeText = (midi: number): string => {
  const { string, fret } = homeOf(midi);
  return `string ${string} ${fret ? `fret ${fret}` : 'open'}`;
};
