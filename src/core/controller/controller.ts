/**
 * The controller (design Section 5.4, D-1): it turns parts into drills, and
 * drills into spans. It reads time only from `clock` and randomness only from
 * `rng`, so tests are exact.
 *
 * Every change goes through one door (Section 6, D-9): a waiting drill, which
 * becomes the current drill at the next boundary. Anything already sent is
 * corrected by cancel, then send again.
 */
import {
  EventBus,
  type ControllerEvent,
  type DrillView,
  type SpanType,
  type Time,
} from '../events';
import {
  deal,
  inPool,
  isRange,
  restsIn,
  validateLesson,
  type BandGap,
  type Deck,
  type Drill,
  type HarmonyWhat,
  type Lesson,
  type LessonId,
  type Meter,
  type PartPath,
  type Pool,
  type Rng,
  type Swing,
} from '../model';
import type { CurriculumPlugIn, Instrument, PartDefinition } from '../plugin';
import { CORE_PARTS } from './parts';
import { writable, type Readable } from './store';
import { impliedKey, viewOf } from './view';

export interface Clock {
  now(): Time;
}

export type Transport = 'ready' | 'running' | 'paused' | 'time up';
export type TransportAction = 'start' | 'pause' | 'reset' | 'deal';
export type MusicalTime = 'always' | 'synced' | 'off';

export interface PracticeSettings {
  /** seconds; null = no limit (counting up) */
  readonly drillLength: number | null;
  /** for drills with chords: a number of passes through the progression instead (Q-33) */
  readonly choruses: number | null;
  readonly whenTimeUp: 'deal' | 'stop';
  readonly musicalTime: MusicalTime;
  /** bars of click before bar 1 when you press Start, or Reset while playing; 0 = none */
  readonly countIn: number;
  /** count in again before each new drill while the music plays */
  readonly countInBetween: boolean;
}

export interface PartState {
  readonly label: string;
  /** the pool drills are dealt from: yours if you changed it, else the lesson's */
  readonly pool: Pool;
  readonly lessonPool: Pool;
  readonly custom: boolean;
  readonly pinned: boolean;
  readonly value: unknown;
  /** true when the harmony fixes this part's value (the key of a mode) */
  readonly implied: boolean;
  describe(value: unknown): string;
  /** every option the pool can be widened to */
  readonly options: readonly unknown[];
  readonly range: { readonly min: number; readonly max: number; readonly step?: number } | null;
}

export interface Waiting {
  readonly drill: Drill;
  readonly view: DrillView;
  readonly source: 'timer' | 'hand';
}

export interface ControllerState {
  readonly curricula: readonly {
    readonly id: string;
    readonly title: string;
    readonly lessons: readonly Lesson[];
  }[];
  readonly lesson: Lesson;
  readonly parts: Readonly<Record<string, PartState>>;
  readonly practice: PracticeSettings;
  readonly transport: Transport;
  readonly drill: Drill;
  readonly view: DrillView;
  readonly waiting: Waiting | null;
  /** time left on the drill timer, or time played when there's no limit */
  readonly timer: {
    readonly length: number | null;
    readonly elapsed: number;
    readonly runningSince: Time | null;
  };
  readonly session: { readonly drillsDone: number };
  /** where you are in the lesson; `complete` once its last drill has ended */
  readonly progress: {
    readonly step: number;
    readonly steps: number | null;
    readonly complete: boolean;
  };
  readonly musicRunning: boolean;
  /** why the last input was refused, if it was */
  readonly notice: string | null;
}

export interface SavedController {
  readonly lesson: LessonId;
  readonly parts: Readonly<
    Record<string, { readonly pool?: Pool; readonly pinned: boolean; readonly value: unknown }>
  >;
  readonly practice: PracticeSettings;
}

export interface ControllerOptions {
  readonly clock: Clock;
  readonly rng: Rng;
  readonly curricula: readonly CurriculumPlugIn[];
  readonly instruments?: readonly Instrument[];
  readonly saved?: SavedController;
  /** seconds ahead that events are sent (FR-16) */
  readonly lookahead?: number;
  /** seconds before time is up that up next is dealt (FR-14) */
  readonly upNextLead?: number;
  readonly latency?: () => number;
  readonly onError?: (error: unknown, event: ControllerEvent) => void;
}

