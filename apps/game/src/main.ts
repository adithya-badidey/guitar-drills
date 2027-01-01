import { Band, keysNote, playPart } from './audio/band';
import { KNOBS, presetOf, PRESETS, randomPatch, readPatch, WAVES, type Patch } from './audio/patch';
import { INSTRUMENTS, Synth, type Instrument, type LeadVoice } from './audio/synth';
import { drawText } from './gfx/font';
import { drawChord, drawNote, drawStaff, INK, PAPER } from './gfx/sheet';
import { drawHero } from './gfx/sprites';
import { BOSS_LIST, Stage, type StageText } from './gfx/stage';
import { drawPostcard, drawWorld, FLOOR, H, W, WORLD_H } from './gfx/world';
import { keyNote } from './keys';
import {
  Guitar,
  CONNECTED,
  MIN_VELOCITY,
  type Gesture,
  type Ghost,
  type Move,
  type Pick,
} from '@guitar-drills/guitar-midi';
import { arrange, chordAt, type Part } from './score/counterpoint';
import { freshPage } from './score/fresh';
import { LEVELS, songPage, type Level } from './score/levels';
import {
  homeOf,
  parsePitch,
  placeText,
  type Mark,
  type Note,
  type Pitch,
  type Score,
} from './score/notation';
import {
  BOSSES,
  cleared,
  doneOf,
  finish,
  levelOf,
  mastery,
  need,
  newProgress,
  nextBoss,
  nextStep,
  PASS,
  RATE,
  remember,
  STAGES,
  stageFor,
  type StageName,
} from './score/progress';
import { Reader, type Heard } from './score/reader';

/** How long a slide or bend must rest on a pitch to count as a note, in seconds. */
const PASSING = 0.13;

const canvas = document.querySelector<HTMLCanvasElement>('#screen')!;
const g = canvas.getContext('2d')!;
g.imageSmoothingEnabled = false;
/** Whole steps only, so every pixel stays square. */
function fit(): void {
  const scale = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H)));
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
}
addEventListener('resize', fit);
fit();

// --- Settings -------------------------------------------------------------
const CHOICES = [...STAGES, 'listen'] as const;
type Choice = (typeof CHOICES)[number];
/** What the guitar's delay is taken to be until it's tested, in seconds. */
const UNTESTED = 0.03;
/** The highest the softest note can be set to. */
const SOFTEST = 90;
const evenMix = () =>
  Object.fromEntries(INSTRUMENTS.map((who) => [who, 7])) as Record<Instrument, number>;
const settings = {
  /** play your guitar's notes through the game's synth too */
  guitarSound: false,
  /** how late the guitar's notes arrive, in seconds, from the timing check */
  delay: UNTESTED,
  /** how long the guitar's notes can be followed, in seconds, from the hold test; 0 is not at all */
  follows: null as number | null,
  /** notes struck softer than this don't count, out of 127 */
  softest: MIN_VELOCITY,
  patch: readPatch(undefined),
  /** how loud the game's effects are, 0 to 10 */
  effects: 7,
  /** how loud the band is, 0 to 10; the click stays */
  band: 7,
  /** how loud each part of it is, 0 to 10 */
  mix: evenMix(),
  progress: newProgress(),
  /** the level last chosen */
  at: 0,
};
try {
  const saved = JSON.parse(localStorage.getItem('chord-runner') ?? '{}') as Partial<
    typeof settings
  >;
  Object.assign(settings, saved);
  settings.patch = readPatch(settings.patch);
  if (!(settings.effects >= 0 && settings.effects <= 10)) settings.effects = 7;
  if (!(settings.band >= 0 && settings.band <= 10)) settings.band = 7;
  if (!(settings.softest >= 0 && settings.softest <= SOFTEST)) settings.softest = MIN_VELOCITY;
  settings.mix = { ...evenMix(), ...settings.mix };
  for (const who of INSTRUMENTS)
    if (!(settings.mix[who] >= 0 && settings.mix[who] <= 10)) settings.mix[who] = 7;
  settings.progress = { ...newProgress(), ...settings.progress };
  if (!LEVELS[settings.at]) settings.at = 0;
} catch {
  // Unreadable settings: keep the defaults.
}
const save = () => {
  try {
    localStorage.setItem('chord-runner', JSON.stringify(settings));
  } catch {
    // Private windows may refuse; the game still works.
  }
};
const cycle = <T>(list: readonly T[], value: T, by: number): T =>
  list[(list.indexOf(value) + by + list.length) % list.length]!;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

// --- Sound and guitar -----------------------------------------------------
let synth: Synth | null = null;
const guitar = new Guitar(onGesture);
guitar.tracker.softest = settings.softest;
/** Browsers allow sound only after a click or key press. */
function wake(): Synth {
  if (!synth) {
    synth = new Synth();
    synth.setPatch(settings.patch);
    synth.setEffects(settings.effects);
    synth.setBand(settings.band);
    for (const who of INSTRUMENTS) synth.setLevel(who, settings.mix[who]);
  }
  if (synth.ctx.state !== 'running' && !(screen.name === 'play' && screen.paused))
    void synth.ctx.resume();
  void guitar.connect();
  return synth;
}
/** The audio time at which a note was struck, as you heard the band at that moment. */
function heardAt(n: { time: number; from: 'guitar' | 'keys' }): number {
  const s = synth!;
  const ago = Math.max(0, (performance.now() - n.time) / 1000);
  return s.ctx.currentTime - ago - s.latency - (n.from === 'guitar' ? settings.delay : 0);
}

// --- Screens --------------------------------------------------------------
interface Play {
  name: 'play';
  level: Level;
  score: Score;
  /** which boss, if it's a fight */
  boss: number | null;
  choice: Choice;
  reader: Reader;
  /** what the band plays around the tune */
  parts: readonly Part[];
  stage: Stage;
  /** seconds to a quarter note */
  spb: number;
  /** none until you start */
  band: Band | null;
  started: boolean;
  /** where the page is, in quarter notes; only walking sets it directly */
  pos: number;
  /** when the page began waiting for this note, by the audio clock */
  since: number;
  last: number;
  line: string;
  paused: boolean;
  /** when the lights went out, by the audio clock */
  downAt: number | null;
  /** how far Listen has played */
  heard: number;
}
interface Results {
  name: 'results';
  level: Level;
  stage: StageName;
  boss: number | null;
  reader: Reader;
  percent: number;
  /** the lights went out before the end */
  down: boolean;
  /** this section's bosses beaten so far, and whether this one is new */
  stars: number;
  fresh: boolean;
  record: boolean;
  row: number;
  frame: number;
}
/** The hold test: one note to every four clicks. */
interface Holding {
  name: 'holding';
  zero: number;
  sent: number;
  /** each note's start and length, in seconds; no length while it rings */
  notes: { id: number; at: number; length: number | null }[];
  result: number | null;
}
/** What you play, written down as you play it. */
interface Check {
  name: 'check';
  notes: Written[];
  /** the last slide, or a note that wasn't counted */
  seen: string;
  ghost: Ghost | null;
  pick: Pick | null;
  /** columns scrolled off the left, as drawn */
  scroll: number;
}
/** Strings struck within this long are a chord, in milliseconds. */
const TOGETHER = 45;
interface Written {
  readonly id: number;
  midi: number;
  string: number | null;
  fret: number | null;
  /** in performance time */
  began: number;
  ended: number | null;
  /** notes struck together share one */
  readonly column: number;
}
type Screen =
  | { name: 'map'; row: number }
  | { name: 'card'; level: Level; choice: Choice }
  | { name: 'notebook'; at: number }
  | Check
  | { name: 'synth'; row: number }
  | { name: 'sounds'; row: number; band: Band; score: Score }
  | { name: 'timing'; zero: number; sent: number; offs: number[]; result: number | null }
  | Holding
  | Play
  | Results;
/** On the map, 0 to 11 are sections and the rest is the menu under them. */
let screen: Screen = { name: 'map', row: settings.at };
let frame = 0;
if (import.meta.env.DEV) Object.assign(window, { game: () => screen });

