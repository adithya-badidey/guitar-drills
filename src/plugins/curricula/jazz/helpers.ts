/** Small helpers for writing lessons as data. Each curriculum keeps its own copy (plug-ins never import each other). */
import {
  meter,
  steps,
  type DrillFormat,
  type HarmonyWhat,
  type Pool,
  type Progression,
  type Targets,
  type Voicing,
} from '../../../core/model';
import { note, pitchClass } from '../../../core/theory';

export const pool = <T>(
  options: T[],
  order: Pool['order'] = 'random',
  passes?: number,
): Pool<T> => ({
  options,
  order,
  ...(passes ? { passes } : {}),
});
export const keys = (
  names: string,
  order: Pool['order'] = 'random',
  passes?: number,
): Pool<number> =>
  pool(
    names.split(' ').map((n) => pitchClass(note(n))),
    order,
    passes,
  );
export const ALL_KEYS = 'C Db D Eb E F Gb G Ab A Bb B';
export const JAM_KEYS = 'Bb F C Eb G';

export function prog(
  id: string,
  title: string,
  text: string,
  extra: Partial<Progression> = {},
): HarmonyWhat {
  return { kind: 'progression', id, title, steps: steps(text), ...extra };
}
/** A progression whose chords each carry a scale: "ii7:8=dorian V7:8=mixolydian". */
export function scaled(
  id: string,
  title: string,
  text: string,
  extra: Partial<Progression> = {},
): HarmonyWhat {
  const list = text.split(/\s+/).map((token) => {
    const [step, scale] = token.split('=') as [string, string?];
    const [s] = steps(step);
    return scale ? { ...s!, scale } : s!;
  });
  return { kind: 'progression', id, title, steps: list, ...extra };
}
export function tune(
  id: string,
  title: string,
  form: string[],
  sections: Record<string, string>,
  extra: Partial<Progression> = {},
): HarmonyWhat {
  return {
    kind: 'progression',
    id,
    title,
    steps: [],
    form,
    sections: Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, steps(v)])),
    ...extra,
  };
}

export const targets = (label: string, degrees: string[], approach?: string): Targets => ({
  label,
  degrees,
  ...(approach ? { approach } : {}),
});
export const play = (label: string): Voicing => ({ label });

export const strings = (...sets: number[][]) => pool(sets.map((s) => [...s].sort((a, b) => a - b)));
export const stringsInOrder = (...sets: number[][]) =>
  pool(
    sets.map((s) => [...s].sort((a, b) => a - b)),
    'in order',
  );
export const WHOLE_NECK = pool([{ from: 0, to: 15 }]);
export const POSITIONS = pool([...Array(8).keys()].map((i) => ({ from: i + 1, to: i + 5 })));
export const FOUR_FRET = pool([...Array(9).keys()].map((i) => ({ from: i + 1, to: i + 4 })));
export const frets = (from: number, to: number) => pool([{ from, to }]);

export interface Feel {
  readonly genre: string;
  readonly tempo: number | [number, number];
  readonly swing?: number;
  readonly unit?: 8 | 16;
  readonly beats?: number[];
}
export function feel(f: Feel): DrillFormat['pools'] {
  const tempo =
    typeof f.tempo === 'number'
      ? { min: f.tempo, max: f.tempo }
      : { min: f.tempo[0], max: f.tempo[1] };
  return {
    'rhythm.genre': pool([f.genre]),
    'rhythm.tempo': { options: tempo, order: 'random' },
    'rhythm.swing': pool([{ amount: f.swing ?? 0.5, unit: f.unit ?? 8 }]),
    'rhythm.meter': pool((f.beats ?? [4]).map((b) => meter(b))),
  };
}
export const backing = (...values: string[]) => pool(values, 'in order');
