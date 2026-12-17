import {
  GENRES,
  meter,
  type BandGap,
  type HarmonyWhat,
  type Meter,
  type Swing,
  type Targets,
  type Voicing,
} from '../model';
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

const bars = (n: number) => `${n} ${n === 1 ? 'bar' : 'bars'}`;
export const describeGap = (g: BandGap): string =>
  g.rest ? `Plays ${bars(g.play)}, stops for ${g.rest}` : 'Never';

const GAPS: BandGap[] = [
  { play: 1, rest: 0 },
  { play: 3, rest: 1 },
  { play: 7, rest: 1 },
  { play: 2, rest: 2 },
  { play: 4, rest: 4 },
];

export const NO_TARGETS: Targets = { label: 'None', degrees: [] };
export const SINGLE_LINE: Voicing = { label: 'Single line' };

export const TARGET_OPTIONS: Targets[] = [
  NO_TARGETS,
  { label: 'Roots', degrees: ['1'] },
  { label: '3rds', degrees: ['3'] },
  { label: '7ths', degrees: ['7'] },
  { label: 'Guide tones (3rds and 7ths)', degrees: ['guide'] },
  { label: 'Chord tones', degrees: ['1', '3', '5', '7'] },
  { label: '3rds', degrees: ['3'], approach: 'a half step below' },
  { label: '3rds', degrees: ['3'], approach: 'a half step above' },
  { label: '3rds, then 7ths', degrees: ['3', '7'], approach: 'an enclosure' },
  { label: 'Upper extensions (9, 11, 13)', degrees: ['9', '11', '13'] },
];

export const VOICING_OPTIONS: Voicing[] = [
  SINGLE_LINE,
  { label: 'Arpeggios' },
  { label: 'Shells (root, 3rd, 7th)' },
  { label: 'Drop-2' },
  { label: 'Drop-3' },
  { label: 'Triads' },
  { label: 'Quartal stacks' },
  { label: 'Double stops in 3rds' },
  { label: 'Double stops in 6ths' },
  { label: 'Octaves' },
  { label: 'Extended shapes (maj9, m9, 9)' },
];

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
    options: ['drone', 'chords', 'chords and drone', 'bass and drums', 'drums only', 'none'],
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
    path: 'harmony.pace',
    label: 'Chord length',
    defaultPool: { options: [1], order: 'random' },
    options: [4, 2, 1, 0.5],
    describe: (v) =>
      v === 1 ? 'As written' : (v as number) > 1 ? `${v}× as long` : 'Half as long',
  },
  {
    path: 'targets',
    label: 'Targets',
    defaultPool: { options: [NO_TARGETS], order: 'random' },
    options: TARGET_OPTIONS,
    describe: (v) => {
      const t = v as Targets;
      return t.approach ? `${t.label}, from ${t.approach}` : t.label;
    },
  },
  {
    path: 'voicing',
    label: 'Play',
    defaultPool: { options: [SINGLE_LINE], order: 'random' },
    options: VOICING_OPTIONS,
    describe: (v) => (v as Voicing).label,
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
  {
    path: 'rhythm.gap',
    label: 'Band stops',
    defaultPool: { options: [GAPS[0]], order: 'random' },
    options: GAPS,
    describe: (v) => describeGap(v as BandGap),
  },
];

export const ALL_GENRES = GENRES;
