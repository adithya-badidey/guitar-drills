# Staff Sergeant

A 16-bit style run-and-gun that teaches you to read sheet music on guitar. The Ink has drained the colour out of twelve places. Clear a place to bring its colour back.

- **The battle is the page.** Each note is an enemy straight below it: as high as it's written, and as big as it is long. Eighths fly, quarters march, half notes carry shields, whole notes are tanks. Read it right and the Sergeant takes it out in style; miss it and it jumps down on them. A rest is a breather.
- **The story is new every time.** Stunts and scenes are shuffled: on foot, in a runaway cart, or chased by something with teeth.
- **Reading well builds the music.** Notes in a row add bass, drums and melody to the band, and shots to your weapon.
- **Health:** a miss costs 12 of 100, and a note read right gives back 6, or 8 if it's perfectly in time. At none, the page is over. In _Slow_, wrong notes hurt but can't knock you out.
- **Four stages to a place:** _Slow_ waits for you, _Walk_ has a band at 70%, _Run_ is full speed, then the _final boss_. The first three are new music every time, with more of the notes you miss, so there's nothing to memorise.
- **Three bosses in every place,** each with a song of its own: the general, the admiral and the iron crab. You meet one at random, unbeaten ones first. Beat it by reading 80% of its song, for a star each.
- _Listen_ plays new music for you to follow.

## Play

```bash
npm install
npm run dev
```

Open http://localhost:5180 in Chrome or Firefox and allow MIDI. Made for a Fishman TriplePlay, which sends each string on its own channel. Without a guitar, the keys A to K are a piano (W, E, T, Y and U are the sharps); Z and X move it down and up an octave.

Run **Timing** once, so the game allows for the pickup's delay, and then its hold test, which finds how long the pickup can follow a ringing note. After that, quarter notes and longer are checked for how long you hold them: a tail on the page shows it, holding well earns points, and letting go early costs nothing. _Slow_ has no beat to hold against, so it doesn't check. **Sound** is a synth for your guitar, with presets and knobs, and sets how loud the game's effects are.

## Code

- `src/score`: sheet music as text (`notation.ts`), the places and their songs (`levels.ts`), new music (`fresh.ts`), judging what you play (`reader.ts`), the story and progress
- `src/gfx`: engraving (`sheet.ts`), the places (`world.ts`), the battle (`stage.ts`), sprites and font, all drawn in code
- `src/audio`: the synth and the band
- `src/input`: MIDI guitar and keyboard

`npm test` runs the tests; `npm run build` makes a static site in `dist`.
