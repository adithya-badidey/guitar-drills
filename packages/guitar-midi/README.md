# Handling a MIDI guitar

For agents and developers working with a Fishman TriplePlay guitar pickup, in this repository or another.

Each fact is marked by where it came from:

- **Measured**: from raw recordings of the real pickup, two takes, 2,588 notes, December 2026.
- **Documented**: from Fishman's manual. Not tried here.
- **Chosen**: a number that works in the game, `apps/game`. Tune it for yours.

The working code is in this package: `src/strings.ts` (messages to gestures) and `src/connect.ts` (browser connection and clock). Neither knows about any app, so use them rather than start again. In an app in this repository, add `"@guitar-drills/guitar-midi": "*"` to its dependencies, then:

```ts
import { Guitar } from '@guitar-drills/guitar-midi';

const guitar = new Guitar((gesture) => {
  if (gesture.type === 'pick') console.log(gesture.string, gesture.fret, gesture.midi);
});
addEventListener('click', () => void guitar.connect());
```

## The short version

1. Listen to **one port only**. The pickup sends every note on two.
2. The **channel is the string**. String and fret follow from it exactly.
3. A new note on a string arrives **before** the old one's note-off. Match note-offs by pitch.
4. A slide is a **chain of separate notes**, not a pitch bend. Join them up, or one slide counts as eight notes.
5. Expect **ghosts**: soft stray notes, and single plucks reported twice.
6. Firefox's MIDI timestamps are **not on the page's clock**. Convert them.
7. Note-off is when the pickup **lost the string**, often sooner than the player meant.
8. Test with the quirks above in your fake guitar. A tidy simulation hides every one of these bugs.

## The hardware

Fishman TriplePlay Express, by USB. macOS shows two MIDI inputs:

| Port                            | Carries                                                                                                                       |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `TriplePlay Express TP Guitar`  | Note-on and note-off only. **Use this one.**                                                                                  |
| `TriplePlay Express TP Control` | The same notes again, within 2 ms, plus a constant stream of controllers 29, 30 and 61 on channel 8, and some system messages |

Measured: all 2,588 notes were on both ports with the same order, pitch and velocity. Listening to both doubles everything. We skip any port whose name matches `/control/i`. What controllers 29, 30 and 61 mean is unknown; they move even between notes, so don't treat them as input.

The TriplePlay Utility app isn't needed to receive notes. It changes the pickup's own settings. Whether it gets in the way when open at the same time is untested.

## Messages

**String and fret.** Strings 1 to 6 (high E to low E) are channels 1 to 6, which is 0 to 5 in the status byte (`0x90` to `0x95`).

```ts
const OPEN = [64, 59, 55, 50, 45, 40]; // standard tuning, string 1 first
const string = (status & 0x0f) + 1;
const fret = note - OPEN[status & 0x0f];
```

- This assumes standard tuning. Another tuning or a capo needs another `OPEN`.
- Measured: 9 of 2,588 notes came out below the open string, which can't be played. Handle a missing string and fret; don't crash or clamp.
- Never guess the string from pitch when there's a channel. Most pitches are in several places on the neck.

**Written pitch.** Guitar music is written an octave above how it sounds. The open high E is MIDI 64 and is written as the E in the top space (E5). Get this wrong and everything is an octave out.

**Note-off** came as a true `0x8n` with velocity 0, never as a note-on with velocity 0. Accept both; other devices differ.

**Velocity.** Measured: the lowest was 10, about half were under 55, and the top was 120. Don't scale loudness as if 127 were normal.

**Packets.** Native code (CoreMIDI) gets several messages in one packet, so split them. Web MIDI gives you one at a time.

## Turning messages into notes

### Overlap on one string

Measured: in a slide or hammer-on, the new note-on comes first and the old note-off follows about 3 ms later (4 ms at most).

- A note-off ends a note only if its pitch matches what the string is playing now. Otherwise it's the late end of the previous one. Ignoring this cuts off every slide and hammer-on.
- A string plays one note at a time, so keep one state per channel.

### Slides, hammer-ons and pull-offs

In its default Trigger mode the pickup sends one note per fret, 40 to 90 ms apart in the recorded slides, each a little softer than the last. We treat a note as carrying on from the last one when all of these hold (chosen):

- same string, which is still ringing or stopped no more than 15 ms ago
- at most 3 semitones away
- no more than 12 louder than the last pluck: louder means it was plucked

Two or more such steps the same way, each within 140 ms, is a slide. A single step could be a hammer-on, a pull-off or a one-fret slide, **and the messages can't tell you which**. Label it as uncertain.

Judge a slide by where it lands. A pitch held for about 0.13 s (chosen) has arrived; anything shorter was passed through.

