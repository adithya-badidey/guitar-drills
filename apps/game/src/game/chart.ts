/** The level: which chord sounds when, and which notes land well on it. */
import { note, pitchClass, resolveFunction, scaleType, spellScale, chordSymbol } from '../theory';

export interface Segment {
  readonly index: number;
  /** the beat it starts on, counted from the end of the count-in */
  readonly beat: number;
  readonly beats: number;
  readonly symbol: string;
  readonly numeral: string;
  readonly root: number;
  /** pitch classes of the 3rd and 7th */
  readonly guide: readonly number[];
  /** pitch classes of the other chord tones */
  readonly plain: readonly number[];
  readonly guideNames: readonly string[];
  readonly plainNames: readonly string[];
}

export interface Chart {
  readonly key: string;
  readonly tempo: number;
  readonly segments: readonly Segment[];
  readonly beats: number;
  /** pitch classes of the key's major scale */
  readonly scale: ReadonlySet<number>;
  /** how each pitch class is spelled in this key */
  readonly names: readonly string[];
}

const SHARPS = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLATS = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

const II_V_I = [
  ['ii7', 4],
  ['V7', 4],
  ['Imaj7', 8],
] as const;

export function buildChart(key: string, tempo: number, laps = 8): Chart {
  const tonic = note(key);
  const segments: Segment[] = [];
  let beat = 0;
  for (let lap = 0; lap < laps; lap++) {
    for (const [fn, beats] of II_V_I) {
      const chord = resolveFunction(fn, tonic);
      const pick = (degrees: string[]) =>
        chord.notes.filter((n) => degrees.includes(n.degree.replace(/[♭♯]/g, '')));
      const guide = pick(['3', '7']);
      const plain = pick(['1', '5']);
      segments.push({
        index: segments.length,
        beat,
        beats,
        symbol: chordSymbol(chord),
        numeral: fn,
        root: pitchClass(chord.root),
        guide: guide.map((n) => pitchClass(n.note)),
        plain: plain.map((n) => pitchClass(n.note)),
        guideNames: guide.map((n) => n.name),
        plainNames: plain.map((n) => n.name),
      });
      beat += beats;
    }
  }
  const notes = spellScale(tonic, scaleType('ionian'));
  // Notes outside the key follow its accidentals.
  const names = [...(notes.some((n) => n.name.includes('♯')) ? SHARPS : FLATS)];
  for (const n of notes) names[pitchClass(n.note)] = n.name;
  const scale = new Set(notes.map((n) => pitchClass(n.note)));
  return { key, tempo, segments, beats: beat, scale, names };
}

/** The segment sounding at a beat (the first during the count-in, the last after the end). */
export function segmentAt(chart: Chart, beat: number): Segment {
  let found = chart.segments[0]!;
  for (const s of chart.segments) if (s.beat <= beat) found = s;
  return found;
}
