# Footnotes

A 16-bit style dance game that teaches you to read sheet music on guitar. The Hush has crept over twelve places, drained their colour and turned the dancers to stone. Every note you read right wakes them.

- **You're on stage with the band, and the dancers are in front of you.** They start as stone. Each few notes you read right wake another, and everyone awake dances the same steps in time; a miss sends one or two back. Nothing in the scene shows which note is next, so the page is the only place to find out.
- **The danger is the Hush.** Every miss lets it closer. If your health runs out, the lights go out.
- **The band plays with you on every note.** Drums, chords and bass keep the time, a horn harmonises each note you play, and a violin plays counterpoint written fresh against your tune (`counterpoint.ts`). None of them ever plays your note for you.
- **Health:** a miss costs 12 of 100, and every wrong note costs 6. A note read right gives back 6, or 8 if it's perfectly in time, but only if it's played alone: with other strings ringing in, it earns nothing and doesn't count, so strumming a chord gets you nowhere. At none, the page is over. In _Slow_, wrong notes hurt once a note but can't end the page.
- **Four stages to a place:** _Slow_ waits for you, _Walk_ has a band at 70%, _Run_ is full speed, then the _final boss_. The first three are new music every time, with more of the notes you miss, so there's nothing to memorise.
- **Three final bosses in every place:** a vampire, a werewolf and a swamp monster, each with a song of his own. He turns up in the middle of the party and everyone runs. Play well and they edge back in while he stops to listen, then starts to dance; read 80% of the song and he's one of the crowd, for a star each. You meet one at random, new ones first.
- _Listen_ plays new music for you to follow.

## Play

From the top of the repository:

```bash
npm install
npm run dev:game
```

Open http://localhost:5180 in Chrome or Firefox and allow MIDI. Made for a Fishman TriplePlay, which sends each string on its own channel. Without a guitar, the keys A to K are a piano (W, E, T, Y and U are the sharps); Z and X move it down and up an octave.

Quarter notes and longer are worth half when you hit them and the rest once you've held them for 80% of their length; a tail on the page shows how it's going. _Slow_ has no beat to hold against, so it doesn't check. Run **Timing** once, so the game allows for the pickup's delay, and **Holds**, which finds how long the pickup can follow a ringing note, so you're never asked for more. **Check** writes down what you play as sheet music, taking a second as a beat, and names each note on the neck. Left and Right there set how soft a note can be before it's ignored as a ghost. Left and Right change the band's volume while you play; the click stays. **Guitar** is a synth for your guitar, with presets and knobs. **Sounds** is everything the game plays: the effects, the click, and each of the band, who play while you set them.

## Code

- `src/score`: sheet music as text (`notation.ts`), the places and their songs (`levels.ts`), new music (`fresh.ts`), judging what you play (`reader.ts`), the band's parts (`counterpoint.ts`), the story and progress
- `src/gfx`: engraving (`sheet.ts`), the places (`world.ts`), the dance (`stage.ts`), sprites and font, all drawn in code
- `src/audio`: the synth and the band
- `src/keys.ts`: the computer keyboard, as a stand-in for the guitar
- [`packages/guitar-midi`](../../packages/guitar-midi): the MIDI guitar, shared with other apps

In this folder, `npm test` runs the tests and `npm run build` makes a static site in `dist`.

What we learned about the pickup's MIDI, for anyone building on it, is in [packages/guitar-midi](../../packages/guitar-midi/README.md).