### Ghosts

| Ghost                                                        | Measured              | Handling (chosen)                                                  |
| ------------------------------------------------------------ | --------------------- | ------------------------------------------------------------------ |
| Soft stray notes, such as a string brushed or ringing along  | 192 under velocity 12 | Ignore under 12, and **let the player change it**                  |
| One pluck reported twice: same string and pitch within 50 ms | 77                    | Keep the first. The repeat may be louder: take the higher velocity |

- Don't apply the velocity limit to a note that carries on from a ringing one. Slides and hammer-ons are soft.
- Show what you ignored and why. Silent filtering looks like a broken guitar, and the player asked to see it.

### Chords

Strings struck together arrive one by one. We group notes starting within 45 ms of the first (chosen, not yet checked against slow strums).

If notes are scored, decide what a strum does. With no rule, strumming an open chord hits most targets by accident. Here every extra note costs the player, and a strum spoils the note it hit.

### Bends

Measured: no pitch bend message ever arrived, because the pickup was in Trigger mode. A bent string then looks like a slide.

Documented: pressing both pickup buttons together, or setting Bend Mode to Auto in the Utility, turns on real bend data. `strings.ts` handles it (2 semitones either way unless the pickup announces a range, and under 0.4 ignored as vibrato), but **only simulated bends have tested it**. Nothing on screen mentions bends, as the player asked for that to go.

## Time

**Use the message's timestamp,** not the time your handler ran. The handler waits for whatever the page is doing.

**Firefox counts from when the computer started,** and Chrome from when the page loaded. Used as is, Firefox's times are off by days: held notes appear to last no time at all. `pageClock()` in `connect.ts` learns the gap, taking the smallest seen because a message can only be late, and learns it again if the computer slept.

**The pickup has a delay** between pluck and message. It wasn't measured directly. The game assumes 30 ms until the player runs a test, playing along with clicks, and takes the typical difference. That result includes their own timing and the sound output's delay, which is what you want for scoring. Subtract it when judging, not when making sound.

**How long a note lasts** is less certain than when it starts. Measured: half of all notes ended within 0.19 s, though that counts passing slide steps and notes cut short on purpose. So:

- Don't require a full-length hold. Here 80% of the written length is enough.
- Find out how long the pickup can follow a ringing note (the Holds test), and never ask for more.
- For sound, don't stop dead at note-off. Fade out, and cut the old note when the same string plays again.

## The browser

- **Permission:** call `navigator.requestMIDIAccess()` from a click or key press. The prompt by the address bar is easy to miss, so say on screen that you're waiting for it. Show separate messages for waiting, refused, unsupported and no guitar found.
- **Address:** it needs `https` or `localhost`.
- **Plugging in later:** use `onstatechange`, but don't rely on it. Look again on each key or click until there's a guitar.
- **Not found in a browser that's been open for days?** Freshly opened Chrome and Firefox both found this pickup at once. Restarting the browser is the first thing to try.
- **Check macOS first** when nothing appears: if Audio MIDI Setup doesn't show the device, no browser will.
- **System messages** aren't needed. Leave `sysex` off, as it asks for a stronger permission.

## Testing without the guitar

Keep the tracker free of browser code, so a test can feed it `(bytes, time)`. `src/midi.test.ts` holds a real recorded slide, fret 5 to 13 on string 1. Reuse it.

For the whole page, replace MIDI before the page loads, for instance with Playwright's `addInitScript`:

```js
const port = (name) => ({ name, state: 'connected', onmidimessage: null });
const guitar = port('TriplePlay Express TP Guitar');
const control = port('TriplePlay Express TP Control');
const access = {
  inputs: new Map([
    ['1', guitar],
    ['2', control],
  ]),
  onstatechange: null,
};
Object.defineProperty(navigator, 'requestMIDIAccess', { value: async () => access });

const BOOT = 0; // a large number, such as 1484827000, imitates Firefox
window.midi = (...bytes) => {
  const e = { data: new Uint8Array(bytes), timeStamp: performance.now() + BOOT };
  guitar.onmidimessage?.(e);
  control.onmidimessage?.(e); // as the real one does
};
// midi(0x92, 60, 80) plucks string 3, fret 5. midi(0x82, 60, 0) ends it.
```

Cover at least: a note on both ports, a slide with late note-offs, a soft stray note, a double pluck, a strum, a note below the open string, and the Firefox clock.

Simulated notes prove the logic and nothing else. Say so when you report, and ask the player to try it.

## Still unknown

- the pickup's true delay, and whether it differs by string
- how real bend data looks
- how far apart the strings of a slow strum arrive
- whether brushed strings are ever loud enough to pass as plucks
- what controllers 29, 30 and 61 mean
