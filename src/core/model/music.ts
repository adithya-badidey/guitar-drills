/** The values of a drill's parts (design Sections 3.1 to 3.5). */

/** A key is the tonic's pitch class, spelled for its scale when dealt (Q-19). */
export type KeyValue = number;

export type HarmonyWhat =
  /** a scale on the dealt key */
  | { readonly kind: 'scale'; readonly scale: string }
  /** a mode of a parent scale in a fixed key: the key follows from the mode (Q-27, Q-40) */
  | {
      readonly kind: 'mode';
      readonly parent: string;
      readonly parentKey: string;
      readonly mode: number;
    }
  /** a scale you edited, as degrees from the dealt key (FR-5) */
  | { readonly kind: 'custom'; readonly degrees: readonly string[] }
  /** a chord quality on the dealt key */
  | { readonly kind: 'chord'; readonly quality: string }
  /** a progression of chord functions in the dealt key */
  | {
      readonly kind: 'progression';
      readonly id: string;
      readonly title: string;
      readonly steps: readonly ProgressionStep[];
      readonly mode?: 'major' | 'minor';
    };

export interface ProgressionStep {
  /** a chord function such as "ii7", "V7/ii" or "bVIImaj7" */
  readonly fn: string;
  readonly beats: number;
  /** a scale for this chord, only if the lesson names one (Q-23) */
  readonly scale?: string;
}

export interface Meter {
  readonly beats: number;
  /** groups of 2s and 3s adding up to beats */
  readonly groups: readonly number[];
}

export const GENRES = [
  'none',
  'rock',
  'half-time',
  'funk',
  'bossa nova',
  'swing',
  'neo-soul',
  'ballad',
] as const;
export type Genre = (typeof GENRES)[number] | (string & {});

export interface Swing {
  /** 0.5 straight … 0.8 heavy */
  readonly amount: number;
  readonly unit: 8 | 16;
}

export type Backing = 'drone' | 'chords' | 'chords and drone' | 'none';

export const DRILL_PARTS = [
  'harmony.what',
  'harmony.key',
  'backing',
  'rhythm.tempo',
  'rhythm.meter',
  'rhythm.genre',
  'rhythm.swing',
] as const;

export type CorePartPath = (typeof DRILL_PARTS)[number];
export type PartPath = CorePartPath | `${string}.${string}`;

/** Meters 2 to 15, grouped in 2s and 3s (design Section 3.3). */
export function meter(beats: number, groups?: readonly number[]): Meter {
  if (beats < 2 || beats > 15) throw new Error(`Meter out of range: ${beats}`);
  const g = groups ?? defaultGroups(beats);
  if (g.reduce((a, b) => a + b, 0) !== beats || g.some((x) => x !== 2 && x !== 3)) {
    throw new Error(`Groups ${g.join('+')} don't make ${beats}`);
  }
  return { beats, groups: g };
}

function defaultGroups(beats: number): number[] {
  if (beats === 3) return [3];
  const groups: number[] = [];
  let left = beats;
  while (left > 0) {
    const g = left === 3 ? 3 : 2;
    groups.push(g);
    left -= g;
  }
  return groups;
}