export interface Controller {
  // Inputs: three verbs that work on any part
  set(path: PartPath, value: unknown): void;
  pin(path: PartPath, pinned: boolean): void;
  pool(path: PartPath, pool: Pool | null): void;
  // and the practice settings
  lesson(id: LessonId): void;
  practice(settings: Partial<PracticeSettings>): void;
  transport(action: TransportAction): void;
  // Outputs: the mirror of the inputs
  readonly state: Readable<ControllerState>;
  readonly events: EventBus;
  /** what it saves (Section 7.3) */
  saved(): SavedController;
  tick(): void;
  dispose(): void;
}

const poolOptions = (pool: Pool): readonly unknown[] => (isRange(pool.options) ? [] : pool.options);

export const DEFAULT_PRACTICE: PracticeSettings = {
  choruses: null,
  drillLength: 120,
  whenTimeUp: 'deal',
  musicalTime: 'synced',
  countIn: 0,
  countInBetween: true,
};

interface Music {
  /** the next beat to send */
  at: Time;
  /** 0-based beat within the bar */
  beat: number;
  /** 1-based bar within the drill */
  bar: number;
  /** the bar the last pause happened in, to restart from (Q-55) */
  barStartedAt: Time;
  /** 0-based beat within the progression, and where the current bar started in it */
  progBeat: number;
  barProgBeat: number;
  /** 1-based pass through the progression */
  pass: number;
  /** true until its first bar is sent: a drill starting there has had its count-in */
  fresh: boolean;
  /**
   * true when the sounding chord hasn't been sent: its change came on a late
   * beat, or the music started partway through it. It is sent on the next beat.
   */
  chordOwed: boolean;
}

interface PendingDrill {
  drill: Drill;
  view: DrillView;
  decks: Map<string, Deck | undefined>;
  source: 'timer' | 'hand';
  /** the earliest time it may start */
  notBefore: Time;
  /** false for a change to the current drill, which isn't a new step in the lesson */
  counts: boolean;
}

const EPSILON = 1e-9;