function openCard(
  level: Level,
  choice: Choice = stageFor(levelOf(settings.progress, level.id)),
): void {
  settings.at = LEVELS.indexOf(level);
  save();
  screen = { name: 'card', level, choice };
}
/** Puts a page up to look over: new music, or a boss's song. Your first note starts the clock. */
function open(level: Level, choice: Choice): void {
  wake();
  const boss = choice === 'boss' ? nextBoss(levelOf(settings.progress, level.id)) : null;
  const score =
    boss === null ? freshPage(level, (m) => need(settings.progress, m)) : songPage(level, boss);
  const stage = choice === 'listen' ? 'run' : choice;
  const spb = 60 / (score.tempo * RATE[stage]) / score.meter.pulse;
  const reader = new Reader(score, spb, choice === 'slow', settings.follows ?? 60);
  screen = {
    name: 'play',
    level,
    score,
    boss,
    choice,
    reader,
    parts: arrange(score),
    stage: new Stage(level, score, reader, boss, PASS[stage], (name, size) =>
      synth?.fx(name, size),
    ),
    spb,
    band: null,
    started: false,
    pos: -1,
    since: 0,
    last: 0,
    line: '',
    paused: false,
    heard: 0,
    downAt: null,
  };
  if (choice === 'listen') begin(screen);
}
function begin(s: Play): void {
  const { ctx } = synth!;
  s.started = true;
  s.last = s.since = ctx.currentTime;
  if (s.choice === 'slow') s.pos = 0;
  else {
    const zero = ctx.currentTime + 0.25 + Band.countIn(s.score) * s.spb;
    s.band = new Band(synth!, s.score, s.parts, s.spb, zero);
  }
}
function timing(): void {
  const s = wake();
  screen = { name: 'timing', zero: s.ctx.currentTime + 0.6, sent: 0, offs: [], result: null };
}
function holding(): void {
  const s = wake();
  screen = { name: 'holding', zero: s.ctx.currentTime + 0.6, sent: 0, notes: [], result: null };
}
function quiet(): void {
  if (!synth) return;
  // Drop anything still scheduled by starting again with a fresh sound engine.
  void synth.ctx.close();
  synth = null;
  live.clear();
}
function toMap(row = settings.at): void {
  if (screen.name === 'play') {
    quiet();
    save();
  }
  if (screen.name === 'sounds') quiet();
  screen = { name: 'map', row };
}
/** One step back. */
function back(): void {
  if (screen.name === 'play') {
    const { level, choice } = screen;
    quiet();
    openCard(level, choice === 'listen' ? undefined : choice);
  } else if (screen.name === 'notebook') toMap(menuRow('Notes'));
  else if (screen.name === 'synth') toMap(menuRow('Guitar'));
  else if (screen.name === 'sounds') toMap(menuRow('Sounds'));
  else if (screen.name === 'check') toMap(menuRow('Check'));
  else if (screen.name === 'timing') toMap(menuRow('Timing'));
  else if (screen.name === 'holding') toMap(menuRow('Holds'));
  else toMap();
}
function pause(on: boolean): void {
  if (screen.name !== 'play' || !synth) return;
  screen.paused = on;
  // The whole game follows the audio clock, so stopping it stops everything.
  void (on ? synth.ctx.suspend() : synth.ctx.resume());
}

// --- The guitar synth's controls ---
interface Control {
  readonly label: string;
  readonly text: () => string;
  /** 0 to 10, for the ones drawn as a bar */
  readonly level?: () => number;
  readonly turn: (by: number) => void;
}
function change(by: Partial<Patch>): void {
  settings.patch = { ...settings.patch, ...by };
  synth?.setPatch(settings.patch);
}
function turnBand(by: number): void {
  settings.band = clamp(settings.band + by, 0, 10);
  synth?.setBand(settings.band);
}
const controls: readonly Control[] = [
  {
    label: 'Guitar in game',
    text: () => (settings.guitarSound ? 'on' : 'off'),
    turn: () => void (settings.guitarSound = !settings.guitarSound),
  },
  {
    label: 'Preset',
    text: () => PRESETS[presetOf(settings.patch)]?.[0] ?? 'My own',
    turn: (by) => {
      const at = presetOf(settings.patch);
      const next = at < 0 ? (by > 0 ? 0 : PRESETS.length - 1) : at + by + PRESETS.length;
      change(PRESETS[next % PRESETS.length]![1]);
    },
  },
  {
    label: 'Wave',
    text: () => settings.patch.wave,
    turn: (by) => change({ wave: cycle(WAVES, settings.patch.wave, by) }),
  },
  {
    label: 'Octave',
    text: () => (settings.patch.octave > 0 ? '+' : '') + settings.patch.octave,
    turn: (by) => change({ octave: clamp(settings.patch.octave + by, -2, 2) }),
  },
  ...KNOBS.map(([id, label]): Control => ({
    label,
    text: () => String(settings.patch[id]),
    level: () => settings.patch[id],
    turn: (by) => change({ [id]: clamp(settings.patch[id] + by, 0, 10) }),
  })),
];
const soundControls: readonly Control[] = [
  {
    label: 'Effects',
    text: () => String(settings.effects),
    level: () => settings.effects,
    turn: (by) => {
      settings.effects = clamp(settings.effects + by, 0, 10);
      synth?.setEffects(settings.effects);
      synth?.fx('clap', 4);
    },
  },
  {
    label: 'Whole band',
    text: () => String(settings.band),
    level: () => settings.band,
    turn: turnBand,
  },
  ...INSTRUMENTS.map((who): Control => ({
    label: `${who[0]!.toUpperCase()}${who.slice(1)}`,
    text: () => String(settings.mix[who]),
    level: () => settings.mix[who],
    turn: (by) => {
      settings.mix[who] = clamp(settings.mix[who] + by, 0, 10);
      synth?.setLevel(who, settings.mix[who]);
    },
  })),
];
/** The two menus of controls: what's in them, where the first is, and how far apart they are. */
const PANELS = {
  synth: { list: controls, top: 45, step: 9 },
  sounds: { list: soundControls, top: 50, step: 16 },
} as const;
/** The band plays the chosen level's first song while you set it, over and over. */
function sounds(row = 1): void {
  const s = wake();
  const level = LEVELS[settings.at]!;
  const score = songPage(level, 0);
  const spb = 60 / score.tempo / score.meter.pulse;
  const zero = s.ctx.currentTime + 0.2 + Band.countIn(score) * spb;
  screen = { name: 'sounds', row, score, band: new Band(s, score, arrange(score), spb, zero) };
}
const BAR_X = 116;
const BAR_STEP = 8;

const GRID = 0.6;
const TAPS = 12;
/** The hold test: a bar to listen, then four notes. */
const HOLD_TAPS = 20;
const HOLD_BAR = 4;

const MENU: readonly (readonly [label: string, what: string, go: () => void])[] = [
  [
    'Notes',
    'Every note, and how well you know it',
    () => void (screen = { name: 'notebook', at: 9 }),
  ],
  ['Guitar', "Your guitar's own synth", () => void (screen = { name: 'synth', row: 1 })],
  ['Sounds', 'The band, the click and the effects', () => sounds()],
  [
    'Check',
    'See what the guitar is sending',
    () =>
      void (screen = { name: 'check', notes: [], seen: '', ghost: null, pick: null, scroll: 0 }),
  ],
  ['Timing', "Test the guitar's delay", timing],
  ['Holds', 'Test how long it can follow a note', holding],
];
/** What a test last found, in a few letters, to go under its name. */
function found(label: string): string {
  const { delay, follows } = settings;
  if (label === 'Timing') return delay === UNTESTED ? 'unset' : `${Math.round(delay * 1000)} ms`;
  if (label !== 'Holds') return '';
  if (follows === null) return 'unset';
  return follows === 60 ? 'all' : follows ? `${follows.toFixed(1)} s` : 'off';
}
const menuRow = (label: string) => LEVELS.length + MENU.findIndex(([l]) => l === label);
const COLS = 4;
type Card = Extract<Screen, { name: 'card' }>;
const STAGE_TEXT: Record<Choice, readonly [name: string, what: string, goal: string]> = {
  slow: ['Slow', 'New music. It waits for you.', 'Read 60% first time to clear it.'],
  walk: ['Walk', 'New music, with the band at 70%.', 'Read 80% to clear it.'],
  run: ['Run', 'New music, at full speed.', 'Read 80% to clear it.'],
  boss: ['Boss', 'A monster scares the crowd away.', 'Play till he dances: 80% wins him.'],
  listen: ['Listen', 'Hear new music, and follow it.', 'Nothing to clear.'],
};
const following = (l: Level): Level | null => LEVELS[LEVELS.indexOf(l) + 1] ?? null;
const stepAfter = (r: Results) => nextStep({ ...r, next: following(r.level)?.place ?? null });
/** The suggested step comes first; the rest are always in the same places. */
const resultRows: readonly {
  label: (r: Results) => string;
  go: (r: Results) => void;
}[] = [
  {
    label: (r) => stepAfter(r).label,
    go: (r) => {
      const { stage } = stepAfter(r);
      if (stage) open(r.level, stage);
      else openCard(following(r.level)!);
    },
  },
  {
    label: (r) => (r.stage === 'boss' ? 'Another boss' : `Another ${STAGE_TEXT[r.stage][0]}`),
    go: (r) => open(r.level, r.stage),
  },
  {
    label: (r) => (r.stage === 'boss' ? 'Practice run' : 'Final boss'),
    go: (r) => open(r.level, r.stage === 'boss' ? 'run' : 'boss'),
  },
  { label: () => 'Next level', go: (r) => openCard(following(r.level) ?? LEVELS[0]!) },
  { label: () => 'Map', go: () => toMap() },
];
const NOTEBOOK: readonly Pitch[] = Array.from({ length: 18 }, (_, i) =>
  parsePitch(`${'CDEFGAB'[(i + 2) % 7]}${3 + Math.floor((i + 2) / 7)}`),
);

