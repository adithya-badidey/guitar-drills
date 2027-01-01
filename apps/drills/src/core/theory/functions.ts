/**
 * Chord functions (design Section 3.2): a chord written relative to its key as a
 * roman numeral, so a progression works in any key. "ii7", "V7/ii", "bVII7",
 * "iv6", "iiø7", "vii°7", "bII7".
 */
import { degreeInterval, transpose, type Note } from './notes';
import { chordOf, type Chord } from './chords';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

/** Qualities written after a numeral, longest first so "maj7" wins over "7". */
const SUFFIXES: [string, string][] = [
  ['maj9', 'maj9'],
  ['maj7', 'maj7'],
  ['mmaj7', 'mmaj7'],
  ['m7b5', 'm7b5'],
  ['ø7', 'm7b5'],
  ['°7', 'dim7'],
  ['dim7', 'dim7'],
  ['7alt', '7alt'],
  ['7sus4', '7sus4'],
  ['7b9', '7b9'],
  ['7#9', '7#9'],
  ['13', '13'],
  ['m9', 'm9'],
  ['9', '9'],
  ['m7', 'm7'],
  ['m6', 'm6'],
  ['7', '7'],
  ['6', '6'],
  ['°', 'dim'],
  ['+', 'aug'],
  ['', ''],
];

export interface ParsedFunction {
  /** semitone and letter offset of the root from the key */
  readonly degree: { readonly number: number; readonly acc: number };
  readonly quality: string;
  /** the numeral this chord is relative to, for secondary dominants ("V7/ii") */
  readonly of: ParsedFunction | null;
}

export function parseFunction(text: string): ParsedFunction {
  const [main, of] = text.split('/') as [string, string | undefined];
  const m = /^([b#♭♯]*)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(.*)$/.exec(main);
  if (!m) throw new Error(`Not a chord function: "${text}"`);
  const acc = [...m[1]!].reduce((s, c) => s + (c === 'b' || c === '♭' ? -1 : 1), 0);
  const numeral = m[2]!;
  const minor = numeral === numeral.toLowerCase();
  const rest = m[3]!;
  const suffix = SUFFIXES.find(([s]) => rest === s);
  if (!suffix) throw new Error(`Unknown quality "${rest}" in "${text}"`);
  let quality = suffix[1];
  if (minor) {
    // Lower case means minor unless the suffix says otherwise.
    if (quality === '7' || quality === '') quality = quality === '7' ? 'm7' : 'm';
    if (quality === '6') quality = 'm6';
    if (quality === '9') quality = 'm9';
  } else if (quality === '') quality = 'maj';
  return {
    degree: { number: ROMAN.indexOf(numeral.toUpperCase()) + 1, acc },
    quality,
    of: of ? parseFunction(of) : null,
  };
}

/** The root of a function in a key, following any "/x" to its target first. */
function rootOf(f: ParsedFunction, key: Note): Note {
  const base = f.of ? rootOf(f.of, key) : key;
  return transpose(base, degreeInterval(f.degree));
}

/** Turns a chord function into a concrete, correctly spelled chord in a key. */
export function resolveFunction(text: string, key: Note): Chord {
  const f = parseFunction(text);
  return chordOf(
    rootOf(f, key),
    f.quality,
    text.replace(/b(?=[IViv])/g, '♭').replace(/#(?=[IViv])/g, '♯'),
  );
}

/** A key change written as a function, e.g. "bII" moves the key up a half step. */
export function shiftKey(key: Note, by: string): Note {
  return rootOf(parseFunction(by), key);
}