export function createController(options: ControllerOptions): Controller {
  const { clock, rng } = options;
  const lookahead = options.lookahead ?? 0.1;
  const upNextLead = options.upNextLead ?? 10;
  const instruments = options.instruments ?? [];
  const definitions: readonly PartDefinition[] = [
    ...CORE_PARTS,
    ...instruments.flatMap((i) => i.parts),
  ];
  const byPath = new Map(definitions.map((d) => [d.path, d]));
  const known = new Set(byPath.keys());

  const lessons = new Map<LessonId, Lesson>();
  for (const curriculum of options.curricula) {
    for (const lesson of curriculum.lessons) {
      validateLesson(lesson, known);
      lessons.set(lesson.id, lesson);
    }
  }
  if (lessons.size === 0) throw new Error('The controller needs at least one lesson');

  const events = new EventBus({
    now: () => clock.now(),
    latency: options.latency,
    onError: options.onError,
  });

  // --- State: owned here and nowhere else ---------------------------------
  let lesson: Lesson = lessons.get(options.saved?.lesson ?? '') ?? lessons.values().next().value!;
  const userPools = new Map<string, Pool>();
  const pins = new Map<string, boolean>();
  let decks = new Map<string, Deck | undefined>();
  let practice: PracticeSettings = { ...DEFAULT_PRACTICE, ...options.saved?.practice };
  let transport: Transport = 'ready';
  let drill: Drill;
  let view: DrillView;
  let pending: PendingDrill | null = null;
  let timer = { length: practice.drillLength, elapsed: 0, runningSince: null as Time | null };
  let drillsDone = 0;
  let sessionStarted = false;
  let music: Music | null = null;
  let musicEverStarted = false;
  let notice: string | null = null;
  // Where you are in a lesson that has a length, and when its last drill ends.
  let step = 1;
  let restartLesson = false;
  let complete = false;
  let finishAt: Time | null = null;

  // --- Pools and dealing --------------------------------------------------

  const formatPool = (path: string, format: number): Pool | undefined =>
    lesson.formats[format]?.pools[path as PartPath];

  function lessonPool(path: string, format: number): Pool {
    return formatPool(path, format) ?? byPath.get(path as PartPath)!.defaultPool;
  }

  function effectivePool(path: string, format: number): Pool {
    const mine = userPools.get(path);
    if (mine && (isRange(mine.options) || mine.options.length > 0)) return mine;
    return lessonPool(path, format);
  }

  function pickFormat(previous: Drill | null): number {
    const n = lesson.formats.length;
    if (n <= 1) return 0;
    let index = Math.floor(rng() * n) % n;
    if (previous && previous.lesson === lesson.id && index === previous.format)
      index = (index + 1) % n;
    return index;
  }

  function dealDrill(previous: Drill | null, fixed: Record<string, unknown> = {}): PendingDrill {
    const format = pickFormat(previous);
    const values: Record<string, unknown> = {};
    const nextDecks = new Map(decks);
    for (const def of definitions) {
      const path = def.path;
      if (path in fixed) {
        values[path] = fixed[path];
        continue;
      }
      if (path === 'harmony.key') {
        const implied = impliedKey(values['harmony.what'] as HarmonyWhat | undefined);
        if (implied !== undefined) {
          values[path] = implied;
          continue;
        }
      }
      const result = deal(
        {
          pool: effectivePool(path, format),
          pinned: pins.get(path) ?? false,
          value: previous?.values[path],
        },
        decks.get(path),
        rng,
      );
      values[path] = result.value;
      nextDecks.set(path, result.deck);
    }
    const next: Drill = { lesson: lesson.id, format, values };
    return {
      drill: next,
      view: viewOf(next, definitions),
      decks: nextDecks,
      source: 'hand',
      notBefore: -Infinity,
      counts: true,
    };
  }

  // --- Outputs ------------------------------------------------------------

  const state = writable<ControllerState>(snapshot());

  function snapshot(): ControllerState {
    const parts: Record<string, PartState> = {};
    for (const def of definitions) {
      const format = drill?.format ?? 0;
      parts[def.path] = {
        label: def.label,
        pool: effectivePool(def.path, format),
        lessonPool: lessonPool(def.path, format),
        custom: userPools.has(def.path),
        pinned: pins.get(def.path) ?? false,
        value: drill?.values[def.path],
        implied:
          def.path === 'harmony.key' &&
          impliedKey(drill?.values['harmony.what'] as HarmonyWhat) !== undefined,
        describe: (v) => def.describe(v),
        options: [
          ...new Map(
            [...(def.options ?? []), ...poolOptions(lessonPool(def.path, format))].map((o) => [
              JSON.stringify(o),
              o,
            ]),
          ).values(),
        ],
        range: def.range ?? null,
      };
    }
    return {
      curricula: options.curricula.map((c) => ({ id: c.id, title: c.title, lessons: c.lessons })),
      lesson,
      parts,
      practice,
      transport,
      drill,
      view,
      waiting: pending
        ? { drill: pending.drill, view: pending.view, source: pending.source }
        : null,
      timer: { ...timer },
      session: { drillsDone },
      progress: { step, steps: lesson.drills ?? null, complete },
      musicRunning: music !== null,
      notice,
    };
  }

  const changed = (): void => state.set(snapshot());

  function publish(event: ControllerEvent): void {
    events.publish(event);
  }

  /** Sends the current drill. Its duration is the time left; displays count down only while it's running. */
  function sendDrill(at: Time, running = transport === 'running'): void {
    const left = timer.length === null ? null : Math.max(0, timer.length - timer.elapsed);
    publish({
      type: 'drill',
      at,
      duration: left,
      data: {
        drill,
        view,
        number: drillsDone + 1,
        step,
        steps: lesson.drills ?? null,
        running,
        elapsed: timer.elapsed,
      },
    });
  }

  function cancel(at: Time, types: readonly SpanType[] | 'all'): void {
    publish({ type: 'cancel', at, types });
  }

  // --- The one door: a waiting drill and a boundary -------------------------

  function wait(next: PendingDrill, at: Time): void {
    if (pending) cancel(at, ['next']);
    pending = next;
    publish({ type: 'next', at, duration: null, data: { drill: next.drill, view: next.view } });
    if (!music && next.notBefore <= at) startPending(at);
  }

  /**
   * Makes the waiting drill current from `at`. With `shownFrom` (the start of a
   * count-in between drills), displays get it then, its timer held until `at`.
   */
  function startPending(at: Time, shownFrom?: Time): void {
    if (!pending) return;
    drill = pending.drill;
    view = pending.view;
    decks = pending.decks;
    const counts = pending.counts;
    pending = null;
    if (sessionStarted) drillsDone += 1;
    if (restartLesson) {
      step = 1;
      restartLesson = false;
    } else if (counts && sessionStarted) step += 1;
    finishAt = null;
    timer = {
      length: lengthOf(),
      elapsed: 0,
      runningSince: transport === 'running' ? at : null,
    };
    if (transport === 'time up') transport = 'ready';
    if (music) {
      music.bar = 1;
      music.progBeat = 0;
      music.barProgBeat = 0;
      music.pass = 1;
    }
    pausedBar = 1;
    pausedProgBeat = 0;
    if (shownFrom !== undefined && shownFrom < at) sendDrill(shownFrom, false);
    sendDrill(at);
  }

  /** Where a new drill may start, when musical time is running (FR-13, Q-56). */
  /** Chords sound only when the backing plays them. */
  const progression = () => view.chords;
  const progressionBeats = () => progression().reduce((sum, c) => sum + c.beats, 0);

  /** The timer waits for the end of the progression; changes by hand don't (FR-13, Q-56). */
  function canStartAtBar(at: Time): boolean {
    if (!pending || at + EPSILON < pending.notBefore) return false;
    if (pending.source === 'timer' && music && progression().length > 0 && music.progBeat !== 0)
      return false;
    return true;
  }

  // --- Musical time -------------------------------------------------------

  const tempo = (): number => drill.values['rhythm.tempo'] as number;
  const meterOf = (): Meter => drill.values['rhythm.meter'] as Meter;
  const beatLength = (): number => 60 / tempo();

  function shouldMusicRun(): boolean {
    if (practice.musicalTime === 'off') return false;
    if (practice.musicalTime === 'synced') return transport === 'running';
    return musicEverStarted;
  }

  function startMusic(at: Time, bar = 1, progBeat = 0): void {
    const beats = progressionBeats();
    const p = beats ? progBeat % beats : 0;
    music = {
      at,
      beat: 0,
      bar,
      barStartedAt: at,
      progBeat: p,
      barProgBeat: p,
      pass: 1,
      fresh: true,
      chordOwed: true,
    };
    musicEverStarted = true;
  }

  /** Sends the count-in's beats from `at`, at the drill's tempo and meter; returns when bar 1 starts. */
  function countIn(at: Time, d: Drill): Time {
    const bars = practice.countIn;
    if (!bars) return at;
    const m = d.values['rhythm.meter'] as Meter;
    const length = 60 / (d.values['rhythm.tempo'] as number);
    for (let i = 0; i < bars * m.beats; i++) {
      publish({
        type: 'count',
        at: at + i * length,
        duration: length,
        data: {
          beat: (i % m.beats) + 1,
          bar: Math.floor(i / m.beats) + 1,
          bars,
          downbeat: i % m.beats === 0,
        },
      });
    }
    return at + bars * m.beats * length;
  }

  function stopMusic(at: Time): void {
    if (!music) return;
    music = null;
    cancel(at, 'all');
  }

  function scheduleMusic(now: Time, horizon: Time): void {
    while (music && music.at <= horizon) {
      const at = music.at;
      const late = at < now - EPSILON;
      if (music.beat === 0) {
        // The lesson ends at a bar, after a whole pass through the progression.
        if (
          finishAt !== null &&
          at + EPSILON >= finishAt &&
          (progression().length === 0 || music.progBeat === 0)
        ) {
          finishLesson(at);
          return;
        }
        if (canStartAtBar(at)) {
          // Between two drills, the band stops and the click counts in the next one.
          if (practice.countIn > 0 && practice.countInBetween && !music.fresh && !late) {
            const begin = countIn(at, pending!.drill);
            startPending(begin, at);
            music.at = begin;
            music.fresh = true;
            continue;
          }
          startPending(at);
        }
        music.fresh = false;
        music.barStartedAt = at;
        music.barProgBeat = music.progBeat;
        const m = meterOf();
        if (!late) {
          publish({
            type: 'bar',
            at,
            duration: m.beats * beatLength(),
            data: {
              number: music.bar,
              meter: m,
              tempo: tempo(),
              swing: drill.values['rhythm.swing'] as Swing,
              genre: String(drill.values['rhythm.genre'] ?? 'none'),
              resting: restsIn(drill.values['rhythm.gap'] as BandGap | undefined, music.bar),
            },
          });
        }
      }
      const m = meterOf();
      const chords = progression();
      if (chords.length && late) {
        // A chord change on a beat we're too late for is sent on the next beat.
        let start = 0;
        for (const c of chords) {
          if (start === music.progBeat) music.chordOwed = true;
          start += c.beats;
        }
      }
      if (chords.length && !late) {
        if (music.progBeat === 0) {
          publish({
            type: 'pass',
            at,
            duration: progressionBeats() * beatLength(),
            data: { number: music.pass },
          });
        }
        let start = 0;
        chords.forEach((c, index) => {
          const end = start + c.beats;
          const changes = start === music!.progBeat;
          const owed = music!.chordOwed && music!.progBeat > start && music!.progBeat < end;
          if (changes || owed) {
            publish({
              type: 'chord',
              at,
              duration: (end - music!.progBeat) * beatLength(),
              data: { chord: c.chord, index, of: chords.length },
            });
          }
          start = end;
        });
        music.chordOwed = false;
      }
      if (!late) {
        let groupStart = false;
        let sum = 0;
        for (const g of m.groups) {
          if (sum === music.beat) groupStart = true;
          sum += g;
        }
        publish({
          type: 'beat',
          at,
          duration: beatLength(),
          data: { number: music.beat + 1, bar: music.bar, groupStart, downbeat: music.beat === 0 },
        });
      }
      music.at = at + beatLength();
      music.beat += 1;
      if (chords.length) {
        music.progBeat += 1;
        if (music.progBeat >= progressionBeats()) {
          music.progBeat = 0;
          music.pass += 1;
        }
      }
      if (music.beat >= m.beats) {
        music.beat = 0;
        music.bar += 1;
      }
    }
  }

  // --- The drill timer ----------------------------------------------------

  const timeUpAt = (): Time | null =>
    transport === 'running' && timer.length !== null && timer.runningSince !== null
      ? timer.runningSince + timer.length - timer.elapsed
      : null;

  function runTimer(now: Time, horizon: Time): void {
    const end = timeUpAt();
    if (end === null) return;
    if (lesson.drills !== undefined && step >= lesson.drills) {
      if (horizon >= end && finishAt === null) finishAt = end;
      if (finishAt !== null && !music) finishLesson(finishAt);
      return;
    }
    if (practice.whenTimeUp === 'deal' && !pending && now >= end - upNextLead - EPSILON) {
      const next = dealDrill(drill);
      wait({ ...next, source: 'timer', notBefore: end }, now);
      return;
    }
    if (practice.whenTimeUp === 'stop' && horizon >= end) {
      timer = { ...timer, elapsed: timer.length ?? 0, runningSince: null };
      transport = 'time up';
      if (practice.musicalTime === 'synced') stopMusic(end);
      else cancel(end, ['drill']);
      changed();
    }
  }

  /** The last drill has ended: stop, and deal the lesson's first drill again. */
  function finishLesson(at: Time): void {
    finishAt = null;
    transport = 'ready';
    timer = { ...timer, elapsed: timer.length ?? timer.elapsed, runningSince: null };
    if (practice.musicalTime === 'synced' && music) stopMusic(at);
    else cancel(at, ['drill', 'next']);
    pausedBar = 1;
    pausedProgBeat = 0;
    pending = null;
    decks = new Map();
    restartLesson = true;
    complete = true;
    wait(dealDrill(null), at);
    changed();
  }

  // --- Inputs -------------------------------------------------------------

  function refuse(reason: string): void {
    notice = reason;
    changed();
  }

  function redealPending(now: Time): void {
    if (!pending) return;
    const { source, notBefore, counts } = pending;
    const next = dealDrill(drill);
    wait({ ...next, source, notBefore, counts }, now);
  }

  const controller: Controller = {
    state,
    events,

    set(path, value) {
      const def = byPath.get(path);
      if (!def) return refuse(`Unknown part: ${path}`);
      const base = pending?.drill ?? drill;
      if (!inPool(effectivePool(path, base.format), value) && !def.accepts?.(value))
        return refuse(`${def.label}: ${def.describe(value)} isn't in its pool`);
      notice = null;
      pins.set(path, true);
      const values = { ...base.values, [path]: value };
      if (path === 'harmony.what') {
        const implied = impliedKey(value as HarmonyWhat);
        if (implied !== undefined) values['harmony.key'] = implied;
      }
      const next: Drill = { ...base, values };
      wait(
        {
          drill: next,
          view: viewOf(next, definitions),
          decks,
          source: 'hand',
          notBefore: -Infinity,
          counts: false,
        },
        clock.now(),
      );
      changed();
    },

    pin(path, pinned) {
      if (!byPath.has(path)) return refuse(`Unknown part: ${path}`);
      notice = null;
      pins.set(path, pinned);
      redealPending(clock.now());
      changed();
    },

    pool(path, pool) {
      if (!byPath.has(path)) return refuse(`Unknown part: ${path}`);
      notice = null;
      if (pool === null || (!isRange(pool.options) && pool.options.length === 0)) {
        userPools.delete(path);
        if (pool) notice = 'An empty pool falls back to the lesson’s pool';
      } else {
        if (isRange(pool.options) && pool.options.min > pool.options.max)
          return refuse('The minimum can’t exceed the maximum');
        userPools.set(path, pool);
      }
      decks.delete(path);
      if (pins.get(path) && !inPool(effectivePool(path, drill.format), drill.values[path]))
        pins.set(path, false);
      redealPending(clock.now());
      changed();
    },

    lesson(id) {
      const next = lessons.get(id);
      if (!next) return refuse(`Unknown lesson: ${id}`);
      notice = null;
      lesson = next;
      userPools.clear();
      decks = new Map();
      restartLesson = true;
      complete = false;
      finishAt = null;
      carryPins();
      wait(dealDrill(null, {}), clock.now());
      changed();
    },

    practice(change) {
      const now = clock.now();
      const before = practice;
      practice = { ...practice, ...change };
      if (
        (change.drillLength !== undefined && change.drillLength !== before.drillLength) ||
        (change.choruses !== undefined && change.choruses !== before.choruses)
      ) {
        timer = { ...timer, length: lengthOf() };
        if (pending?.source === 'timer') {
          pending = null;
          cancel(now, ['next']);
        }
        if (transport === 'running') {
          syncTimer(now);
        }
        sendDrill(now);
      }
      if (change.musicalTime !== undefined) {
        const run =
          shouldMusicRun() || (change.musicalTime === 'always' && transport === 'running');
        if (run && !music) startMusic(now + lookahead);
        if (!run && music) stopMusic(now);
      }
      changed();
    },

    transport(action) {
      const now = clock.now();
      notice = null;
      switch (action) {
        case 'start': {
          if (transport === 'running' || transport === 'time up') return;
          const at = now + lookahead;
          complete = false;
          if (!sessionStarted) {
            sessionStarted = true;
            publish({ type: 'session', at, duration: null, data: { drillsDone } });
          }
          transport = 'running';
          const counting = practice.musicalTime !== 'off' && !music;
          const begin = counting ? countIn(at, pending?.drill ?? drill) : at;
          timer = { ...timer, runningSince: begin };
          if (counting) startMusic(begin, pausedBar, pausedProgBeat);
          if (pending && !music) startPending(begin);
          else sendDrill(begin);
          break;
        }
        case 'pause': {
          if (transport !== 'running') return;
          syncTimer(now);
          transport = 'paused';
          timer = { ...timer, runningSince: null };
          if (practice.musicalTime === 'synced' && music) {
            pausedBar = music.beat === 0 ? music.bar - 1 || 1 : music.bar;
            pausedProgBeat = music.barProgBeat;
            music = null;
            cancel(now, 'all');
          } else cancel(now, ['drill']);
          break;
        }
        case 'reset': {
          // Back to the start of the same drill, however often you press it.
          // While playing it keeps playing, from bar 1; otherwise it waits for Start.
          const running = transport === 'running';
          const at = running ? now + lookahead : now;
          // A drill waiting to start is dropped: reset stays on this one.
          if (pending) {
            pending = null;
            cancel(now, ['next']);
          }
          pausedBar = 1;
          pausedProgBeat = 0;
          if (music) {
            music = null;
            cancel(now, 'all');
          } else cancel(now, ['drill']);
          if (running) {
            const begin = shouldMusicRun() ? countIn(at, drill) : at;
            timer = { length: lengthOf(), elapsed: 0, runningSince: begin };
            if (shouldMusicRun()) startMusic(begin);
            sendDrill(begin);
            break;
          } else {
            if (transport !== 'ready') transport = 'ready';
            timer = { length: lengthOf(), elapsed: 0, runningSince: null };
            if (practice.musicalTime === 'always' && musicEverStarted) startMusic(at);
          }
          sendDrill(at);
          break;
        }
        case 'deal': {
          wait(dealDrill(drill), now);
          break;
        }
      }
      changed();
    },

    saved() {
      const parts: Record<string, { pool?: Pool; pinned: boolean; value: unknown }> = {};
      for (const def of definitions) {
        const pool = userPools.get(def.path);
        parts[def.path] = {
          ...(pool ? { pool } : {}),
          pinned: pins.get(def.path) ?? false,
          value: drill.values[def.path],
        };
      }
      return { lesson: lesson.id, parts, practice };
    },

    tick() {
      const now = clock.now();
      const horizon = now + lookahead;
      const before = transport;
      const was = drill;
      runTimer(now, horizon);
      if (shouldMusicRun() && !music && transport === 'running') startMusic(horizon);
      if (music) scheduleMusic(now, horizon);
      else if (pending && horizon >= pending.notBefore)
        startPending(Math.max(now, pending.notBefore));
      events.flush(now);
      if (before !== transport || was !== drill) changed();
    },

    dispose() {
      music = null;
      pending = null;
    },
  };

  let pausedBar = 1;
  let pausedProgBeat = 0;

  /** The drill timer's length: choruses of the progression when set, else the drill length. */
  function lengthOf(): number | null {
    const beats = view?.chords.reduce((sum, c) => sum + c.beats, 0) ?? 0;
    if (practice.choruses && beats > 0)
      return practice.choruses * beats * (60 / (drill.values['rhythm.tempo'] as number));
    return practice.drillLength;
  }

  function syncTimer(now: Time): void {
    if (timer.runningSince === null) return;
    timer = {
      ...timer,
      elapsed: timer.elapsed + Math.max(0, now - timer.runningSince),
      runningSince: now,
    };
  }

  /** What happens to pins when you pick a new lesson (Q-57, deferred to user testing): kept if they fit. */
  function carryPins(): void {
    for (const [path, pinned] of pins) {
      if (pinned && !inPool(effectivePool(path, 0), drill.values[path])) pins.set(path, false);
    }
  }

  // --- Start-up: restore what was saved, or deal a first drill -------------
  if (options.saved) {
    for (const [path, part] of Object.entries(options.saved.parts)) {
      if (!byPath.has(path as PartPath)) continue;
      if (part.pool) userPools.set(path, part.pool);
      if (part.pinned) pins.set(path, true);
    }
  }
  const restored = restore(options.saved);
  const first = restored ?? dealDrill(null).drill;
  drill = first;
  view = viewOf(first, definitions);
  timer = { ...timer, length: lengthOf() };
  // Displays show the drill before you press Start.
  sendDrill(clock.now());
  state.set(snapshot());
  return controller;

  /** The drill you were on (Q-59), if every saved value still fits today's pools. */
  function restore(saved: SavedController | undefined): Drill | null {
    if (!saved || saved.lesson !== lesson.id) return null;
    const values: Record<string, unknown> = {};
    for (const def of definitions) {
      const part = saved.parts[def.path];
      if (!part || part.value === undefined || !inPool(effectivePool(def.path, 0), part.value)) {
        if (part?.pinned) pins.set(def.path, false);
        return null;
      }
      values[def.path] = part.value;
    }
    return { lesson: lesson.id, format: 0, values };
  }
}
