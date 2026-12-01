/** Chords: built from a scale by stacking thirds, or named by their tones (design Section 3.2). */
import { mod, noteName, pitchClass, transpose, degreeInterval, type Note } from './notes';
import { spellScale, type ScaleType, type SpelledNote } from './scales';

/** Chord suffixes by the semitones above the root (3rd, 5th, 7th). */
const SUFFIX: Record<string, string> = {
  '4,7,11': 'maj7',
  '4,7,10': '7',
  '3,7,10': 'm7',
  '3,7,11': 'm(maj7)',
  '3,6,10': 'm7♭5',
  '3,6,9': '°7',
  '4,8,11': 'maj7♯5',
  '4,8,10': '7♯5',
  '4,6,10': '7♭5',
  '4,6,11': 'maj7♭5',
  '3,6,11': '°(maj7)',
  '4,7,9': '6',
  '3,7,9': 'm6',
  '4,7': '',
  '3,7': 'm',
  '3,6': '°',
  '4,8': '+',
  '5,7': 'sus4',
  '2,7': 'sus2',
  '5,7,10': '7sus4',
};

export interface Chord {
  readonly root: Note;
  /** semitones above the root, starting with 0 */
  readonly tones: readonly number[];
  /** e.g. "m7" */
  readonly suffix: string;
  /** e.g. "ii7" */
  readonly numeral: string;
  readonly notes: readonly SpelledNote[];
}

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export const chordSymbol = (c: Chord): string => noteName(c.root) + c.suffix;

/** Stack every other scale note on a degree (0-based). Works for any scale, including edited ones. */
export function chordOn(root: Note, scale: ScaleType, index: number, size = 4): Chord {
  const notes = spellScale(root, scale);
  const L = notes.length;
  const i0 = mod(index, L);
  const picked = [0, 2, 4, 6].slice(0, size).map((k) => notes[(i0 + k) % L]!);
  const base = pitchClass(picked[0]!.note);
  const tones = [...new Set(picked.map((n) => mod(pitchClass(n.note) - base, 12)))];
  const rel = tones.slice(1);
  let suffix = SUFFIX[rel.join()] ?? SUFFIX[rel.slice(0, 2).join()];
  if (suffix === undefined) {
    // Not stacked thirds (e.g. pentatonics): name it by what's there.
    const has = new Set(tones);
    const q = has.has(4) ? '' : has.has(3) ? 'm' : has.has(5) ? 'sus4' : has.has(2) ? 'sus2' : '';
    const seventh = has.has(10) ? '7' : has.has(11) ? 'maj7' : '';
    suffix = q.startsWith('sus') ? seventh + q : q + seventh;
  }
  const minor = /^m(?!aj)/.test(suffix) || suffix.startsWith('°');
  const num = NUMERALS[i0] ?? String(i0 + 1);
  const numeral =
    (minor ? num.toLowerCase() : num) +
    (suffix.startsWith('°') ? '°' : '') +
    (/7/.test(suffix) && !suffix.startsWith('°')
      ? suffix.includes('maj7')
        ? 'maj7'
        : suffix.includes('♭5')
          ? 'ø7'
          : '7'
      : '');
  return {
    root: picked[0]!.note,
    tones,
    suffix,
    numeral: numeral.replace('°°', '°'),
    notes: picked.map((n, k) => ({ ...n, degree: ['1', '3', '5', '7'][k]! })),
  };
}

export interface ChordQuality {
  readonly id: string;
  readonly symbol: string;
  readonly formula: readonly string[];
}

/** Chords given by quality, for chord functions and chord drills. */
export const QUALITIES: Record<string, string> = {
  maj7: '1 3 5 7',
  '7': '1 3 5 b7',
  m7: '1 b3 5 b7',
  m7b5: '1 b3 b5 b7',
  dim7: '1 b3 b5 bb7',
  '6': '1 3 5 6',
  m6: '1 b3 5 6',
  mmaj7: '1 b3 5 7',
  maj9: '1 3 5 7 9',
  m9: '1 b3 5 b7 9',
  '9': '1 3 5 b7 9',
  '13': '1 3 5 b7 9 13',
  '7b9': '1 3 5 b7 b9',
  '7#9': '1 3 5 b7 #9',
  '7alt': '1 3 b7 b9 #9 b13',
  '7sus4': '1 4 5 b7',
  maj: '1 3 5',
  m: '1 b3 5',
  dim: '1 b3 b5',
  aug: '1 3 #5',
};

const QUALITY_SYMBOL: Record<string, string> = {
  maj7: 'maj7',
  m7b5: 'm7♭5',
  dim7: '°7',
  mmaj7: 'm(maj7)',
  '7b9': '7♭9',
  '7#9': '7♯9',
  maj: '',
  dim: '°',
  aug: '+',
};

export const qualitySymbol = (q: string): string => QUALITY_SYMBOL[q] ?? q;

/** A chord from a root and a quality, spelled from its formula. */
export function chordOf(root: Note, quality: string, numeral = ''): Chord {
  const formula = QUALITIES[quality];
  if (!formula) throw new Error(`Unknown chord quality: "${quality}"`);
  const degrees = formula.split(' ').map((d) => {
    const m = /^([b#]*)(\d+)$/.exec(d)!;
    return {
      number: Number(m[2]),
      acc: [...m[1]!].reduce((s, c) => s + (c === 'b' ? -1 : 1), 0),
      text: d,
    };
  });
  const notes = degrees.map((d) => {
    const n = transpose(root, degreeInterval(d));
    return { note: n, name: noteName(n), degree: d.text.replace(/b/g, '♭').replace(/#/g, '♯') };
  });
  const base = pitchClass(root);
  return {
    root,
    tones: notes.map((n) => mod(pitchClass(n.note) - base, 12)),
    suffix: qualitySymbol(quality),
    numeral,
    notes,
  };
}
