# Guitar Drills

A practice companion that deals drills for you (a key, a scale, chord or progression, the notes to aim for and, for guitar, the strings and frets) and plays a backing band under them: drums, chords, bass and drone, all on one timeline, with a drill timer.

It runs entirely in the browser, with no account, no tracking and no server.

**Try it:** [adithya-badidey.github.io/guitar-drills](https://adithya-badidey.github.io/guitar-drills/)

- **Design:** [docs/design.md](docs/design.md) describes what it does and how it's built.
- **Research:** [docs/research/](docs/research/) holds the curriculum research behind the jazz and neo-soul tracks.

## Development

```sh
npm install
npm run dev        # start the app locally
npm test           # unit, contract and component tests
npm run e2e        # end-to-end tests in real browsers
npm run check      # types, lint and formatting
```

Changes go on a branch and are merged into `main`; every merge into `main` that passes its checks is published.
