/** Progressions built from the drill's scale (FR-12), as 0-based scale degrees, one bar each. */
export interface Template {
  readonly id: string;
  readonly name: string;
  readonly degrees: readonly number[];
  /** degrees for particular scales, by scale id; others use `degrees` */
  readonly byScale?: Readonly<Record<string, readonly number[]>>;
}

/**
 * Two-chord modal vamps: the mode's own chord, then one that holds its colour
 * note. Dorian's IV7 has the 6th, Lydian's II7 the ♯4, Mixolydian's ♭VII the ♭7,
 * Phrygian's and Locrian's ♭II the ♭2, Aeolian's ♭VI the ♭6.
 */
const MODAL_VAMPS: Record<string, readonly number[]> = {
  ionian: [0, 3],
  dorian: [0, 3],
  phrygian: [0, 1],
  lydian: [0, 1],
  mixolydian: [0, 6],
  aeolian: [0, 5],
  locrian: [0, 1],
};

export const TEMPLATES: readonly Template[] = [
  { id: 'I-IV-V-I', name: 'I–IV–V–I', degrees: [0, 3, 4, 0] },
  { id: 'ii-V-I', name: 'ii–V–I', degrees: [1, 4, 0, 0] },
  { id: 'I-vi-ii-V', name: 'I–vi–ii–V', degrees: [0, 5, 1, 4] },
  { id: 'I-V-vi-IV', name: 'I–V–vi–IV', degrees: [0, 4, 5, 3] },
  { id: 'iii-vi-ii-V', name: 'iii–vi–ii–V', degrees: [2, 5, 1, 4] },
  { id: 'I-VII-IV-I', name: 'I–VII–IV–I', degrees: [0, 6, 3, 0] },
  { id: 'I-IV', name: 'I–IV vamp', degrees: [0, 3, 0, 3] },
  { id: 'I', name: 'One chord', degrees: [0] },
  { id: 'modal', name: 'Two-chord modal vamp', degrees: [0, 3], byScale: MODAL_VAMPS },
  { id: 'blues', name: '12-bar blues', degrees: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4] },
];

export const template = (id: string): Template =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!;
