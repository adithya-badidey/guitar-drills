/** Progressions built from the drill's scale (FR-12), as 0-based scale degrees, one bar each. */
export interface Template {
  readonly id: string;
  readonly name: string;
  readonly degrees: readonly number[];
}

export const TEMPLATES: readonly Template[] = [
  { id: 'I-IV-V-I', name: 'I–IV–V–I', degrees: [0, 3, 4, 0] },
  { id: 'ii-V-I', name: 'ii–V–I', degrees: [1, 4, 0, 0] },
  { id: 'I-vi-ii-V', name: 'I–vi–ii–V', degrees: [0, 5, 1, 4] },
  { id: 'I-V-vi-IV', name: 'I–V–vi–IV', degrees: [0, 4, 5, 3] },
  { id: 'iii-vi-ii-V', name: 'iii–vi–ii–V', degrees: [2, 5, 1, 4] },
  { id: 'I-VII-IV-I', name: 'I–VII–IV–I', degrees: [0, 6, 3, 0] },
  { id: 'I-IV', name: 'I–IV vamp', degrees: [0, 3, 0, 3] },
  { id: 'I', name: 'One chord', degrees: [0] },
  { id: 'blues', name: '12-bar blues', degrees: [0, 0, 0, 0, 3, 3, 0, 0, 4, 3, 0, 4] },
];

export const template = (id: string): Template =>
  TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!;
