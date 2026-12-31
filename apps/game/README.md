# Chord Runner

A 16-bit style platform game you play with a guitar. A band swings through a ii–V–I, and every chord change is a jump. The note you land on picks your road:

- **3rd or 7th:** the high, golden road
- **root or 5th:** the middle road
- **anything else, or nothing in time:** the valley

Between landings, improvise: notes in the key earn coins, and your solo is drawn in the sky.

## Play

```bash
npm install
npm run dev
```

Open http://localhost:5180 in Chrome or Firefox and allow MIDI. Made for a Fishman TriplePlay, which sends each string on its own channel. Without a guitar, the keys A to K are a piano (W, E, T, Y and U are the sharps).

Run **Set my timing** once, so the game allows for the pickup's delay. **Guitar sound** opens the synth: presets, waves and knobs you can turn while you play. Add `?laps=2` to the address for a short level.

## Code

- `src/game`: the level (`chart.ts`), the rules (`run.ts`) and how it's drawn (`level.ts`)
- `src/input`: MIDI guitar and keyboard
- `src/audio`: the synth and the band
- `src/gfx`: font, sprites and scenery, all drawn in code
- `src/theory`: copied from guitar-drills `src/core/theory`

`npm test` runs the tests; `npm run build` makes a static site in `dist`.
