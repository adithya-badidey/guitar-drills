/**
 * Span: everything that happens in time (design Section 5.2).
 * Every event is the start of a span, stamped with the exact time it begins.
 */
import type { Drill, Genre, Meter, Swing } from '../model';
import type { SpelledNote } from '../theory';

/** Seconds on the shared audio clock. */
export type Time = number;

export interface Span<K extends string, D> {
  readonly type: K;
  readonly at: Time;
  /** seconds; null = open-ended */
  readonly duration: number | null;
  readonly data: D;
}

/** A drill as displays show it, worked out once by the controller. */
export interface DrillView {
  /** e.g. "D Dorian" */
  readonly title: string;
  /** the spelled tonic, e.g. "D" */
  readonly key: string;
  /** the tonic's pitch class */
  readonly keyPc: number;
  /** the scale's id, if the harmony is a scale */
  readonly scale: string | null;
  readonly notes: readonly SpelledNote[];
  /** what the backing plays */
  readonly backing: string;
  /** instrument details and other parts, e.g. { label: 'Strings', value: '2 + 3' } */
  readonly details: readonly { readonly label: string; readonly value: string }[];
  /** the raw values of every part, for instrument modules */
  readonly values: Readonly<Record<string, unknown>>;
  /** the progression the backing plays, if it plays chords */
  readonly chords: readonly { readonly chord: ChordView; readonly beats: number }[];
  /** e.g. "ii–V–I" */
  readonly progression: string | null;
}

export interface ChordView {
  readonly symbol: string;
  readonly numeral: string;
  readonly rootPc: number;
  readonly notes: readonly SpelledNote[];
  readonly targets: readonly SpelledNote[];
  readonly scale: readonly SpelledNote[] | null;
  /** e.g. "G Altered" */
  readonly scaleName: string | null;
  /** whether that scale is deliberately outside the chord */
  readonly outside: boolean;
}

export type ControllerEvent =
  // practice time
  | Span<'session', { readonly drillsDone: number }>
  | Span<
      'drill',
      {
        readonly drill: Drill;
        readonly view: DrillView;
        /** 1-based count in the session */
        readonly number: number;
        /** 1-based place in the lesson, and the lesson's length in drills (null: no end) */
        readonly step: number;
        readonly steps: number | null;
        /** whether the drill timer is counting */
        readonly running: boolean;
        /** seconds already played, for drills with no limit */
        readonly elapsed: number;
      }
    >
  | Span<'next', { readonly drill: Drill; readonly view: DrillView }>
  /** a beat of the count-in before bar 1, on Start or on Reset while playing */
  | Span<
      'count',
      {
        readonly beat: number;
        readonly bar: number;
        readonly bars: number;
        readonly downbeat: boolean;
      }
    >
  // musical time
  | Span<'pass', { readonly number: number }>
  | Span<
      'bar',
      {
        readonly number: number;
        readonly meter: Meter;
        readonly tempo: number;
        readonly swing: Swing;
        readonly genre: Genre;
        /** the band is silent in this bar, so you keep time alone */
        readonly resting: boolean;
      }
    >
  | Span<
      'beat',
      {
        readonly number: number;
        readonly bar: number;
        readonly groupStart: boolean;
        readonly downbeat: boolean;
      }
    >
  | Span<'chord', { readonly chord: ChordView; readonly index: number; readonly of: number }>
  // the one exception: not a span
  | { readonly type: 'cancel'; readonly at: Time; readonly types: readonly SpanType[] | 'all' };

export type EventType = ControllerEvent['type'];
export type SpanType = Exclude<EventType, 'cancel'>;
export type EventOf<K extends EventType> = Extract<ControllerEvent, { type: K }>;

export type Handler<K extends EventType = EventType> = (event: EventOf<K>) => void;
export type Unsubscribe = () => void;

export interface EventStream {
  /** for sound: called as soon as an event is sent, about 100 ms before it happens */
  ahead<K extends EventType>(types: readonly K[], handler: Handler<K>): Unsubscribe;
  /** for displays: called when the event can be heard (its time plus the output latency) */
  onTime<K extends EventType>(types: readonly K[], handler: Handler<K>): Unsubscribe;
  /** the time now, as heard: the clock minus the output latency */
  now(): Time;
  /** the audio output's latency in seconds */
  latency(): number;
}

export const cancels = (cancel: { types: readonly SpanType[] | 'all' }, type: EventType): boolean =>
  type !== 'cancel' && (cancel.types === 'all' || cancel.types.includes(type));
