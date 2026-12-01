import {
  degree,
  degreeInterval,
  degreeName,
  degreeSemitones,
  mod,
  note,
  noteName,
  pitchClass,
  transpose,
  LETTERS,
  type Degree,
  type Note,
  type PitchClass,
} from './notes';

export interface ScaleType {
  readonly id: string;
  readonly name: string;
  readonly family: string;
  readonly degrees: readonly Degree[];
}

const scale = (id: string, name: string, family: string, formula: string): ScaleType => ({
  id,
  name,
  family,
  degrees: formula.split(' ').map(degree),
});

const MAJOR_MODES = [
  scale('ionian', 'Ionian', 'major', '1 2 3 4 5 6 7'),
  scale('dorian', 'Dorian', 'major', '1 2 b3 4 5 6 b7'),
  scale('phrygian', 'Phrygian', 'major', '1 b2 b3 4 5 b6 b7'),
  scale('lydian', 'Lydian', 'major', '1 2 3 #4 5 6 7'),
  scale('mixolydian', 'Mixolydian', 'major', '1 2 3 4 5 6 b7'),
  scale('aeolian', 'Aeolian', 'major', '1 2 b3 4 5 b6 b7'),
  scale('locrian', 'Locrian', 'major', '1 b2 b3 4 b5 b6 b7'),
];

const MELODIC_MINOR_MODES = [
  scale('melodic-minor', 'Melodic minor', 'melodic minor', '1 2 b3 4 5 6 7'),
  scale('dorian-b2', 'Dorian ♭2', 'melodic minor', '1 b2 b3 4 5 6 b7'),
  scale('lydian-augmented', 'Lydian augmented', 'melodic minor', '1 2 3 #4 #5 6 7'),
  scale('lydian-dominant', 'Lydian dominant', 'melodic minor', '1 2 3 #4 5 6 b7'),
  scale('mixolydian-b6', 'Mixolydian ♭6', 'melodic minor', '1 2 3 4 5 b6 b7'),
  scale('locrian-natural-2', 'Locrian ♮2', 'melodic minor', '1 2 b3 4 b5 b6 b7'),
  scale('altered', 'Altered', 'melodic minor', '1 b2 b3 b4 b5 b6 b7'),
];

const HARMONIC_MINOR_MODES = [
  scale('harmonic-minor', 'Harmonic minor', 'harmonic minor', '1 2 b3 4 5 b6 7'),
  scale('locrian-natural-6', 'Locrian ♮6', 'harmonic minor', '1 b2 b3 4 b5 6 b7'),
  scale('ionian-augmented', 'Ionian augmented', 'harmonic minor', '1 2 3 4 #5 6 7'),
  scale('dorian-sharp-4', 'Dorian ♯4', 'harmonic minor', '1 2 b3 #4 5 6 b7'),
  scale('phrygian-dominant', 'Phrygian dominant', 'harmonic minor', '1 b2 3 4 5 b6 b7'),
  scale('lydian-sharp-2', 'Lydian ♯2', 'harmonic minor', '1 #2 3 #4 5 6 7'),
  scale('ultralocrian', 'Ultralocrian', 'harmonic minor', '1 b2 b3 b4 b5 b6 bb7'),
];

const OTHER_SCALES = [
  scale('major-pentatonic', 'Major pentatonic', 'pentatonic', '1 2 3 5 6'),
  scale('minor-pentatonic', 'Minor pentatonic', 'pentatonic', '1 b3 4 5 b7'),
  scale('blues', 'Blues', 'pentatonic', '1 b3 4 b5 5 b7'),
  scale('major-blues', 'Major blues', 'pentatonic', '1 2 b3 3 5 6'),
  scale('bebop-dominant', 'Bebop dominant', 'bebop', '1 2 3 4 5 6 b7 7'),
  scale('bebop-major', 'Bebop major', 'bebop', '1 2 3 4 5 #5 6 7'),
  scale('major-6-diminished', 'Major 6th diminished', 'bebop', '1 2 3 4 5 #5 6 7'),
  scale('half-whole', 'Half-whole diminished', 'symmetric', '1 b2 #2 3 #4 5 6 b7'),
  scale('whole-half', 'Whole-half diminished', 'symmetric', '1 2 b3 4 b5 #5 6 7'),
  scale('whole-tone', 'Whole tone', 'symmetric', '1 2 3 #4 #5 b7'),
];

export const SCALES: readonly ScaleType[] = [
  ...MAJOR_MODES,
  ...MELODIC_MINOR_MODES,
  ...HARMONIC_MINOR_MODES,
  ...OTHER_SCALES,
];

/** The parent scales whose modes a lesson can deal "in order", and their modes. */
export const PARENTS: Record<string, readonly ScaleType[]> = {
  major: MAJOR_MODES,
  'melodic minor': MELODIC_MINOR_MODES,
  'harmonic minor': HARMONIC_MINOR_MODES,
};

const BY_ID = new Map(SCALES.map((s) => [s.id, s]));

export function scaleType(id: string): ScaleType {
  const found = BY_ID.get(id);
  if (!found) throw new Error(`Unknown scale: "${id}"`);
  return found;
}

export interface SpelledNote {
  readonly note: Note;
  readonly name: string;
  readonly degree: string;
}

