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
  /** a progression or tune of chord functions in the dealt key (Q-32) */
  | Progression;

export interface Progression {
  readonly kind: 'progression';
  readonly id: string;
  readonly title: string;
  /** the chords; for a tune, its sections' chords are played in `form` order instead */
  readonly steps: readonly ProgressionStep[];
  readonly sections?: Readonly<Record<string, readonly ProgressionStep[]>>;
  /** e.g. ['A', 'A', 'B', 'A'] */
  readonly form?: readonly string[];
  readonly mode?: 'major' | 'minor';
  /** a scale for the whole progression, e.g. "minor-pentatonic@6" rooted on the key's 6th (K6) */
  readonly scale?: string;
}

export interface ProgressionStep {
  /** a chord function such as "ii7", "V7/ii" or "bVIImaj7" */
  readonly fn: string;
  readonly beats: number;
  /**
   * a scale for this chord, only if the lesson names one (Q-23); it starts on the
   * chord's root, or on another degree above it, e.g. "altered@5"
   */
  readonly scale?: string;
  /** the scale is deliberately outside the chord, so there are no target notes */
  readonly outside?: boolean;
  /** a key change for this stretch, as a function of the harmony's key, e.g. "bII" (Q-42) */
  readonly key?: string;
}

/** The notes to aim for, relative to the chord that's sounding (K4). */
export interface Targets {
  readonly label: string;
  /** chord degrees such as "3", "7", "b9"; "guide" means the 3rd and 7th */
  readonly degrees: readonly string[];
  /** how to reach them, e.g. "a half step below" or "an enclosure" (K5) */
  readonly approach?: string;
}

/** How to play it: a voicing family or texture, as a prompt (K9, K12). */
export interface Voicing {
  readonly label: string;
}

/** Shorthand for writing progressions: "ii7:4 V7:4 Imaj7:8". */
export function steps(text: string): ProgressionStep[] {
  return text
    .trim()
    .split(/\s+/)
    .map((token) => {
      const [fn, beats = '4', key] = token.split(':') as [string, string?, string?];
      return { fn, beats: Number(beats), ...(key ? { key } : {}) };
    });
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

/** How long the band plays, then how long it stops, in bars, over and over. `rest: 0`: it never stops. */
export interface BandGap {
  readonly play: number;
  readonly rest: number;
}

/** Whether the band is silent in a bar (counted from 1 in each drill). */
export const restsIn = (gap: BandGap | undefined, bar: number): boolean =>
  !!gap && gap.rest > 0 && (bar - 1) % (gap.play + gap.rest) >= gap.play;

export type Backing = 'drone' | 'chords' | 'chords and drone' | 'none';

export const DRILL_PARTS = [
  'harmony.what',
  'harmony.key',
  'harmony.progression',
  'harmony.pace',
  'targets',
  'voicing',
  'backing',
  'rhythm.tempo',
  'rhythm.meter',
  'rhythm.genre',
  'rhythm.swing',
  'rhythm.gap',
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
