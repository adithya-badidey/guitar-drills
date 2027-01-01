/** The computer keyboard, as a stand-in for the guitar. */
import type { Pick } from '@guitar-drills/guitar-midi';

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