export function spellScale(root: Note, type: ScaleType): SpelledNote[] {
  return type.degrees.map((d) => {
    const n = transpose(root, degreeInterval(d));
    return { note: n, name: noteName(n), degree: degreeName(d) };
  });
}

/** The pitch classes a scale contains. */
export const scalePitchClasses = (root: Note, type: ScaleType): PitchClass[] =>
  type.degrees.map((d) => mod(pitchClass(root) + degreeSemitones(d), 12));

const accidentalCost = (notes: readonly SpelledNote[]): number =>
  notes.reduce((sum, n) => sum + Math.abs(n.note.acc) * (Math.abs(n.note.acc) > 1 ? 4 : 1), 0);

/**
 * Spells a tonic so its scale has the fewest accidentals (design Section 3.2, Key).
 * Ties go to the flat spelling, the more common choice in jazz charts.
 */
export function spellTonic(pc: PitchClass, type: ScaleType): Note {
  const candidates: Note[] = [];
  for (const letter of LETTERS) {
    for (const acc of [-1, 0, 1]) {
      const n = { letter, acc };
      if (pitchClass(n) === mod(pc, 12)) candidates.push(n);
    }
  }
  candidates.sort(
    (a, b) =>
      accidentalCost(spellScale(a, type)) - accidentalCost(spellScale(b, type)) || a.acc - b.acc,
  );
  return candidates[0]!;
}

/** The tonic of the nth mode (1-based) of a parent scale on a given key. */
export function modeTonic(
  parentKey: Note,
  parent: string,
  modeNumber: number,
): { tonic: Note; type: ScaleType } {
  const modes = PARENTS[parent];
  const type = modes?.[modeNumber - 1];
  if (!modes || !type) throw new Error(`No mode ${modeNumber} of "${parent}"`);
  const step = modes[0]!.degrees[modeNumber - 1]!;
  return { tonic: transpose(parentKey, degreeInterval(step)), type };
}

export { note };

/** The usual degree name for each semitone above the root, for notes added to a scale. */
export const CHROMATIC_DEGREES = [
  '1',
  'b2',
  '2',
  'b3',
  '3',
  '4',
  '#4',
  '5',
  'b6',
  '6',
  'b7',
  '7',
] as const;

export interface ScaleName {
  /** e.g. "Dorian", "Dorian ♯4", or "Custom scale" */
  readonly name: string;
  readonly exact: ScaleType | null;
}

/**
 * Names a possibly edited scale (FR-32): its exact name, or its nearest named
 * scale plus its alterations, or "Custom scale" (design Section 3.2).
 */
export function nameScale(degrees: readonly Degree[]): ScaleName {
  const set = new Set(degrees.map(degreeSemitones));
  const same = (t: ScaleType) =>
    t.degrees.length === set.size && t.degrees.every((d) => set.has(degreeSemitones(d)));
  const exact = SCALES.find(same) ?? null;
  if (exact) return { name: exact.name, exact };
  let best: { type: ScaleType; added: number[]; removed: number[] } | null = null;
  for (const type of SCALES) {
    if (type.family === 'symmetric') continue;
    const theirs = new Set(type.degrees.map(degreeSemitones));
    const added = [...set].filter((s) => !theirs.has(s));
    const removed = [...theirs].filter((s) => !set.has(s));
    if (!best || added.length + removed.length < best.added.length + best.removed.length)
      best = { type, added, removed };
  }
  if (!best || best.added.length + best.removed.length > 2)
    return { name: 'Custom scale', exact: null };
  // An altered note (one removed, one added a semitone away) reads as ♯ or ♭ of that degree.
  const parts: string[] = [];
  const removed = [...best.removed];
  for (const a of best.added.sort((x, y) => x - y)) {
    const r = removed.findIndex((x) => Math.abs(x - a) === 1);
    if (r >= 0) {
      const base = best.type.degrees.find((d) => degreeSemitones(d) === removed[r])!;
      parts.push((a > removed[r]! ? '♯' : '♭') + base.number);
      removed.splice(r, 1);
    } else parts.push(`add ${degreeName(degree(CHROMATIC_DEGREES[a]!))}`);
  }
  for (const r of removed)
    parts.push(`no ${degreeName(best.type.degrees.find((d) => degreeSemitones(d) === r)!)}`);
  return { name: `${best.type.name} ${parts.join(' ')}`, exact: null };
}

/** Which mode of which parent scale a scale is, e.g. D Dorian is mode 2 of C major. */
export function parentOf(
  root: Note,
  type: ScaleType,
): { parent: string; mode: number; parentKey: Note } | null {
  for (const [parent, modes] of Object.entries(PARENTS)) {
    const mode = modes.findIndex((m) => m.id === type.id) + 1;
    if (mode === 0) continue;
    const step = modes[0]!.degrees[mode - 1]!;
    const back = degreeInterval(step);
    const parentKey = transpose(root, { steps: -back.steps, semitones: -back.semitones });
    return { parent, mode, parentKey };
  }
  return null;
}

export const customScale = (id: string, degrees: readonly Degree[]): ScaleType => ({
  id,
  name: nameScale(degrees).name,
  family: 'custom',
  degrees,
});
