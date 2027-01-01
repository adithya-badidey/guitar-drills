# Guitar Drills

Two apps for practising guitar, and the code they share. Both run entirely in the browser, with no account, no tracking and no server.

| Folder                                       | What it is                                                                                                                                                                                                                                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [apps/drills](apps/drills)                   | **Guitar Drills:** a practice companion that deals drills for you (a key, a scale, chord or progression, the notes to aim for and, for guitar, the strings and frets) and plays a backing band under them: drums, chords, bass and drone, all on one timeline, with a drill timer. |
| [apps/game](apps/game)                       | **Footnotes:** a pixel-art dance game that teaches you to read sheet music, played on a MIDI guitar. Runs locally for now.                                                                                                                                                         |
| [packages/guitar-midi](packages/guitar-midi) | Turns a MIDI guitar's messages into plucks, slides and ghost notes, with their string and fret. Its README is a guide to handling guitar MIDI.                                                                                                                                     |

**Try the drills:** [adithya-badidey.github.io/guitar-drills](https://adithya-badidey.github.io/guitar-drills/)

- **Design:** [docs/design.md](docs/design.md) describes what the drills app does and how it's built.
- **Research:** [docs/research/](docs/research/) holds the curriculum research behind the jazz and neo-soul tracks.

## Development

Install once, at the top. These all run from there:

```sh
npm install
npm run dev        # start the drills app
npm run dev:game   # start the game, at http://localhost:5180
npm test           # unit, contract and component tests for everything
npm run e2e        # the drills app's end-to-end tests, in real browsers
npm run check      # types, lint and formatting
npm run build      # build both apps, each into its own dist folder
```

Apps can use packages, and packages never use apps. For one part alone, add its name: `npm test -w @guitar-drills/game`.

Changes go on a branch and are merged into `main` by pull request. Every merge that passes its checks publishes the drills app.