// --- Input ----------------------------------------------------------------
/** The note each string is on, while it may still slide or bend. */
interface Live {
  midi: number;
  /** when it reached this pitch, by the audio clock, and in performance time */
  at: number;
  began: number;
  settled: boolean;
  string: number | null;
  voice: LeadVoice | null;
  from: 'guitar' | 'keys';
  /** the note on the page this was wrong for, if it was */
  wrong: number | null;
  /** the note on the page this is, while it's being held */
  read: number | null;
  /** when the string stopped, in performance time */
  ended: number | null;
}
const live = new Map<number, Live>();

/** The string behind a note stopped or moved on, at this performance time. */
function letGo(l: Live, time: number): void {
  l.ended = time;
  if (l.read === null || screen.name !== 'play' || !screen.band) return;
  const { band, reader } = screen;
  reader.release(l.read, (heardAt({ time, from: l.from }) - band.zero) / band.spb);
}
/** Gives what was played to the page, and remembers which note it was. */
function give(s: Play, l: Live, midi: number, heard: number): void {
  const h = take(s, midi, heard);
  l.wrong = h?.kind === 'wrong' ? h.note.index : null;
  l.read = h && h.kind !== 'wrong' ? h.note.index : null;
}
function onGesture(e: Gesture): void {
  if (!synth || synth.ctx.state !== 'running') return;
  const now = synth.ctx.currentTime;
  if (e.type === 'end') {
    if (screen.name === 'check') stopWriting(screen, (n) => n.id === e.id, e.time);
    // A slide lifts off one note just before the next, so wait a moment before fading.
    const l = live.get(e.id);
    l?.voice?.release((CONNECTED + 10) / 1000);
    if (l) letGo(l, e.time);
    if (screen.name === 'holding') {
      const n = screen.notes.find((x) => x.id === e.id);
      if (n) n.length = e.time / 1000 - n.at;
    }
    return;
  }
  if (e.type === 'ghost') {
    if (screen.name === 'check')
      Object.assign(screen, {
        ghost: e,
        seen: `Ghost ${NAMES[e.midi % 12]}: ${e.why === 'quiet' ? 'too soft' : 'heard twice'}`,
      });
    return;
  }
  if (e.type === 'move') {
    const l = live.get(e.id);
    if (!l) return;
    l.voice?.hold();
    if (l.wrong !== null && screen.name === 'play') {
      screen.reader.forgive(l.wrong, l.midi);
      screen.line = '';
      l.wrong = null;
    }
    l.voice?.to(e.midi);
    if (screen.name === 'check') {
      screen.seen = techniqueText(e, screen.pick) || screen.seen;
      const n = screen.notes.findLast((x) => x.id === e.id);
      const midi = Math.round(e.midi);
      if (n && n.midi !== midi && Math.abs(e.midi - n.midi) >= 0.65) {
        // Only passing through on the way somewhere: it was never a note of its own.
        if (e.time - n.began < PASSING * 1000)
          Object.assign(n, { midi, string: e.string, fret: e.fret, began: e.time, ended: null });
        else write(screen, e.id, midi, e);
      }
    }
    if (Math.abs(e.midi - l.midi) >= 0.65) {
      letGo(l, e.time);
      Object.assign(l, {
        midi: Math.round(e.midi),
        at: now,
        began: e.time,
        settled: false,
        read: null,
        ended: null,
      });
    }
    return;
  }
  const voice =
    e.from === 'keys' || settings.guitarSound || screen.name === 'synth'
      ? synth.lead(now, e.midi, e.velocity)
      : null;
  // A string plays one note at a time: a new pluck stops the old one.
  if (e.string !== null)
    for (const l of live.values())
      if (l.string === e.string) {
        l.voice?.release(0, 0.02);
        if (l.ended === null) letGo(l, e.time);
      }
  // The same note on the same string, straight after: the pickup blinked.
  const same = [...live.values()].findLast(
    (l) =>
      e.string !== null &&
      l.string === e.string &&
      l.midi === Math.round(e.midi) &&
      e.time - (l.ended ?? 0) < 120,
  );
  // Only the last few notes can still be ringing.
  for (const [id, l] of live) if (now - l.at > 14) live.delete(id);
  live.set(e.id, {
    midi: Math.round(e.midi),
    at: now,
    began: e.time,
    settled: true,
    string: e.string,
    voice,
    from: e.from,
    wrong: null,
    read: null,
    ended: null,
  });
  if (screen.name === 'check') {
    Object.assign(screen, { pick: e, seen: '', ghost: null });
    write(screen, e.id, Math.round(e.midi), e);
  } else if (screen.name === 'timing') {
    if (screen.result !== null || e.velocity < 25) return;
    // Measured with no correction, against the nearest click.
    const t = heardAt(e) + (e.from === 'guitar' ? settings.delay : 0) - screen.zero;
    const click = Math.round(t / GRID);
    if (click >= 4 && click < TAPS) screen.offs.push(t - click * GRID);
  } else if (screen.name === 'holding') {
    if (screen.result !== null || e.velocity < 25) return;
    const click = Math.round((heardAt(e) - screen.zero) / GRID);
    if (click < HOLD_BAR - 1 || click >= HOLD_TAPS) return;
    const last = screen.notes.at(-1);
    if (last && last.length === null) last.length = e.time / 1000 - last.at;
    screen.notes.push({ id: e.id, at: e.time / 1000, length: null });
  } else if (screen.name === 'play') {
    const l = live.get(e.id)!;
    give(screen, l, Math.round(e.midi), heardAt(e));
    if (l.read === null && same && same.read !== null) {
      l.read = same.read;
      screen.reader.release(l.read, null);
    }
  }
}
function techniqueText(e: Move, pick: Pick | null): string {
  if (!pick || e.technique === 'bend') return '';
  const by = e.midi - pick.midi;
  if (e.technique === 'slide') return `Slide ${by < 0 ? 'down' : 'up'} ${Math.abs(Math.round(by))}`;
  return by < 0 ? 'Pull-off or slide' : 'Hammer-on or slide';
}
const stopWriting = (s: Check, which: (n: Written) => boolean, time: number): void => {
  for (const n of s.notes) if (n.ended === null && which(n)) n.ended = time;
};
/** Puts a note on the Check screen's sheet: beside the last, or on top if struck together. */
function write(s: Check, id: number, midi: number, e: Pick | Move): void {
  // A string plays one note at a time.
  stopWriting(s, (n) => n.id === id || (e.string !== null && n.string === e.string), e.time);
  const last = s.notes.at(-1);
  const first = last && s.notes.find((n) => n.column === last.column)!;
  const together =
    first &&
    e.time - first.began < TOGETHER &&
    !s.notes.some((n) => n.column === first.column && n.midi === midi);
  const column = last ? last.column + (together ? 0 : 1) : 0;
  s.notes.push({ id, midi, string: e.string, fret: e.fret, began: e.time, ended: null, column });
  if (s.notes.length > 100) s.notes.splice(0, 20);
}
/** A slide or bend that has stopped moving counts as a note of its own. */
function settle(s: Play): void {
  const now = synth!.ctx.currentTime;
  for (const l of live.values()) {
    if (l.settled || now - l.at < PASSING) continue;
    l.settled = true;
    give(s, l, l.midi, l.at - synth!.latency - settings.delay);
  }
}
/** A note from the player, `heard` by the audio clock. Returns what it was on the page. */
function take(s: Play, midi: number, heard: number): Heard | null {
  if (s.choice === 'listen' || s.paused || s.reader.down) return null;
  const first = s.score.notes[0]!;
  if (!s.started) {
    // Reading the first note is what starts the page.
    if (!first.pitches.some((p) => p.midi === midi)) {
      s.line = 'Not that one. Look at the first note.';
      return null;
    }
    s.line = '';
    begin(s);
    if (s.choice !== 'slow') return null;
  }
  const beat = s.band ? (heard - s.band.zero) / s.band.spb : s.pos;
  if (s.band && beat < -0.6) return null;
  const h = s.reader.play(midi, beat, heard);
  if (!h) return null;
  const now = synth!.ctx.currentTime;
  if (h.kind === 'hit') {
    const { clean } = s.reader.tries[h.note.index]!;
    if (clean) s.stage.hit(h.note, h.perfect, s.reader.times);
    else if (s.band) s.line = 'Only the written note';
    for (const p of h.note.pitches) remember(settings.progress, p.midi, clean);
    if (clean || !s.band) s.line = '';
    s.since = now;
    if (s.choice === 'slow') answer(s, h.note, now);
  } else if (h.kind === 'part') s.line = 'And the other one';
  else if (s.choice !== 'slow') s.stage.slip(NAMES[midi % 12]!);
  else {
    synth!.fx('wrong');
    s.line = h.octave
      ? `Right letter. Go ${h.way > 0 ? 'up' : 'down'} an octave`
      : `That was ${NAMES[midi % 12]}. Go ${h.way > 0 ? 'higher' : 'lower'}`;
    if (s.reader.tries[h.note.index]!.wrongs >= 2) help(s);
  }
  return h;
}
/** With no clock the band can't play along, so it answers each note with what belongs there. */
function answer(s: Play, n: Note, at: number): void {
  const { bar } = s.score.meter;
  const step = bar / s.score.chords[Math.floor(n.beat / bar)]!.length;
  if (Number.isInteger((n.beat % bar) / step)) {
    const c = chordAt(s.score, n.beat);
    for (const pc of [c.root, c.third, c.fifth]) synth!.keys(at, keysNote(pc), 1.6, 0.8);
  }
  for (const p of s.parts)
    if (p.beat >= n.beat - 0.01 && p.beat < n.beat + n.beats - 0.01)
      playPart(synth!, p, at + (p.beat - n.beat) * s.spb, s.spb);
}
function help(s: Play): void {
  const n = s.score.notes[s.reader.cursor];
  if (!n) return;
  s.reader.helped(n.index);
  s.line = n.pitches
    .map((p) => {
      const { string, fret } = homeOf(p.midi);
      return n.pitches.length > 1
        ? `${p.name}: str ${string} fr ${fret}`
        : `${p.name}: ${placeText(p.midi)}`;
    })
    .slice(0, 2)
    .join('  ');
}

