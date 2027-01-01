/**
 * Plug-in: everything you add (design Section 5.3). One shape, extended four
 * ways, in two mirrored pairs: controls and modules (inputs and outputs), and
 * curricula and instrument add-ons (what and where).
 */
import type { Component } from 'svelte';
import type { EventStream, Time } from './events';
import type { Curriculum, PartPath, Pool } from './model';
import type { Controller } from './controller';

export interface PlugIn {
  readonly id: string;
  readonly title: string;
}

/** How a plug-in describes its own settings, the same way everywhere (Section 7.3). */
export interface SettingsSpec<S> {
  readonly version: number;
  readonly defaults: S;
  /** null = start again from the defaults */
  migrate?(saved: unknown, from: number): S | null;
}

export interface PanelProps<Source, S> {
  readonly source: Source;
  readonly settings: S;
  setSettings(change: Partial<S>): void;
}

// --- The panel pair: mirror images ---------------------------------------

export interface Control<S = Record<string, never>> extends PlugIn {
  readonly kind: 'control';
  readonly settings?: SettingsSpec<S>;
  readonly panel: Component<PanelProps<Controller, S>>;
}

export interface SoundContext<S> {
  readonly engine: AudioEngine;
  readonly channel: AudioChannel;
  readonly events: EventStream;
  settings(): S;
}

export interface Module<S = Record<string, never>> extends PlugIn {
  readonly kind: 'module';
  readonly settings?: SettingsSpec<S>;
  readonly panel?: Component<PanelProps<EventStream, S>>;
  sound?(ctx: SoundContext<S>): { dispose(): void };
}

/** A control or module of any settings type, for registries that hold many kinds. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyControl = Control<any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyModule = Module<any>;

// --- The content pair: what and where ------------------------------------

export type CurriculumPlugIn = Curriculum & PlugIn & { readonly kind: 'curriculum' };

/** A dealt part's definition: its label, default pool and how to describe a value. */
export interface PartDefinition<T = unknown> {
  readonly path: PartPath;
  readonly label: string;
  readonly defaultPool: Pool<T>;
  /** every option a pool can be widened to; absent for numeric ranges */
  readonly options?: readonly T[];
  /** the widest range, for numeric parts */
  readonly range?: { readonly min: number; readonly max: number; readonly step?: number };
  /** values that may be set by hand although they're not in the pool, such as an edited scale */
  accepts?(value: T): boolean;
  describe(value: T): string;
}

export interface Instrument extends PlugIn {
  readonly kind: 'instrument';
  /** e.g. guitar.strings, guitar.frets */
  readonly parts: readonly PartDefinition[];
  readonly controls: readonly AnyControl[];
  readonly modules: readonly AnyModule[];
}

// --- The shared audio engine (D-5) ---------------------------------------

export interface AudioChannel {
  readonly id: string;
  volume: number;
  muted: boolean;
}

export interface Envelope {
  readonly at: Time;
  readonly duration: number;
  /** peak gain, 0 to 1 */
  readonly gain: number;
  readonly attack?: number;
  readonly release?: number;
}

export interface Filter {
  readonly type: 'lowpass' | 'highpass' | 'bandpass';
  readonly frequency: number;
  readonly q?: number;
}

export interface ToneSpec extends Envelope {
  readonly frequency: number;
  /** glide to this frequency over the duration, e.g. a kick drum */
  readonly endFrequency?: number;
  readonly wave?: 'sine' | 'triangle' | 'square' | 'sawtooth';
  readonly filter?: Filter;
}

export interface NoiseSpec extends Envelope {
  readonly filter?: Filter;
}

export interface AudioEngine {
  /** the shared clock: every sound is scheduled against it */
  now(): Time;
  /** seconds between scheduling a sound and hearing it */
  readonly latency: number;
  channel(id: string): AudioChannel;
  tone(channel: AudioChannel, spec: ToneSpec): void;
  noise(channel: AudioChannel, spec: NoiseSpec): void;
  /** drop sounds starting at or after `at`; sounds already ringing fade quickly (Q-55) */
  cancelAfter(channel: AudioChannel, at: Time): void;
}
