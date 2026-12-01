import { GENRES, meter, type HarmonyWhat, type Meter, type Swing } from '../model';
import { PARENTS, SCALES, scaleType, spellTonic } from '../theory';
import { noteName } from '../theory';
import type { PartDefinition } from '../plugin';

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
  }
}

export const describeMeter = (m: Meter): string =>
  m.groups.length > 1 ? `${m.beats} (${m.groups.join('+')})` : `${m.beats}`;
export const describeSwing = (s: Swing): string =>
  s.amount <= 0.5 ? 'Straight' : `${Math.round(s.amount * 100)}% on ${s.unit}ths`;

/** The core's own parts. Instrument add-ons bring theirs in the same shape (Section 5.3). */
export const CORE_PARTS: readonly PartDefinition[] = [
  {
    path: 'harmony.what',
    label: 'Scale',
    defaultPool: {
      options: PARENTS.major!.map((s): HarmonyWhat => ({ kind: 'scale', scale: s.id })),
      order: 'random',
    },
    describe: (v) => describeWhat(v as HarmonyWhat),
  },
  {
    path: 'harmony.key',
    label: 'Key',
    defaultPool: { options: [...Array(12).keys()], order: 'random' },
    describe: (v) => KEY_NAMES[v as number] ?? '?',
  },
  {
    path: 'backing',
    label: 'Backing',
    defaultPool: { options: ['drone'], order: 'random' },
    describe: (v) => String(v),
  },
  {
    path: 'rhythm.tempo',
    label: 'Tempo',
    defaultPool: { options: [80], order: 'random' },
    describe: (v) => `${v} bpm`,
  },
  {
    path: 'rhythm.meter',
    label: 'Meter',
    defaultPool: { options: [meter(4)], order: 'random' },
    describe: (v) => describeMeter(v as Meter),
  },
  {
    path: 'rhythm.genre',
    label: 'Genre',
    defaultPool: { options: ['none'], order: 'random' },
    describe: (v) => String(v),
  },
  {
    path: 'rhythm.swing',
    label: 'Swing',
    defaultPool: { options: [{ amount: 0.5, unit: 8 }], order: 'random' },
    describe: (v) => describeSwing(v as Swing),
  },
];

export const ALL_SCALE_OPTIONS = SCALES.map((s): HarmonyWhat => ({ kind: 'scale', scale: s.id }));
export const ALL_GENRES = GENRES;