addEventListener('keydown', (e) => {
  const first = !synth;
  const s = wake();
  if (e.key === 'Escape') return back();
  const across = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
  const down = { ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0;
  const enter = e.key === 'Enter' || e.key === ' ';
  if (across || down || enter) e.preventDefault();
  if (enter && e.repeat) return;
  if (screen.name === 'map' && (across || down || enter)) {
    s.blip();
    const { row } = screen;
    if (enter) return pressMap(row);
    // The menu under the map has more in a row than the map does.
    const place = row - LEVELS.length;
    const next =
      place >= 0 && down
        ? down < 0
          ? LEVELS.length - COLS + Math.floor(((place + 0.5) * COLS) / MENU.length)
          : row
        : down > 0 && row >= LEVELS.length - COLS
          ? LEVELS.length + Math.floor((((row % COLS) + 0.5) * MENU.length) / COLS)
          : row + across + down * COLS;
    if (next >= 0 && next < LEVELS.length + MENU.length) screen.row = next;
    return;
  }
  if (screen.name === 'card' && (across || down || enter)) {
    s.blip();
    if (enter) open(screen.level, screen.choice);
    else screen.choice = cycle(CHOICES, screen.choice, across || down);
    return;
  }
  if (screen.name === 'results' && (across || down || enter)) {
    s.blip();
    // One wide row, then two rows of two.
    if (enter) resultRows[screen.row]!.go(screen);
    else if (across) screen.row = clamp(screen.row + across, 0, 4);
    else if (screen.row === 0) screen.row = down > 0 ? 1 : 0;
    else if (down < 0) screen.row = screen.row < 3 ? 0 : screen.row - 2;
    else screen.row = Math.min(4, screen.row < 3 ? screen.row + 2 : screen.row);
    return;
  }
  if (screen.name === 'play' && !screen.started && down) return screen.stage.look(down);
  if (screen.name === 'play' && across) {
    turnBand(across);
    screen.stage.volume(settings.band);
    // Paused, the picture is still: draw it once more.
    stillShown = false;
    return save();
  }
  if (screen.name === 'notebook' && (across || down)) {
    screen.at = clamp(screen.at + across + down * 9, 0, NOTEBOOK.length - 1);
    s.lead(s.ctx.currentTime, NOTEBOOK[screen.at]!.midi, 70).release(0.3);
    return;
  }
  if (screen.name === 'synth' || screen.name === 'sounds') {
    const { list } = PANELS[screen.name];
    const r = e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey;
    if (down) screen.row = (screen.row + down + list.length) % list.length;
    else if (across) list[screen.row]!.turn(across);
    else if (r && screen.name === 'synth') change(randomPatch());
    else if (r) {
      settings.mix = evenMix();
      for (const who of INSTRUMENTS) s.setLevel(who, 7);
    }
    if (across || down || r) return save();
  }
  if (screen.name === 'check' && across) {
    settings.softest = guitar.tracker.softest = clamp(settings.softest + across * 2, 0, SOFTEST);
    return save();
  }
  if (screen.name === 'check' && e.key.toLowerCase() === 'r' && !e.metaKey && !e.ctrlKey) {
    screen.notes = [];
    return;
  }
  if (enter) {
    if (screen.name !== 'play') back();
    else if (screen.started) pause(!screen.paused);
    else begin(screen);
    return;
  }
  const n = keyNote(e);
  if (n && !first) {
    held.set(e.code, n.id);
    onGesture(n);
  }
});
function pressMap(row: number): void {
  if (row < LEVELS.length) openCard(LEVELS[row]!);
  else MENU[row - LEVELS.length]![2]();
}
/** Computer keys ring until you let go, like a string. */
const held = new Map<string, number>();
addEventListener('keyup', (e) => {
  const id = held.get(e.code);
  if (id === undefined) return;
  held.delete(e.code);
  onGesture({ type: 'end', id, time: e.timeStamp });
});
canvas.addEventListener('pointerdown', (e) => {
  const s = wake();
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W;
  const y = ((e.clientY - r.top) / r.height) * H;
  switch (screen.name) {
    case 'map': {
      if (y >= MENU_Y - 4) {
        s.blip();
        return pressMap(LEVELS.length + clamp(Math.floor((x - 2) / MENU_W), 0, MENU.length - 1));
      }
      const col = clamp(Math.floor((x - 6) / 61), 0, COLS - 1);
      const line = Math.floor((y - MAP_Y) / MAP_STEP);
      if (line < 0 || line > 2) return;
      s.blip();
      return pressMap(line * COLS + col);
    }
    case 'card': {
      if (y < CARD_Y - 6) return undefined;
      s.blip();
      if (y >= CARD_GO - 4) return open(screen.level, screen.choice);
      const i = CARD_X.findLastIndex((at) => x >= at - 6);
      if (y < CARD_Y + 11 && i >= 0) screen.choice = CHOICES[i]!;
      return undefined;
    }
    case 'results': {
      if (y < RESULT_Y - 3) return;
      s.blip();
      const line = clamp(Math.floor((y - RESULT_Y + 3) / RESULT_STEP), 0, 2);
      return resultRows[line ? line * 2 - 1 + (x > W / 2 ? 1 : 0) : 0]!.go(screen);
    }
    case 'notebook': {
      const line = Math.floor((y - 26) / 72);
      if (line < 0 || line > 1) return back();
      screen.at = line * 9 + clamp(Math.floor((x - 28) / 24), 0, 8);
      s.lead(s.ctx.currentTime, NOTEBOOK[screen.at]!.midi, 70).release(0.3);
      return;
    }
    case 'synth':
    case 'sounds': {
      if (y > 190) return back();
      const { list, top, step } = PANELS[screen.name];
      const i = Math.floor((y - top + 1) / step);
      const c = list[i];
      if (!c) return;
      screen.row = i;
      // A bar goes to where you click; the others step on, or back on their left half.
      if (c.level) c.turn(clamp(Math.round((x - BAR_X) / BAR_STEP), 0, 10) - c.level());
      else c.turn(x < 150 ? -1 : 1);
      return save();
    }
    case 'play':
      return screen.started ? pause(!screen.paused) : begin(screen);
    default:
      back();
  }
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  if (screen.name === 'sounds') back();
  else pause(true);
});

// --- Sound is scheduled off the drawing loop, so a slow frame can't upset the band ---
setInterval(() => {
  if (!synth || synth.ctx.state !== 'running') return;
  if (screen.name === 'play') screen.band?.tick();
  if (screen.name === 'sounds') {
    const { band, score, row } = screen;
    band.tick();
    if (synth.ctx.currentTime > band.zero + (score.beats + 1) * band.spb) sounds(row);
  }
  if ((screen.name === 'timing' || screen.name === 'holding') && screen.result === null) {
    const taps = screen.name === 'timing' ? TAPS : HOLD_TAPS;
    while (screen.sent < taps && screen.zero + screen.sent * GRID < synth.ctx.currentTime + 0.2) {
      synth.stick(screen.zero + screen.sent * GRID, screen.sent % 4 === 0);
      screen.sent++;
    }
  }
}, 25);

// --- Drawing --------------------------------------------------------------
const MAP_Y = 24;
const MAP_STEP = 46;
const MENU_Y = 204;
const MENU_W = 42;
/** Small letters, for descriptions. */
const dim = { color: '#a8a0c8', shadow: null, lower: true } as const;
const gold = { color: '#f8d848', shadow: null } as const;
const plain = { shadow: null } as const;

function box(x: number, y: number, w: number, h: number, edge = '#e8b030'): void {
  g.fillStyle = '#181028';
  g.fillRect(x, y, w, h);
  g.strokeStyle = edge;
  g.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
}
function stars(n: number, x: number, y: number): void {
  for (let i = 0; i < 3; i++)
    drawText(g, '★', x + i * 8, y, { color: i < n ? '#f8d848' : '#483c60', shadow: null });
}
function drawMap(row: number): void {
  g.fillStyle = '#181028';
  g.fillRect(0, 0, W, H);
  drawText(g, 'Footnotes', 6, 4, { scale: 2, color: '#f08050', shadow: '#58203c' });
  const total = LEVELS.reduce((a, l) => a + levelOf(settings.progress, l.id).beaten.length, 0);
  drawText(g, `★${total}/${LEVELS.length * BOSSES}`, W - 6, 8, { ...gold, align: 'right' });
  LEVELS.forEach((l, i) => {
    const x = 7 + (i % COLS) * 61;
    const y = MAP_Y + Math.floor(i / COLS) * MAP_STEP;
    const m = levelOf(settings.progress, l.id);
    const on = i === row;
    g.fillStyle = on ? (frame % 30 < 20 ? '#f8d848' : '#f8f8f0') : '#483c60';
    g.fillRect(x - 2, y - 2, 60, 34);
    // The chosen one shows its colours; the rest show how much is done.
    drawPostcard(g, l.theme, x, y, 56, 30, on ? Math.max(0.5, doneOf(m)) : doneOf(m));
    drawText(g, String(i + 1), x + 2, y + 2);
    stars(m.beaten.length, x + 17, y + 34);
  });
  const l = LEVELS[row];
  const m = l && levelOf(settings.progress, l.id);
  drawText(g, l ? l.place : (MENU[row - LEVELS.length]?.[1] ?? ''), W / 2, 162, {
    ...gold,
    align: 'center',
    lower: !l,
  });
  if (l && m) {
    drawText(g, l.teaches, W / 2, 172, { ...dim, align: 'center' });
    drawText(
      g,
      `Next: ${STAGE_TEXT[stageFor(m)][0]}   Bosses ${m.beaten.length}/${BOSSES}`,
      W / 2,
      182,
      {
        ...plain,
        align: 'center',
      },
    );
    if (guitar.state.kind !== 'connected')
      drawText(g, guitarLine(), W / 2, 192, { ...dim, align: 'center' });
  } else drawText(g, guitarLine(), W / 2, 176, { ...plain, align: 'center' });
  MENU.forEach(([label], i) => {
    const on = row === LEVELS.length + i;
    drawText(g, label, 2 + (i + 0.5) * MENU_W, MENU_Y, { ...(on ? gold : plain), align: 'center' });
    drawText(g, found(label), 2 + (i + 0.5) * MENU_W, MENU_Y + 11, { ...dim, align: 'center' });
    if (on) {
      g.fillStyle = '#f8d848';
      g.fillRect(4 + i * MENU_W, MENU_Y + 9, MENU_W - 4, 1);
    }
  });
}
function guitarLine(): string {
  switch (guitar.state.kind) {
    case 'connected':
      return `${guitar.state.name.replace(/ TP Guitar$/i, '')} ready`;
    case 'asking':
      return 'Allow MIDI: see the address bar';
    case 'waiting':
      return 'Press any key to begin';
    case 'none':
      return 'No guitar found: use keys A to K';
    case 'blocked':
      return 'MIDI is blocked: allow it, reload';
    case 'unsupported':
      return 'No MIDI here: try Chrome or Firefox';
  }
}
/** A few notes on a staff, with their names and where they are on the neck. */
function drawLesson(notes: readonly Pitch[], top: number, sharps = 0): void {
  g.fillStyle = PAPER;
  g.fillRect(8, top, W - 16, 82);
  const base = top + 36;
  drawStaff(g, 12, base, W - 24, sharps);
  notes.forEach((p, i) => {
    const x = Math.round(68 + ((i + 0.5) * 172) / notes.length);
    drawNote(g, x, base, p);
    const { string, fret } = homeOf(p.midi);
    const style = { color: INK, shadow: null, align: 'center' } as const;
    drawText(g, p.name, x, top + 63, { ...style, color: '#b04020' });
    drawText(g, fret ? `S${string} F${fret}` : `S${string} open`, x, top + 73, style);
  });
  drawText(g, 'String', 14, top + 63, { color: '#806c68', shadow: null });
  drawText(g, '& fret'.replace('&', '+'), 14, top + 73, { color: '#806c68', shadow: null });
}
const CARD_Y = 145;
const CARD_GO = 184;
/** Where each choice's name starts. */
const CARD_X = [30, 72, 114, 150, 192];
function drawCard(c: Card): void {
  const m = levelOf(settings.progress, c.level.id);
  g.fillStyle = '#181028';
  g.fillRect(0, 0, W, H);
  drawWorld(g, c.level.theme, H - WORLD_H, frame * 0.4, Math.max(0.35, doneOf(m)), frame);
  drawText(g, c.level.place, W / 2, 6, { ...gold, scale: 2, align: 'center' });
  drawText(g, c.level.teaches, W / 2, 25, { ...dim, align: 'center' });
  drawLesson(c.level.fresh.map(parsePitch), 37);
  box(16, CARD_Y - 10, W - 32, 65);
  // The way through, left to right: green is cleared.
  CHOICES.forEach((choice, i) => {
    const on = choice === c.choice;
    const [name] = STAGE_TEXT[choice];
    const x = CARD_X[i]!;
    const done = choice === 'boss' ? m.beaten.length === BOSSES : i < m.cleared;
    if (on) {
      g.fillStyle = '#f8d848';
      g.fillRect(x - 3, CARD_Y - 2, name.length * 6 + 5, 11);
    }
    drawText(g, name, x, CARD_Y, {
      color: on ? '#181028' : done ? '#90d860' : '#f8f0d8',
      shadow: null,
    });
    if (i < 3) drawText(g, '>', CARD_X[i + 1]! - 11, CARD_Y, { color: '#685c80', shadow: null });
  });
  const [, what, goal] = STAGE_TEXT[c.choice];
  drawText(g, what, W / 2, CARD_Y + 15, { ...dim, align: 'center' });
  drawText(g, goal, W / 2, CARD_Y + 25, { ...dim, align: 'center' });
  drawText(g, frame % 40 < 28 ? '▶ Go!' : '  Go!', W / 2, CARD_GO, { ...gold, align: 'center' });
  drawHero(g, `run${(frame >> 3) % 4}`, 20, H - WORLD_H + FLOOR);
  stars(m.beaten.length, 230, 205);
}
const LENGTHS: Record<number, string> = {
  1: 'Quarter notes',
  1.5: 'Dotted quarters',
  2: 'Half notes',
  3: 'Dotted halves',
  4: 'Whole notes',
};
const RESULT_Y = 197;
const RESULT_STEP = 10;
function drawResults(s: Results): void {
  s.frame++;
  const won = cleared(s);
  if (s.frame === 1 && won) {
    synth?.fx('clear');
    synth?.fx('ovation');
  }
  if (s.frame === 75 && s.fresh) synth?.fx('star');
  const { reader } = s;
  g.fillStyle = '#181028';
  g.fillRect(0, 0, W, H);
  // The colour floods back in, as far as you read.
  drawWorld(g, s.level.theme, 0, 60, Math.min(s.frame / 60, 1) * (s.percent / 100), frame);
  drawText(
    g,
    s.down
      ? 'Lights out'
      : s.boss !== null
        ? won
          ? 'He danced!'
          : 'Not dancing yet'
        : won
          ? 'Bravo!'
          : 'Nearly there',
    W / 2,
    6,
    {
      scale: 2,
      align: 'center',
      color: '#f8d848',
    },
  );
  drawText(g, `${Math.round(Math.min(s.frame / 60, 1) * s.percent)}%`, W / 2, 26, {
    scale: 4,
    align: 'center',
  });
  if (s.boss !== null)
    // A star for each of this section's bosses: a new one lands last.
    for (let i = 0; i < BOSSES; i++) {
      const on = i < s.stars && (!s.fresh || i < s.stars - 1 || s.frame > 74);
      drawText(g, '★', 100 + i * 20, 60, { scale: 3, color: on ? '#f8d848' : '#483c60' });
    }
  else
    drawText(
      g,
      won ? `${STAGE_TEXT[s.stage][0]} cleared!` : `${PASS[s.stage]}% clears it`,
      W / 2,
      64,
      { align: 'center', color: won ? '#90f070' : '#f8f0d8' },
    );
  const lean = Math.round(reader.lean * 1000);
  const time = reader.waits
    ? `Best streak ${reader.longest}`
    : Math.abs(lean) < 25
      ? 'Timing spot on'
      : `${Math.abs(lean)} ms ${lean < 0 ? 'early' : 'late'}`;
  drawText(g, s.record ? 'New best score!' : `Score ${reader.score}`, 6, 86, {});
  drawText(g, time, W - 6, 86, { align: 'right' });
  const held = reader.held();
  const checked = held.reduce((a, h) => a + h.of, 0);
  if (checked) {
    const right = held.reduce((a, h) => a + h.right, 0);
    drawText(g, `Held ${Math.round((100 * right) / checked)}%`, W / 2, 86, { align: 'center' });
  }
  // The length that went worst, if any did.
  const [worst] = held
    .filter((h) => h.right < h.of)
    .sort((a, b) => a.right / a.of - b.right / b.of || b.of - a.of);
  // Most holds failing, on a pickup that was never tested, may be the pickup.
  const doubt = settings.follows === null && worst && worst.right < worst.of / 2;
  const advice = doubt
    ? 'Held them all? Try the Holds test'
    : worst
      ? `${LENGTHS[worst.beats] ?? 'Long notes'}: held ${worst.right} of ${worst.of}`
      : '';
  if (s.boss === null) drawText(g, advice, W / 2, 75, { align: 'center', lower: true });
  g.fillStyle = '#181028';
  g.fillRect(0, WORLD_H, W, H - WORLD_H);
  const trouble = reader.trouble().slice(0, 3);
  if (trouble.length) {
    const said = new Map(
      reader.page.notes.flatMap((n) => n.pitches.map((p) => [p.midi, p] as const)),
    );
    drawLesson(
      trouble.map((t) => said.get(t.midi)!),
      WORLD_H + 3,
    );
  } else {
    drawText(g, 'Every note!', W / 2, 124, { ...gold, scale: 3, align: 'center' });
    drawText(g, advice || 'Nothing to fix here.', W / 2, 156, { ...plain, align: 'center' });
  }
  // The way through a section, and how far along it you are.
  const path = ['Slow', 'Walk', 'Run', 'Final boss'];
  const m = levelOf(settings.progress, s.level.id);
  const { stage } = stepAfter(s);
  const goal = stage ? STAGES.indexOf(stage) : 4;
  let px = 41;
  path.forEach((name, i) => {
    const color =
      i === goal
        ? '#f8d848'
        : i < m.cleared || (i === 3 && m.beaten.length)
          ? '#90d860'
          : '#685c80';
    drawText(g, name, px, 187, { color, shadow: null });
    px += name.length * 6 + 3;
    if (i < 3) drawText(g, '>', px, 187, { color: '#685c80', shadow: null });
    px += 9;
  });
  resultRows.forEach((r, i) => {
    const on = i === s.row;
    const y = RESULT_Y + Math.ceil(i / 2) * RESULT_STEP;
    if (i === 0) {
      g.fillStyle = on ? '#f8d848' : '#483c60';
      g.fillRect(20, y - 1, W - 40, 9);
      drawText(g, r.label(s), W / 2, y, {
        align: 'center',
        color: on ? '#181028' : '#f8f0d8',
        shadow: null,
      });
      return;
    }
    const x = i % 2 ? 44 : 154;
    if (on && frame % 40 < 28) drawText(g, '▶', x - 10, y, gold);
    drawText(g, r.label(s), x, y, on ? gold : plain);
  });
}
function drawNotebook(at: number): void {
  g.fillStyle = '#181028';
  g.fillRect(0, 0, W, H);
  drawText(g, 'Notebook', W / 2, 5, { ...gold, scale: 2, align: 'center' });
  for (const line of [0, 1]) {
    const top = 26 + line * 72;
    g.fillStyle = PAPER;
    g.fillRect(4, top, W - 8, 68);
    const base = top + (line ? 40 : 28);
    drawStaff(g, 8, base, W - 16);
    for (let i = 0; i < 9; i++) {
      const n = line * 9 + i;
      const p = NOTEBOOK[n]!;
      const x = 40 + i * 24;
      if (n === at) {
        g.fillStyle = '#f8c848';
        g.fillRect(x - 11, top, 23, 68);
        g.fillStyle = '#a08c80';
        for (let k = 0; k < 5; k++) g.fillRect(x - 11, base - k * 6, 23, 1);
      }
      const level = mastery(settings.progress, p.midi);
      drawNote(g, x, base, p, level ? INK : '#a89888');
      for (let k = 0; k < 4; k++) {
        g.fillStyle = k < level ? '#288848' : '#cdbf9f';
        g.fillRect(x - 8 + k * 4, top + 62, 3, 3);
      }
    }
  }
  const p = NOTEBOOK[at]!;
  const m = settings.progress.notes[p.midi];
  drawText(g, p.name, 24, 176, { ...gold, scale: 4 });
  drawText(g, placeText(p.midi), 60, 176, plain);
  drawText(
    g,
    m ? `Read ${m.seen} times. ${Math.round(m.sure * 100)}% sure` : 'Not read yet',
    60,
    188,
    plain,
  );
  drawText(g, 'Practice uses your weak notes more', 60, 200, dim);
  drawText(g, 'Esc to go back', W / 2, 213, { ...dim, align: 'center' });
}
function panel(title: string): void {
  drawWorld(g, LEVELS[settings.at]!.theme, 0, frame * 0.3, 1, frame);
  drawWorld(g, LEVELS[settings.at]!.theme, H - WORLD_H, frame * 0.3, 1, frame);
  box(12, 12, W - 24, H - 24);
  drawText(g, title, W / 2, 26, { scale: 2, align: 'center', color: '#f8d848', shadow: null });
}
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const written = (midi: number): Pitch =>
  parsePitch(NAMES[midi % 12]!.replace('♯', '#').replace('♭', 'b') + String(Math.floor(midi / 12)));
/** What a length is called, taking a beat to be a second. */
function lengthOf(secs: number): readonly [Mark['value'], dotted: boolean, name: string] {
  if (secs < 0.75) return ['e', false, 'Eighth note'];
  if (secs < 1.5) return ['q', false, 'Quarter note'];
  if (secs < 2.5) return ['h', false, 'Half note'];
  return secs < 3.5 ? ['h', true, 'Dotted half'] : ['w', false, 'Whole note'];
}
const COLUMN = 21;
const COLUMNS = 9;
function drawCheck(s: Check): void {
  panel('');
  drawText(g, 'Check', 20, 17, gold);
  drawText(g, s.seen || guitarLine(), W - 20, 17, { ...dim, align: 'right' });
  const now = performance.now();
  const secs = (n: Written) => Math.max(0, ((n.ended ?? now) - n.began) / 1000);

  // The sheet, tall enough for the whole neck.
  const base = 90;
  g.fillStyle = PAPER;
  g.fillRect(16, 27, W - 32, 87);
  drawStaff(g, 18, base, W - 36);
  const last = s.notes.at(-1);
  const goal = Math.max(0, (last?.column ?? 0) - COLUMNS + 1);
  s.scroll += (goal - s.scroll) * 0.25;
  g.save();
  g.beginPath();
  g.rect(36, 27, W - 52, 87);
  g.clip();
  const columns = new Map<number, Written[]>();
  for (const n of s.notes) columns.set(n.column, [...(columns.get(n.column) ?? []), n]);
  for (const [column, notes] of columns) {
    const x = Math.round(52 + (column - s.scroll) * COLUMN);
    if (x < 24) continue;
    const [value, dotted] = lengthOf(Math.max(...notes.map(secs)));
    const color = notes.some((n) => n.ended === null) ? '#288848' : INK;
    drawChord(
      g,
      x,
      base,
      notes.map((n) => written(n.midi)),
      value,
      dotted,
      color,
    );
  }
  g.restore();

  // How long the last note has rung, against four seconds.
  const rings = last?.ended === null;
  const held = last ? secs(last) : 0;
  drawText(
    g,
    last ? `${lengthOf(held)[2]}: ${held.toFixed(1)} s` : 'Play! One second is one beat',
    W / 2,
    117,
    { align: 'center', shadow: null, color: rings ? '#90f070' : '#c8c0d8' },
  );
  g.fillStyle = '#382c54';
  g.fillRect(36, 126, 184, 3);
  g.fillStyle = rings ? '#90f070' : '#58a058';
  g.fillRect(36, 126, Math.round(Math.min(4, held) * 46), 3);
  g.fillStyle = '#181028';
  for (let k = 1; k < 4; k++) g.fillRect(36 + k * 46, 126, 1, 3);

  // The neck, string 1 on top as in tab, with what's sounding named where it's played.
  const nut = 35;
  const top = 135;
  const down = notesDown(s);
  for (let i = 0; i < 6; i++) {
    g.fillStyle = down.some((n) => n.ended === null && n.string === i + 1) ? '#90f070' : '#685878';
    g.fillRect(nut, top + i * 9, 198, 1);
  }
  for (let f = 0; f <= 22; f++) {
    g.fillStyle = f === 0 ? '#f8f8f0' : '#483c58';
    g.fillRect(nut + f * 9, top, 1, 46);
    if ([3, 5, 7, 9, 12, 15, 17, 19, 21].includes(f))
      drawText(g, String(f), nut + f * 9 - 4, top + 48, { ...dim, align: 'center' });
  }
  for (const n of down) {
    const { string, fret } = n.string === null || n.fret === null ? homeOf(n.midi) : n;
    if (string === null || fret === null || fret < 0 || fret > 22) continue;
    const name = NAMES[n.midi % 12]!;
    const x = fret ? nut + fret * 9 - 4 : nut - 8;
    const y = top + (string - 1) * 9;
    const w = [...name].length * 6 + 3;
    g.fillStyle = n.ended === null ? '#90f070' : '#f08050';
    g.fillRect(x - (w >> 1), y - 5, w, 10);
    drawText(g, name, x + 0.5, y - 4, { align: 'center', color: '#181028', shadow: null });
  }
  // One that didn't count, in grey, for a moment.
  const { ghost } = s;
  if (ghost && now - ghost.time < 1500 && ghost.string !== null && ghost.fret! <= 22) {
    const x = ghost.fret ? nut + ghost.fret * 9 - 4 : nut - 8;
    const y = top + (ghost.string - 1) * 9;
    const name = NAMES[ghost.midi % 12]!;
    const w = [...name].length * 6 + 3;
    g.fillStyle = '#483c60';
    g.fillRect(x - (w >> 1), y - 5, w, 10);
    drawText(g, name, x + 0.5, y - 4, { align: 'center', color: '#a8a0c8', shadow: null });
  }
  // How soft a note may be, beside how hard the last was struck.
  drawText(g, `< Ignore under ${settings.softest} >`, 20, 192, plain);
  const struck = ghost ?? s.pick;
  if (struck)
    drawText(g, `Last ${struck.velocity}`, W - 20, 192, {
      align: 'right',
      shadow: null,
      color: ghost ? '#f08050' : '#90f070',
    });
  drawText(g, 'R: clear   Enter: back', W / 2, 201, { ...dim, align: 'center' });
}
/** What to show on the neck: every note ringing, or the last struck. */
function notesDown(s: Check): readonly Written[] {
  const ringing = s.notes.filter((n) => n.ended === null);
  const last = s.notes.at(-1)?.column;
  return ringing.length ? ringing : s.notes.filter((n) => n.column === last);
}
const median = (list: readonly number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!;
const waveform = new Float32Array(1024);
function drawSynth(row: number): void {
  panel('');
  drawText(g, 'Guitar', 24, 18, { color: '#f8d848', shadow: null });
  drawText(g, 'synth', 24, 29, { color: '#f08050', shadow: null });
  // The sound wave, held still by starting each time it rises through zero.
  g.fillStyle = '#0c0818';
  g.fillRect(BAR_X - 42, 17, 156, 23);
  synth?.wave(waveform);
  let from = 0;
  while (from < 500 && !(waveform[from]! <= 0 && waveform[from + 1]! > 0)) from++;
  g.fillStyle = '#90d860';
  let last = 0;
  for (let i = 0; i < 154; i++) {
    const v = Math.round(clamp(waveform[(from + i * 3) % 1024]! * 45, -10, 10));
    const top = i ? Math.min(v, last) : v;
    g.fillRect(BAR_X - 41 + i, 28 + top, 1, Math.abs(v - last) + 1);
    last = v;
  }
  drawControls('synth', row);
  drawText(g, 'Play! Arrows: change  R: random', W / 2, 192, { align: 'center', shadow: null });
  drawText(g, 'Enter to go back', W / 2, 202, { ...dim, align: 'center' });
}
function drawSounds(row: number): void {
  panel('Sounds');
  drawControls('sounds', row);
  drawText(g, 'Arrows: change  R: even mix', W / 2, 183, { align: 'center', shadow: null });
  drawText(g, 'Enter to go back', W / 2, 197, { ...dim, align: 'center' });
}
function drawControls(which: keyof typeof PANELS, row: number): void {
  const { list, top, step } = PANELS[which];
  list.forEach((c, i) => {
    const y = top + i * step;
    const on = i === row;
    if (on) {
      g.fillStyle = '#382c54';
      g.fillRect(20, y - 1, W - 40, 9);
    }
    drawText(g, c.label, 26, y, { color: on ? '#f8d848' : '#c8c0d8', shadow: null });
    if (c.level) {
      const level = c.level();
      for (let k = 0; k < 10; k++) {
        g.fillStyle = k < level ? (on ? '#f8d848' : '#e8b030') : '#403858';
        g.fillRect(BAR_X + k * BAR_STEP, y, BAR_STEP - 1, 7);
      }
      drawText(g, c.text(), 230, y, { align: 'right', shadow: null });
    } else drawText(g, `< ${c.text()} >`, BAR_X, y, { color: '#f8f8f0', shadow: null });
  });
}
function drawTiming(s: Extract<Screen, { name: 'timing' }>): void {
  panel('Timing');
  const lines = ['Play one note on every click.', 'The first four are just to listen.'];
  lines.forEach((l, i) => drawText(g, l, W / 2, 56 + i * 12, { align: 'center', shadow: null }));
  const t = synth ? synth.ctx.currentTime - synth.latency - s.zero : 0;
  const n = Math.floor(t / GRID);
  for (let i = 0; i < TAPS; i++) {
    g.fillStyle = i === n ? '#f8f8f0' : i < n ? '#e8b030' : i < 4 ? '#383050' : '#584c70';
    g.fillRect(44 + i * 14, 96, 10, 10);
  }
  if (s.result === null && t > TAPS * GRID + 0.2) {
    if (s.offs.length >= 5) {
      s.result = median(s.offs);
      settings.delay = Math.max(-0.05, Math.min(0.2, s.result));
      save();
    } else s.result = NaN;
  }
  if (s.result !== null) {
    const ms = Math.round(s.result * 1000);
    drawText(
      g,
      Number.isNaN(s.result)
        ? 'Not enough notes'
        : `${Math.abs(ms)} ms ${ms < 0 ? 'early' : 'late'}`,
      W / 2,
      124,
      { scale: Number.isNaN(s.result) ? 1 : 2, align: 'center', color: '#f08050', shadow: null },
    );
    drawText(g, Number.isNaN(s.result) ? 'Go back and try again.' : 'Saved.', W / 2, 150, {
      align: 'center',
      shadow: null,
    });
  }
  drawText(g, 'Enter to go back', W / 2, 192, {
    ...dim,
    align: 'center',
  });
}
/** Finds how long the pickup can follow a note that you know was held. */
function drawHolding(s: Holding): void {
  panel('Holds');
  const lines = [
    'Listen to four clicks.',
    'Then play a note on every 1,',
    'and let it ring until the next 1.',
  ];
  lines.forEach((l, i) => drawText(g, l, W / 2, 48 + i * 11, { ...dim, align: 'center' }));
  const t = synth ? synth.ctx.currentTime - synth.latency - s.zero : 0;
  const n = Math.floor(t / GRID);
  if (n >= 0 && n < HOLD_TAPS)
    drawText(g, String((n % HOLD_BAR) + 1), W / 2, 86, { ...gold, align: 'center', scale: 3 });
  const whole = HOLD_BAR * GRID;
  const now = performance.now() / 1000;
  s.notes.slice(0, 4).forEach((x, i) => {
    const length = Math.min(whole, x.length ?? now - x.at);
    g.fillStyle = '#483c60';
    g.fillRect(58, 114 + i * 9, 140, 6);
    g.fillStyle = '#90d860';
    g.fillRect(58, 114 + i * 9, Math.round((140 * length) / whole), 6);
  });
  if (s.result === null && t > HOLD_TAPS * GRID + 0.2) {
    const lengths = s.notes.map((x) => Math.min(whole, x.length ?? whole));
    if (lengths.length >= 3) {
      s.result = median(lengths);
      // Followed almost to the end: trust it for any length. Lost at once: don't check at all.
      settings.follows = s.result >= whole * 0.8 ? 60 : s.result < 0.5 ? 0 : s.result;
      save();
    } else s.result = NaN;
  }
  if (s.result !== null) {
    const [head, more] = Number.isNaN(s.result)
      ? ['Not enough notes', 'Go back and try again.']
      : settings.follows === 60
        ? ['Holds: on', 'Your guitar reports them well.']
        : settings.follows
          ? [`Holds: up to ${s.result.toFixed(1)} s`, 'Longer notes only need that much.']
          : ['Holds: off', `It loses notes after ${s.result.toFixed(1)} s.`];
    drawText(g, head, W / 2, 158, { align: 'center', color: '#f08050', shadow: null });
    drawText(g, more, W / 2, 171, { ...dim, align: 'center' });
  }
  drawText(g, 'Enter to go back', W / 2, 192, { ...dim, align: 'center' });
}

/** Plays the page itself, to follow along with. */
function perform(s: Play, beat: number): void {
  for (; s.heard < s.score.notes.length; s.heard++) {
    const n = s.score.notes[s.heard]!;
    if (n.beat > beat) return;
    for (const p of n.pitches)
      synth!.lead(synth!.ctx.currentTime, p.midi, 80).release(n.beats * s.spb * 0.9, 0.08);
    for (const p of n.pitches) s.reader.play(p.midi, n.beat);
    s.reader.release(n.index, n.beat + n.beats * 0.9);
    s.stage.hit(n, false, 1);
  }
}
function drawPlay(s: Play): void {
  const { ctx } = synth!;
  const now = ctx.currentTime;
  const text: { -readonly [K in keyof StageText]: StageText[K] } = {};
  if (s.line) text.line = s.line;
  let over = false;
  if (!s.started) {
    s.pos = -1;
    const flip = frame % 560;
    text.shout = s.boss === null ? 'Look it over' : `${BOSS_LIST[s.boss]!.name}!`;
    if (s.boss !== null && flip < 160) text.line ??= `Song: ${s.level.songs[s.boss]!.name}`;
    text.line ??=
      flip >= 400
        ? 'Left / Right: band volume'
        : flip >= 320
          ? 'Up / Down: see the rest'
          : 'Then play the first note';
  } else if (s.downAt !== null) {
    text.shout = 'Lights out!';
    over = now - s.downAt > 2.2;
  } else if (s.band) {
    s.pos = (now - synth!.latency - s.band.zero) / s.band.spb;
    if (s.choice === 'listen') perform(s, s.pos);
    else settle(s);
    for (const n of s.reader.advance(s.pos)) {
      s.stage.miss(n);
      for (const p of n.pitches) remember(settings.progress, p.midi, false);
    }
    for (const { note, hold } of s.reader.holds(s.pos)) s.stage.held(hold, note.beats);
    if (s.reader.down) {
      s.downAt = now;
      s.band.stop();
      synth!.fx('out');
    }
    if (s.pos < 0) {
      const { pulse } = s.score.meter;
      const left = Math.ceil(-s.pos / pulse);
      if (left <= s.band.countIn / pulse) text.shout = String(s.band.countIn / pulse - left + 1);
    }
    over = s.pos > s.score.beats + 1.5;
  } else {
    settle(s);
    const target = s.score.notes[s.reader.cursor]?.beat ?? s.score.beats;
    const gone = (now - s.last) / s.spb;
    s.pos = Math.min(target, s.pos + gone * Math.max(1.5, (target - s.pos) * 2.5));
    if (!s.line && now - s.since > 7) help(s);
    over = s.pos >= s.score.beats && now - s.since > 1.2;
  }
  s.last = now;
  if (s.paused)
    Object.assign(text, { shout: 'Paused', line: `Enter: go on   < Band ${settings.band} >` });
  else if (s.pos >= s.score.beats)
    text.shout = s.boss !== null && s.reader.percent < PASS.boss ? 'He walks off' : 'Bravo!';
  if (s.choice === 'listen') text.line ??= 'Listening: follow the page';
  s.stage.draw(g, s.pos, text);
  if (!over) return;
  if (s.choice === 'listen') return back();
  const { reader, level, boss, choice: stage } = s;
  const { percent, score, down } = reader;
  const before = levelOf(settings.progress, level.id).beaten.length;
  const record = finish(settings.progress, level.id, { percent, score, stage, down, boss });
  save();
  const stars = levelOf(settings.progress, level.id).beaten.length;
  screen = {
    name: 'results',
    level,
    stage,
    boss,
    reader,
    percent,
    down,
    stars,
    fresh: stars > before,
    record,
    row: 0,
    frame: 0,
  };
}

let stillShown = false;
function draw(): void {
  // Paused: leave the last picture up, with nothing moving.
  const still = screen.name === 'play' && screen.paused && synth?.ctx.state === 'suspended';
  if (still && stillShown) return void requestAnimationFrame(draw);
  stillShown = still;
  frame++;
  g.clearRect(0, 0, W, H);
  switch (screen.name) {
    case 'map':
      drawMap(screen.row);
      break;
    case 'card':
      drawCard(screen);
      break;
    case 'notebook':
      drawNotebook(screen.at);
      break;
    case 'check':
      drawCheck(screen);
      break;
    case 'sounds':
      drawSounds(screen.row);
      break;
    case 'synth':
      drawSynth(screen.row);
      break;
    case 'timing':
      drawTiming(screen);
      break;
    case 'holding':
      drawHolding(screen);
      break;
    case 'results':
      drawResults(screen);
      break;
    case 'play':
      drawPlay(screen);
  }
  requestAnimationFrame(draw);
}
// The guitar may already be allowed: then it's ready before the first key press.
void navigator.permissions
  ?.query({ name: 'midi' as PermissionName })
  .then((p) => (p.state === 'granted' ? guitar.connect() : undefined))
  .catch(() => undefined);
draw();
