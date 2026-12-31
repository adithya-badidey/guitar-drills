/** Notes in: from a MIDI guitar, or the computer keyboard as a stand-in. */

export interface NoteIn {
  readonly midi: number;
  readonly velocity: number;
  /** performance.now() time it was struck, in milliseconds */
  readonly time: number;
  /** 1 (high E) to 6 (low E), when the guitar sends each string on its own channel */
  readonly string: number | null;
  readonly fret: number | null;
  readonly from: 'guitar' | 'keys';
}

/** Open strings, 1 to 6, in standard tuning. */
const OPEN = [64, 59, 55, 50, 45, 40];

/** Works out the string and fret of a note sent on a channel (0-based). */
export function placeOf(channel: number, midi: number): { string: number; fret: number } | null {
  const open = OPEN[channel];
  if (open === undefined) return null;
  const fret = midi - open;
  return fret >= 0 && fret <= 24 ? { string: channel + 1, fret } : null;
}

/** Reads one MIDI message; null unless it starts a note. */
export function readMidi(data: ArrayLike<number>, time: number): NoteIn | null {
  const [status = 0, midi = 0, velocity = 0] = [data[0], data[1], data[2]];
  if ((status & 0xf0) !== 0x90 || velocity === 0) return null;
  const place = placeOf(status & 0x0f, midi);
  return {
    midi,
    velocity,
    time,
    string: place?.string ?? null,
    fret: place?.fret ?? null,
    from: 'guitar',
  };
}

export type GuitarState =
  | { readonly kind: 'waiting' }
  | { readonly kind: 'connected'; readonly name: string }
  | { readonly kind: 'none' }
  | { readonly kind: 'blocked' }
  | { readonly kind: 'unsupported' };

export class Guitar {
  state: GuitarState = { kind: 'waiting' };
  private asked = false;

  constructor(private readonly onNote: (note: NoteIn) => void) {}

  /** Asks the browser for MIDI. Call it from a click or key press. */
  async connect(): Promise<void> {
    if (this.asked) return;
    this.asked = true;
    if (!navigator.requestMIDIAccess) {
      this.state = { kind: 'unsupported' };
      return;
    }
    try {
      const access = await navigator.requestMIDIAccess();
      const wire = () => {
        // The TriplePlay has a second port for its buttons, which plays no notes.
        const inputs = [...access.inputs.values()].filter(
          (i) => i.state === 'connected' && !/control/i.test(i.name ?? ''),
        );
        for (const input of access.inputs.values()) input.onmidimessage = null;
        for (const input of inputs) {
          input.onmidimessage = (e) => {
            const note = e.data && readMidi(e.data, e.timeStamp || performance.now());
            if (note) this.onNote(note);
          };
        }
        this.state = inputs.length
          ? { kind: 'connected', name: inputs[0]!.name ?? 'MIDI guitar' }
          : { kind: 'none' };
      };
      access.onstatechange = wire;
      wire();
    } catch {
      this.state = { kind: 'blocked' };
      this.asked = false;
    }
  }
}

/** A piano on the middle row: A is C, W is C sharp, and so on. */
const KEYS = 'awsedftgyhujkolp';
export function keyNote(e: KeyboardEvent): NoteIn | null {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return null;
  const i = KEYS.indexOf(e.key.toLowerCase());
  return i < 0
    ? null
    : { midi: 60 + i, velocity: 90, time: e.timeStamp, string: null, fret: null, from: 'keys' };
}
