import type { ChordView, DrillView } from '../events';
import { template } from './progressions';
import type { Drill, HarmonyWhat, Meter } from '../model';
import type { PartDefinition } from '../plugin';
import {
  chordOn,
  chordSymbol,
  customScale,
  degree,
  modeTonic,
  note,
  noteName,
  pitchClass,
  scaleType,
  spellScale,
  spellTonic,
  type Chord,
  type Note,
  type ScaleType,
} from '../theory';

export interface Harmony {
  readonly tonic: Note;
  readonly scale: ScaleType | null;
}

/** Works out the drill's key and scale from its harmony parts. */
export function harmonyOf(values: Readonly<Record<string, unknown>>): Harmony {
  const what = values['harmony.what'] as HarmonyWhat | undefined;
  const keyPc = (values['harmony.key'] as number | undefined) ?? 0;
  if (!what) return { tonic: spellTonic(keyPc, scaleType('ionian')), scale: null };
  switch (what.kind) {
    case 'scale': {
      const type = scaleType(what.scale);
      return { tonic: spellTonic(keyPc, type), scale: type };
    }
    case 'mode': {
      const { tonic, type } = modeTonic(note(what.parentKey), what.parent, what.mode);
      return { tonic, scale: type };
    }
    case 'custom': {
      const type = customScale('custom', what.degrees.map(degree));
      return { tonic: spellTonic(keyPc, scaleType('ionian')), scale: type };
    }
    case 'chord':
    case 'progression':
      return {
        tonic: spellTonic(
          keyPc,
          scaleType(what.kind === 'progression' && what.mode === 'minor' ? 'aeolian' : 'ionian'),
        ),
        scale: null,
      };
  }
}

/** The key part's value when the harmony fixes it (a mode of a fixed parent). */
export function impliedKey(what: HarmonyWhat | undefined): number | undefined {
  if (what?.kind !== 'mode') return undefined;
  return pitchClass(harmonyOf({ 'harmony.what': what }).tonic);
}

export function viewOf(drill: Drill, parts: readonly PartDefinition[]): DrillView {
  const { tonic, scale } = harmonyOf(drill.values);
  const what = drill.values['harmony.what'] as HarmonyWhat | undefined;
  const key = noteName(tonic);
  const title = scale
    ? `${key} ${scale.name}`
    : what?.kind === 'progression'
      ? `${what.title} in ${key}`
      : `${key} ${what?.kind === 'chord' ? what.quality : ''}`.trim();
  const details = parts
    .filter(
      (p) =>
        !p.path.startsWith('harmony.') &&
        p.path !== 'backing' &&
        drill.values[p.path] !== undefined,
    )
    .map((p) => ({ label: p.label, value: p.describe(drill.values[p.path]) }));
  return {
    title,
    key,
    keyPc: pitchClass(tonic),
    scale: scale?.id ?? null,
    notes: scale ? spellScale(tonic, scale) : [],
    backing: String(drill.values['backing'] ?? 'none'),
    details,
    values: drill.values,
    ...progressionOf(drill, tonic, scale),
  };
}

const chordView = (c: Chord): ChordView => ({
  symbol: chordSymbol(c),
  numeral: c.numeral,
  rootPc: pitchClass(c.root),
  notes: c.notes,
  targets: [],
  scale: null,
});

/** The chords the backing plays: built from the drill's scale with its progression template (FR-12). */
function progressionOf(
  drill: Drill,
  tonic: Note,
  scale: ScaleType | null,
): Pick<DrillView, 'chords' | 'progression'> {
  const backing = String(drill.values['backing'] ?? '');
  if (!backing.includes('chords') || !scale) return { chords: [], progression: null };
  const t = template(String(drill.values['harmony.progression'] ?? 'I-IV-V-I'));
  const beats = (drill.values['rhythm.meter'] as Meter | undefined)?.beats ?? 4;
  return {
    chords: t.degrees.map((d) => ({ chord: chordView(chordOn(tonic, scale, d)), beats })),
    progression: t.name,
  };
}
