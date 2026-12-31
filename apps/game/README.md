# Footnotes

A 16-bit style dance game that teaches you to read sheet music on guitar. The Hush has crept over twelve places, drained their colour and turned the dancers to stone. Every note you read right wakes them.

- **The dance is the page.** Each note is a dancer straight below it: as high as it's written, and as many people as it is long. An eighth is a child, a quarter one dancer, a half note a couple, and longer notes a whole line. Read it right and they dance, and the crowd claps; miss it and they sit down.
- **The danger is the Hush.** Every miss lets it closer. If your health runs out, the lights go out.
- **The band joins you.** Drums and chords are always there. Read well and the bass, then a violin, then a horn come in, each with counterpoint written fresh against your tune (`counterpoint.ts`): they move when you hold, hold when you move, and never play your note for you. A miss sends them away one at a time.
- **Health:** a miss costs 12 of 100, and a note read right gives back 6, or 8 if it's perfectly in time. At none, the page is over. In _Slow_, wrong notes hurt but can't end the page.
- **Four stages to a place:** _Slow_ waits for you, _Walk_ has a band at 70%, _Run_ is full speed, then the _final boss_. The first three are new music every time, with more of the notes you miss, so there's nothing to memorise.
- **Three final bosses in every place:** guests who refuse to dance, each with a song of their own. They are the grumpy duke, the ice baroness and the clockwork giant. You meet one at random, new ones first. Read 80% of the song to charm them, for a star each.
- _Listen_ plays new music for you to follow.

## Play

```bash
npm install
npm run dev
```

Open http://localhost:5180 in Chrome or Firefox and allow MIDI. Made for a Fishman TriplePlay, which sends each string on its own channel. Without a guitar, the keys A to K are a piano (W, E, T, Y and U are the sharps); Z and X move it down and up an octave.

Run **Timing** once, so the game allows for the pickup's delay, and then its hold test, which finds how long the pickup can follow a ringing note. After that, quarter notes and longer are checked for how long you hold them: a tail on the page shows it, holding well earns points, and letting go early costs nothing. _Slow_ has no beat to hold against, so it doesn't check. **Sound** is a synth for your guitar, with presets and knobs, and sets how loud the band and the crowd are.

## Code

- `src/score`: sheet music as text (`notation.ts`), the places and their songs (`levels.ts`), new music (`fresh.ts`), judging what you play (`reader.ts`), the band's parts (`counterpoint.ts`), the story and progress
- `src/gfx`: engraving (`sheet.ts`), the places (`world.ts`), the dance (`stage.ts`), sprites and font, all drawn in code
- `src/audio`: the synth and the band
- `src/input`: MIDI guitar and keyboard

`npm test` runs the tests; `npm run build` makes a static site in `dist`.
