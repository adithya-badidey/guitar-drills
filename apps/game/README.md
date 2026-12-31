# Staff Sergeant

A 16-bit style run-and-gun that teaches you to read sheet music on guitar. The Ink has drained the colour out of twelve places. Each one is a piece of sheet music, and every note you read brings some colour back.

- **The battle is the page.** Each note is an enemy straight below it: as high as it's written, and as big as it is long. Eighths fly, quarters march, half notes carry shields, whole notes are tanks. Read it right and the Sergeant takes it out in style; miss it and it jumps down on them. A rest is a breather.
- **The story is new every time.** Stunts and scenes are shuffled: on foot, in a runaway cart, chased by something with teeth, and always a boss on the last line.
- **Reading well builds the music.** Notes in a row add bass, drums and melody to the band, and shots to your weapon.
- **Health:** a miss costs 12 of 100, and a note read right gives back 6, or 8 if it's perfectly in time. At none, the page is over. In _Walk_, wrong notes hurt but can't knock you out.
- **Fresh pages** are new music at a level's difficulty, never the same twice, with more of the notes you miss. That's where reading is really practised, because you can't play them from memory.
- **Speeds:** _Walk_ waits for you, _Slow_ and _Full_ have a band, _Listen_ plays the page.

## Play

```bash
npm install
npm run dev
```

Open http://localhost:5180 in Chrome or Firefox and allow MIDI. Made for a Fishman TriplePlay, which sends each string on its own channel. Without a guitar, the keys A to K are a piano (W, E, T, Y and U are the sharps); Z and X move it down and up an octave.

Run **Timing** once, so the game allows for the pickup's delay. **Sound** is a synth for your guitar, with presets and knobs, and sets how loud the game's effects are.

## Code

- `src/score`: sheet music as text (`notation.ts`), the levels, fresh pages, judging what you play (`reader.ts`), the story and progress
- `src/gfx`: engraving (`sheet.ts`), the places (`world.ts`), the battle (`stage.ts`), sprites and font, all drawn in code
- `src/audio`: the synth and the band
- `src/input`: MIDI guitar and keyboard

`npm test` runs the tests; `npm run build` makes a static site in `dist`.
