import { GENRES, meter, type HarmonyWhat, type Meter, type Swing } from '../model';
import { PARENTS, SCALES, scaleType, spellTonic } from '../theory';
import { noteName } from '../theory';
import type { PartDefinition } from '../plugin';
import { TEMPLATES, template } from './progressions';

const KEY_NAMES = [...Array(12).keys()].map((pc) => noteName(spellTonic(pc, scaleType('ionian'))));

export function describeWhat(what: HarmonyWhat): string {
  switch (what.kind) {
    case 'scale':
      return scaleType(what.scale).name;
    case 'mode':
      return `Mode ${what.mode} of ${what.parentKey} ${what.parent}`;
    case 'chord':
      return what.quality;
    case 'progression':
      return what.title;
    case 'custom':
      return 'Edited scale';
  }
}

export const describeMeter = (m: Meter): string =>
  m.groups.length > 1 ? `${m.beats} (${m.groups.join('+')})` : `${m.beats}`;
export const describeSwing = (s: Swing): string =>
  s.amount <= 0.5 ? 'Straight' : `${Math.round(s.amount * 100)}% on ${s.unit}ths`;

const MODE_NAMES: Record<string, readonly string[]> = Object.fromEntries(
  Object.entries(PARENTS).map(([parent, modes]) => [parent, modes.map((m) => m.name)]),
);

/** Every swing setting offered: straight, then lighter to heavier, on 8ths or 16ths. */
const SWINGS: Swing[] = [
  { amount: 0.5, unit: 8 },
  ...[0.56, 0.6, 0.62, 0.67, 0.72, 0.78].flatMap((amount) => [
    { amount, unit: 8 as const },
    { amount, unit: 16 as const },
  ]),
];

/** The core's own parts. Instrument add-ons bring theirs in the same shape (Section 5.3). */
export const CORE_PARTS: readonly PartDefinition[] = [
  {
    path: 'harmony.what',
    label: 'Scale',
    defaultPool: {
      options: PARENTS.major!.map((s): HarmonyWhat => ({ kind: 'scale', scale: s.id })),
      order: 'random',
    },
    options: SCALES.map((s): HarmonyWhat => ({ kind: 'scale', scale: s.id })),
    accepts: (v) => (v as HarmonyWhat).kind === 'custom',
    describe: (v) => {
      const what = v as HarmonyWhat;
      return what.kind === 'mode'
        ? `${what.parentKey} ${MODE_NAMES[what.parent]?.[what.mode - 1] ?? ''} (mode ${what.mode})`
        : describeWhat(what);
    },
  },
  {
    path: 'harmony.key',
    label: 'Key',
    defaultPool: { options: [...Array(12).keys()], order: 'random' },
    options: [...Array(12).keys()],
    describe: (v) => KEY_NAMES[v as number] ?? '?',
  },
  {
    path: 'backing',
    label: 'Backing',
    defaultPool: { options: ['drone'], order: 'random' },
    options: ['drone', 'chords', 'chords and drone', 'none'],
    describe: (v) => String(v),
  },
  {
    path: 'harmony.progression',
    label: 'Progression',
    defaultPool: { options: ['I-IV-V-I'], order: 'random' },
    options: TEMPLATES.map((t) => t.id),
    describe: (v) => template(String(v)).name,
  },
  {
    path: 'rhythm.tempo',
    label: 'Tempo',
    defaultPool: { options: { min: 80, max: 80 }, order: 'random' },
    range: { min: 30, max: 260 },
    describe: (v) => `${v} bpm`,
  },
  {
    path: 'rhythm.meter',
    label: 'Meter',
    defaultPool: { options: [meter(4)], order: 'random' },
    options: [...Array(14).keys()].map((i) => meter(i + 2)),
    describe: (v) => describeMeter(v as Meter),
  },
  {
    path: 'rhythm.genre',
    label: 'Genre',
    defaultPool: { options: ['none'], order: 'random' },
    options: [...GENRES],
    describe: (v) => String(v),
  },
  {
    path: 'rhythm.swing',
    label: 'Swing',
    defaultPool: { options: [{ amount: 0.5, unit: 8 }], order: 'random' },
    options: SWINGS,
    describe: (v) => describeSwing(v as Swing),
  },
];

export const ALL_GENRES = GENRES;
