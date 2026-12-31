/**
 * Turns the pickup's messages into gestures: one per plucked note, followed as it
 * slides or bends. The pickup reports a slide as a chain of separate notes on one
 * string. A bend is pitch-bend data when its Bend Mode is Auto or Smooth; in Trigger
 * mode a bend is a chain of notes too, and can't be told from a slide.
 */

export type Technique = 'slide' | 'bend' | 'legato';

export interface Pick {
  readonly type: 'pick';
  readonly id: number;
  readonly midi: number;
  readonly velocity: number;
  /** performance.now() time, in milliseconds */
  readonly time: number;
  /** 1 (high E) to 6 (low E), when the guitar sends each string on its own channel */
  readonly string: number | null;
  readonly fret: number | null;
  readonly from: 'guitar' | 'keys';
}
export interface Move {
  readonly type: 'move';
  readonly id: number;
  /** the pitch now; a fraction partway through a bend */
  readonly midi: number;
  readonly time: number;
  readonly string: number | null;
  readonly fret: number | null;
  readonly technique: Technique;
}
/** The string stopped. A slide's next step may still follow within CONNECTED. */
export interface End {
  readonly type: 'end';
  readonly id: number;
  readonly time: number;
}
/** A note the game doesn't count, but shows: a stray trigger, or one pluck heard twice. */
export interface Ghost {
  readonly type: 'ghost';
  readonly midi: number;
  readonly velocity: number;
  readonly time: number;
  readonly string: number | null;
  readonly fret: number | null;
  readonly why: 'quiet' | 'double';
}
export type Gesture = Pick | Move | End | Ghost;

/** Open strings, 1 to 6, in standard tuning. */
const OPEN = [64, 59, 55, 50, 45, 40];

/** Works out the string and fret of a note sent on a channel (0-based). */
export function placeOf(channel: number, midi: number): { string: number; fret: number } | null {
  const open = OPEN[channel];
  if (open === undefined) return null;
  const fret = midi - open;
  return fret >= 0 && fret <= 24 ? { string: channel + 1, fret } : null;
}

/** A string that stopped this recently (ms) was still ringing when the next note came. */
export const CONNECTED = 15;
/** Steps of a slide follow each other at least this fast (ms). */
const SLIDE_STEP = 140;
/** A louder note than the last was plucked. */
const PLUCK = 12;
/** The same note again this soon (ms) is one pluck, heard twice. */
const DOUBLE = 50;
/** Quieter notes are likely to be stray triggers, unless they carry on from a note. The player can change it. */
export const MIN_VELOCITY = 12;
/** Smaller bends are vibrato, or a string slightly out of tune (semitones). */
const BEND = 0.4;

interface StringState {
  id: number;
  /** the note last sent, before any bend */
  note: number;
  velocity: number;
  /** when that note began */
  at: number;
  /** when it stopped, or null while it rings */
  off: number | null;
  /** quick steps so far in one direction */
  steps: number;
  direction: number;
  bend: number;
  technique: Technique | null;
}

export class StringTracker {
  /** how far a full pitch bend goes, in semitones; must match the pickup's setting */
  bendRange = 2;
  /** whether any bend data has come, so the pickup's Bend Mode allows bends */
  bendsSeen = false;
  /** the softest note that counts, out of 127 */
  softest = MIN_VELOCITY;
  private nextId = 1;
  private readonly strings = new Map<number, StringState>();
  private readonly bends = new Map<number, number>();
  private parameter = -1;

  constructor(private readonly emit: (g: Gesture) => void) {}

  message(data: ArrayLike<number>, time: number): void {
    const status = data[0] ?? 0;
    const a = data[1] ?? 0;
    const b = data[2] ?? 0;
    const channel = status & 0x0f;
    switch (status & 0xf0) {
      case 0x90:
        return b ? this.on(channel, a, b, time) : this.off(channel, a, time);
      case 0x80:
        return this.off(channel, a, time);
      case 0xe0:
        return this.bent(channel, ((b << 7) | a) - 8192, time);
      case 0xb0:
        // The standard way to announce the bend range: parameter 0, then its value.
        if (a === 101) this.parameter = b << 7;
        else if (a === 100) this.parameter = (this.parameter & ~0x7f) | b;
        else if (a === 6 && this.parameter === 0 && b > 0) this.bendRange = b;
    }
  }

  private on(channel: number, note: number, velocity: number, time: number): void {
    const s = this.strings.get(channel);
    const connected = s && (s.off === null || time - s.off <= CONNECTED);
    if (s && s.note === note && time - s.at < DOUBLE) {
      s.velocity = Math.max(s.velocity, velocity);
      s.off = null;
      return this.ghost(channel, note, velocity, time, 'double');
    }
    const step = s ? note - s.note : 0;
    if (s && connected && step !== 0 && Math.abs(step) <= 3 && velocity <= s.velocity + PLUCK) {
      const direction = Math.sign(step);
      const quick = time - s.at < SLIDE_STEP && s.steps > 0 && direction === s.direction;
      s.steps = quick ? s.steps + 1 : 1;
      s.direction = direction;
      s.technique = s.steps >= 2 ? 'slide' : 'legato';
      // Don't let a slide's fading notes make the next pluck look loud by comparison.
      Object.assign(s, { note, at: time, off: null });
      return this.move(channel, s, time);
    }
    if (velocity < this.softest) {
      this.strings.delete(channel);
      return this.ghost(channel, note, velocity, time, 'quiet');
    }
    const id = this.nextId++;
    const bend = this.bends.get(channel) ?? 0;
    this.strings.set(channel, {
      id,
      note,
      velocity,
      at: time,
      off: null,
      steps: 0,
      direction: 0,
      bend,
      technique: null,
    });
    const place = placeOf(channel, note);
    this.emit({
      type: 'pick',
      id,
      midi: note + (Math.abs(bend) >= BEND ? bend : 0),
      velocity,
      time,
      string: place?.string ?? null,
      fret: place?.fret ?? null,
      from: 'guitar',
    });
  }

  private ghost(
    channel: number,
    midi: number,
    velocity: number,
    time: number,
    why: Ghost['why'],
  ): void {
    const place = placeOf(channel, midi);
    this.emit({
      type: 'ghost',
      midi,
      velocity,
      time,
      string: place?.string ?? null,
      fret: place?.fret ?? null,
      why,
    });
  }

  private off(channel: number, note: number, time: number): void {
    const s = this.strings.get(channel);
    if (s?.note !== note || s.off !== null) return;
    s.off = time;
    this.emit({ type: 'end', id: s.id, time });
  }

  private bent(channel: number, value: number, time: number): void {
    const bend = (value / 8192) * this.bendRange;
    this.bends.set(channel, bend);
    if (value !== 0) this.bendsSeen = true;
    const s = this.strings.get(channel);
    if (!s || s.off !== null) return;
    const was = s.bend;
    s.bend = bend;
    if (Math.abs(bend) >= BEND) s.technique = 'bend';
    if (Math.abs(bend) >= BEND || Math.abs(was) >= BEND) this.move(channel, s, time);
  }

  private move(channel: number, s: StringState, time: number): void {
    const place = placeOf(channel, s.note);
    this.emit({
      type: 'move',
      id: s.id,
      midi: s.note + (Math.abs(s.bend) >= BEND ? s.bend : 0),
      time,
      string: place?.string ?? null,
      fret: place?.fret ?? null,
      technique: s.technique ?? 'legato',
    });
  }
}
