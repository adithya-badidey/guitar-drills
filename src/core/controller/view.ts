import type { ChordView, DrillView } from '../events';
import { template } from './progressions';
import type { BandGap, Drill, HarmonyWhat, Meter, Targets } from '../model';
import type { PartDefinition } from '../plugin';
import {
  degreeInterval,
  resolveFunction,
  shiftKey,
  transpose,
  type SpelledNote,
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
      ? `${what.title} in ${key}${what.mode === 'minor' ? ' minor' : ''}`
      : `${key} ${what?.kind === 'chord' ? what.quality : ''}`.trim();
  const details = parts
    .filter(
      (p) =>
        !p.path.startsWith('harmony.') &&
        p.path !== 'backing' &&
        // Only worth showing when the band does stop.
        !(p.path === 'rhythm.gap' && !(drill.values[p.path] as BandGap | undefined)?.rest) &&
        drill.values[p.path] !== undefined,
    )
    .map((p) => ({ label: p.label, value: p.describe(drill.values[p.path]) }));
  return {
    title,
    key,
    keyPc: pitchClass(tonic),
    scale: scale?.id ?? null,
    notes: scale
      ? spellScale(tonic, scale)
      : what?.kind === 'progression'
        ? progressionScale(what, tonic)
        : [],
    backing: String(drill.values['backing'] ?? 'none'),
    details,
    values: drill.values,
    ...progressionOf(drill, tonic, scale),
  };
}

/** The notes to aim for on a chord: its own tones by number, or extensions above its root (K4). */
export function targetNotes(c: Chord, t: Targets | undefined): SpelledNote[] {
  if (!t) return [];
  const out: SpelledNote[] = [];
  for (const d of t.degrees.flatMap((x) => (x === 'guide' ? ['3', '7'] : [x]))) {
    const plain = !/[b#]/.test(d) && Number(d) <= 7;
    const tone = c.notes.find((n) => n.degree.replace(/[♭♯𝄫𝄪]/gu, '') === d);
    if (plain) {
      if (tone) out.push(tone);
      continue;
    }
    const n = transpose(c.root, degreeInterval(degree(d)));
    out.push({ note: n, name: noteName(n), degree: d.replace(/b/g, '♭').replace(/#/g, '♯') });
  }
  return out;
}

const chordView = (
  c: Chord,
  targets: Targets | undefined,
  scale: StepScale | null = null,
  outside = false,
): ChordView => ({
  symbol: chordSymbol(c),
  numeral: c.numeral,
  rootPc: pitchClass(c.root),
  notes: c.notes,
  // Aiming for chord tones makes no sense while you're outside.
  targets: outside ? [] : targetNotes(c, targets),
  scale: scale?.notes ?? null,
  scaleName: scale?.name ?? null,
  outside,
});

interface StepScale {
  readonly notes: readonly SpelledNote[];
  readonly name: string;
}

/** A chord's own scale, e.g. "dorian" on its root, or "altered@5" a 5th above it. */
function stepScale(text: string, root: Note): StepScale {
  const [id, at] = text.split('@') as [string, string?];
  const type = scaleType(id);
  let tonic = at ? transpose(root, degreeInterval(degree(at))) : root;
  // Far from the key, the strict spelling can need double flats: use the simplest instead.
  if (at && spellScale(tonic, type).some((n) => Math.abs(n.note.acc) > 1))
    tonic = spellTonic(pitchClass(tonic), type);
  return { notes: spellScale(tonic, type), name: `${noteName(tonic)} ${type.name}` };
}

const paced = (beats: number, pace: number) => Math.max(1, Math.round(beats * pace));

/**
 * The chords of the drill: a progression or tune written as chord functions,
 * or for a scale, its progression template when the backing plays chords (FR-12).
 */
function progressionOf(
  drill: Drill,
  tonic: Note,
  scale: ScaleType | null,
): Pick<DrillView, 'chords' | 'progression'> {
  const what = drill.values['harmony.what'] as HarmonyWhat | undefined;
  const pace = (drill.values['harmony.pace'] as number | undefined) ?? 1;
  const targets = drill.values['targets'] as Targets | undefined;
  if (what?.kind === 'progression') {
    const list =
      what.form && what.sections ? what.form.flatMap((s) => what.sections![s] ?? []) : what.steps;
    return {
      chords: list.map((step) => {
        const key = step.key ? shiftKey(tonic, step.key) : tonic;
        const c = resolveFunction(step.fn, key);
        const own = step.scale ? stepScale(step.scale, c.root) : null;
        return { chord: chordView(c, targets, own, step.outside), beats: paced(step.beats, pace) };
      }),
      progression: what.title,
    };
  }
  const backing = String(drill.values['backing'] ?? '');
  if (!backing.includes('chords') || !scale) return { chords: [], progression: null };
  const t = template(String(drill.values['harmony.progression'] ?? 'I-IV-V-I'));
  const beats = (drill.values['rhythm.meter'] as Meter | undefined)?.beats ?? 4;
  return {
    chords: (t.byScale?.[scale.id] ?? t.degrees).map((d) => ({
      chord: chordView(chordOn(tonic, scale, d), targets),
      beats: paced(beats, pace),
    })),
    progression: t.name,
  };
}

/** The scale shown for a progression: its own (rooted on a degree of the key), or the key's major or minor. */
export function progressionScale(
  what: Extract<HarmonyWhat, { kind: 'progression' }>,
  tonic: Note,
): readonly SpelledNote[] {
  if (what.scale) {
    const [id, at] = what.scale.split('@') as [string, string?];
    const root = at ? transpose(tonic, degreeInterval(degree(at))) : tonic;
    return spellScale(root, scaleType(id));
  }
  return spellScale(tonic, scaleType(what.mode === 'minor' ? 'aeolian' : 'ionian'));
}
