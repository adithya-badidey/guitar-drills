/** Notes in: from a MIDI guitar, or the computer keyboard as a stand-in. */
import { StringTracker, type Gesture, type Pick } from './strings';

export type GuitarState =
  | { readonly kind: 'waiting' }
  /** the browser is asking whether the game may use MIDI */
  | { readonly kind: 'asking' }
  | { readonly kind: 'connected'; readonly name: string }
  | { readonly kind: 'none' }
  | { readonly kind: 'blocked' }
  | { readonly kind: 'unsupported' };

/**
 * Puts a MIDI message's time on the page's clock. Firefox counts from when the computer
 * started, so the gap between the clocks is learned: the smallest seen, as a message can
 * only arrive late.
 */
export function pageClock(): (stamp: number, now: number) => number {
  let gap: number | null = null;
  return (stamp, now) => {
    if (!stamp) return now;
    if (Math.abs(now - stamp) < 1000) return stamp;
    // Far from what was learned: one of the clocks stopped while the computer slept.
    if (gap === null || now - stamp < gap || now - stamp - gap > 1000) gap = now - stamp;
    return stamp + gap;
  };
}

export class Guitar {
  state: GuitarState = { kind: 'waiting' };
  private asked = false;
  private readonly clock = pageClock();

  readonly tracker: StringTracker;

  constructor(onGesture: (g: Gesture) => void) {
    this.tracker = new StringTracker(onGesture);
  }

  /** Asks the browser for MIDI, until there's a guitar. Call it from a click or key press. */
  async connect(): Promise<void> {
    if (this.asked) return;
    this.asked = true;
    if (!navigator.requestMIDIAccess) {
      this.state = { kind: 'unsupported' };
      return;
    }
    if (this.state.kind !== 'none') this.state = { kind: 'asking' };
    try {
      const access = await navigator.requestMIDIAccess();
      const wire = () => {
        // The TriplePlay's second port, Control, repeats every note: hearing both would double them.
        const inputs = [...access.inputs.values()].filter(
          (i) => i.state === 'connected' && !/control/i.test(i.name ?? ''),
        );
        for (const input of access.inputs.values()) input.onmidimessage = null;
        for (const input of inputs) {
          input.onmidimessage = (e) => {
            if (e.data) this.tracker.message(e.data, this.clock(e.timeStamp, performance.now()));
          };
        }
        this.state = inputs.length
          ? { kind: 'connected', name: inputs[0]!.name ?? 'MIDI guitar' }
          : { kind: 'none' };
        // Look again at the next key or click: not every browser says when one is plugged in.
        this.asked = inputs.length > 0;
      };
      access.onstatechange = wire;
      wire();
    } catch {
      this.state = { kind: 'blocked' };
      this.asked = false;
    }
  }
}

let keyId = -1;
/** A piano on the middle row: A is C, W is C sharp, and so on. Z and X move it an octave. */
let base = 60;
const KEYS = 'awsedftgyhujkolp';
export function keyNote(e: KeyboardEvent): Pick | null {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return null;
  const key = e.key.toLowerCase();
  if (key === 'z') base = 48;
  if (key === 'x') base = 60;
  const i = KEYS.indexOf(key);
  return i < 0
    ? null
    : {
        type: 'pick',
        id: keyId--,
        midi: base + i,
        velocity: 90,
        time: e.timeStamp,
        string: null,
        fret: null,
        from: 'keys',
      };
}
