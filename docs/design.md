---
title: "Guitar Drills: software design"
status: accepted           # draft | in-review | accepted | superseded
mode: design             # design | review | as-built
scope: "Whole system (new design)"
version: 1.8.0
authors: [Adithya B, Claude]
reviewers: [Adithya B]
created: 2026-11-29
updated: 2026-11-30
repo: "github.com/adithya-badidey/guitar-drills"
supersedes: null
changelog:
  - { version: 0.1.0, date: 2026-11-29, change: "First draft of Section 1" }
  - { version: 0.1.1, date: 2026-11-29, change: "Section 1: instrument-neutral core, guitar as an add-on; Q-1 and Q-2 resolved" }
  - { version: 0.1.2, date: 2026-11-29, change: "Q-3 resolved: keep the name Guitar Drills" }
  - { version: 0.2.0, date: 2026-11-29, change: "Section 1 agreed (J-8 stays an add-on). First draft of Section 2" }
  - { version: 0.2.1, date: 2026-11-29, change: "Section 2: G-7 everything is a module except the clock; R-1" }
  - { version: 0.2.2, date: 2026-11-29, change: "Clock renamed controller; it reads the lesson and transmits events (D-1)" }
  - { version: 0.2.3, date: 2026-11-29, change: "Modules are output-only; inputs belong to the controller" }
  - { version: 0.2.4, date: 2026-11-29, change: "Section 2 open questions moved to the end of the section (Q-4 to Q-8); none decided yet" }
  - { version: 0.2.5, date: 2026-11-29, change: "Q-4 to Q-8 answered: no history, scalable UI, no listening, data-file lessons, controller outputs genre" }
  - { version: 0.3.0, date: 2026-11-29, change: "Section 2 agreed. First draft of Section 3" }
  - { version: 0.5.1, date: 2026-11-30, change: "Section 3 diagram redrawn as a one-way flow (A is used to make B)" }
  - { version: 0.5.2, date: 2026-11-30, change: "A lesson's suggested settings are now called its preset (FR-33, Section 3)" }
  - { version: 0.5.3, date: 2026-11-30, change: "Section 3: an example for every concept" }
  - { version: 0.6.0, date: 2026-11-30, change: "Section 3: worked examples for two curricula (Advancing Guitarist 1.1–1.6, Jazz foundations); five model gaps found, Q-22 to Q-26" }
  - { version: 0.6.1, date: 2026-11-30, change: "Worked examples: one column per pool, so each row is self-contained; example drills explained" }
  - { version: 0.6.2, date: 2026-11-30, change: "Both curricula use the same table structure" }
  - { version: 0.6.3, date: 2026-11-30, change: "Guitar columns grouped; preset renamed rhythm preset; lesson 1.1 flagged as modes of C diatonic (Q-27 to Q-29)" }
  - { version: 0.7.0, date: 2026-11-30, change: "Q-18 to Q-29 answered: lengths in beats, tonic plus optional parent scale, ordered pools, target notes, harmony split from the rhythm preset. Lesson 1.1 corrected. J.7 tunes added (Q-30 to Q-35). Section 2 amended: FR-8, FR-11, FR-12, FR-33; new FR-36, FR-37" }
  - { version: 0.7.1, date: 2026-11-30, change: "Reading sheet music added as a future track: NG-6 split into NG-6a (book content, never) and NG-11 (reading track, not now, design must allow it)" }
  - { version: 0.7.2, date: 2026-11-30, change: "Showing notation is allowed as an output module (FR-38, Could), like the fretboard; only the reading track itself is not now" }
  - { version: 0.8.0, date: 2026-11-30, change: "Section 3: core concepts from the jazz/neo-soul research added (key orders, chord functions, richer chord symbols, harmonic rhythm, chord-relative targets, approaches, voicing, texture, ornaments, comping rhythm, pass plan, spelling); swing added to the rhythm preset; worked examples now use research-based jazz and neo-soul lessons; Q-35 to Q-38" }
  - { version: 0.8.1, date: 2026-11-30, change: "Section 3: rules that always hold moved into the Meaning column; worked-example tables turned sideways (one column per lesson) so they fit" }
  - { version: 0.8.2, date: 2026-11-30, change: "Worked-example row labels renamed: Key, Harmony (subject, heard as), Guitar (strings, frets)" }
  - { version: 0.8.3, date: 2026-11-30, change: "Worked-example tables back to plain Markdown, one column per lesson, with no grouped headings" }
  - { version: 0.8.4, date: 2026-11-30, change: "\"Heard as\" renamed \"Backing plays\"" }
  - { version: 0.8.5, date: 2026-11-30, change: "Q-30, Q-31 resolved: 1.1 and 1.2 on C diatonic in order; new all-keys variants 1.1a and 1.2a; Q-39" }
  - { version: 0.8.6, date: 2026-11-30, change: "Q-32 to Q-39 resolved: Tune concept, chorus-length drills, first tunes, research tracks adopted, swing as written; Q-40" }
  - { version: 0.8.7, date: 2026-11-30, change: "Q-40: parent scale is now a kind of subject pool. Domain diagram split into two simpler diagrams with a worked example" }
  - { version: 0.9.0, date: 2026-11-30, change: "Q-41: rhythm (tempo, meter, genre, swing) is now part of the drill, with pools and pins; rhythm preset removed. Section 2 amended: FR-7, FR-33" }
  - { version: 0.9.1, date: 2026-11-30, change: "Q-42: the key is now part of the harmonic subject (dealt and pinned as a sub-part); progressions and tunes can change key partway" }
  - { version: 0.9.2, date: 2026-11-30, change: "\"Harmonic subject\" renamed \"Harmony\"" }
  - { version: 0.10.0, date: 2026-11-30, change: "Section 3 agreed. First draft of Section 4 (Q-43 to Q-47)" }
  - { version: 0.10.1, date: 2026-11-30, change: "Q-43, Q-45 to Q-47 resolved (TypeScript, add-ons in the controller, shared audio engine, deploy from this repo). Q-44 UI library comparison added" }
  - { version: 0.10.2, date: 2026-11-30, change: "Q-44 resolved: Svelte 5. Decisions D-2 to D-6 recorded" }
  - { version: 0.11.0, date: 2026-11-30, change: "Section 4 agreed. First draft of Section 5 Package design (Q-48 to Q-51)" }
  - { version: 0.12.0, date: 2026-11-30, change: "Design reworked for symmetry and repetition: three shapes (part, span, plug-in); controls mirror modules; Section 4 reopened; Q-52 to Q-54" }
  - { version: 0.12.1, date: 2026-11-30, change: "Q-48 to Q-54 resolved. FR-35: presentations are layouts of all panels" }
  - { version: 0.13.0, date: 2026-11-30, change: "Sections 4 and 5 agreed. First draft of Section 6 (Q-55 to Q-58, R-2)" }
  - { version: 0.13.1, date: 2026-11-30, change: "Q-55 and Q-56 resolved (FR-13 updated: changes by hand land on the next bar line). Q-57 deferred to user testing" }
  - { version: 0.13.2, date: 2026-11-30, change: "Q-58 resolved: cancel names span types; up next is its own span (Section 5.2 updated)" }
  - { version: 0.14.0, date: 2026-11-30, change: "Section 6 agreed. First draft of Section 7 (Q-59 to Q-61)" }
  - { version: 0.14.1, date: 2026-11-30, change: "Q-59 to Q-61 resolved" }
  - { version: 0.15.0, date: 2026-11-30, change: "Section 7 agreed. First draft of Section 8 (Q-62 to Q-64)" }
  - { version: 0.15.1, date: 2026-11-30, change: "Q-63 resolved (FR-39 diagnostics module); system fonts added as an option to Q-62" }
  - { version: 0.15.2, date: 2026-11-30, change: "Q-62 resolved: system fonts (QR-4, QR-11, Section 4.1 updated)" }
  - { version: 0.15.3, date: 2026-11-30, change: "Q-64 resolved: branch workflow; all three browsers before publishing" }
  - { version: 0.16.0, date: 2026-11-30, change: "Section 8 agreed. Sections 9 to 11 drafted: D-7 to D-14, R-3 to R-6, milestones M0 to M5 (Q-65 to Q-67)" }
  - { version: 0.16.1, date: 2026-11-30, change: "Q-66 and Q-67 resolved" }
  - { version: 0.16.2, date: 2026-11-30, change: "Q-65 resolved: ordinary static files; D-14 accepted" }
  - { version: 1.0.0, date: 2026-11-30, change: "Sections 9 to 11 agreed. Design accepted" }
  - { version: 1.1.0, date: 2026-11-30, change: "M0 to M5 built. As-built notes added to Section 11" }
  - { version: 1.2.0, date: 2026-11-30, change: "As built: lessons can have a length in drills" }
  - { version: 1.3.0, date: 2026-11-30, change: "Reset goes back to the start of the same drill and keeps playing; New drill renamed Next drill (FR-6, FR-10, Section 6.1)" }
  - { version: 1.4.0, date: 2026-11-30, change: "As built: an optional count-in on Start and on Reset while playing" }
  - { version: 1.5.0, date: 2026-11-30, change: "Count-in between drills (an option, on by default); the count-down beeps are now a Cues option, off by default (FR-30)" }
  - { version: 1.6.0, date: 2026-12-17, change: "As built: the band can stop for some bars (`rhythm.gap`); J1 uses it" }
  - { version: 1.7.0, date: 2026-12-17, change: "As built: J29 to J31, a stage on playing outside; a chord's own scale can start on another degree" }
  - { version: 1.8.0, date: 2027-01-01, change: "The app moved to `apps/drills`, beside the game in `apps/game` and shared code in `packages` (D-15); `main` protected" }
  - { version: 0.4.0, date: 2026-11-30, change: "Goals and requirements merged into Section 2, with requirements nested under each goal; new goal G-8 Musical context; later sections renumbered" }
  - { version: 0.4.1, date: 2026-11-30, change: "G-2 retired; FR-16 lookahead explained; control surface (FR-34) and lesson defaults (FR-33) added; Q-9 to Q-14 resolved" }
  - { version: 0.4.2, date: 2026-11-30, change: "Control surface panels arrangeable; presentations added (FR-35); Q-15 and Q-16 resolved" }
  - { version: 0.5.0, date: 2026-11-30, change: "Section 2 agreed (FR-35 has three presentations). First draft of Section 3" }
sections:                # todo | draft | agreed. Move on only once a section is agreed.
  context: agreed
  goals-and-requirements: agreed
  domain: agreed
  architecture: agreed
  modules: agreed
  flows: agreed
  data: agreed
  cross-cutting: agreed
  decisions: agreed
  risks: agreed
  plan: agreed
  review: todo
---

# Guitar Drills

<!-- One paragraph that someone could read alone: what this is, for whom, and the one idea that shapes the design. Write it last. -->

> [!NOTE]
> Not yet written. This summary comes last.

<details>
<summary><b>Contents</b></summary>

1. [Context and problem](#1-context-and-problem)
2. [Goals and requirements](#2-goals-and-requirements)
3. [Domain model](#3-domain-model)
4. [Architecture](#4-architecture)
5. [Package design](#5-package-design)
6. [Key flows](#6-key-flows)
7. [Data and state](#7-data-and-state)
8. [Cross-cutting concerns](#8-cross-cutting-concerns)
9. [Decisions](#9-decisions)
10. [Risks and open questions](#10-risks-and-open-questions)
11. [Delivery plan](#11-delivery-plan)
12. [Review](#12-review)
13. [Glossary and references](#13-glossary-and-references)

</details>

---

## 1. Context and problem

Musicians practising alone from method books waste effort choosing what to play, drift towards the familiar, and juggle tools that know nothing about the exercise. The core of Guitar Drills is for any instrument, with guitar as the first add-on.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

### 1.1 Problem statement

A musician practising alone from a method book has to keep making small choices about what to play: which key, which scale, and on some instruments which part of the instrument. Left to themselves, they pick the familiar ones, so practice gets narrow and uneven, and the hard keys stay hard.

Keeping time and hearing the harmony behind a scale means juggling a separate timer, metronome and backing track. None of these know about the exercise, so every change of exercise means resetting all three by hand.

Method books describe *kinds* of exercise but leave the specific instances to the student. Each book, and each instrument, has its own formats, so a tool built around one book or one instrument doesn't carry over to the next.

### 1.2 Users

| User | Situation | What they need | Priority |
|---|---|---|---|
| **Self-directed musician** (intermediate) | Practising alone at home, with the instrument in hand and a laptop, tablet or phone on a stand. Working through a method book. Practises in 20–60 minute sessions. Today: guitar, Goodrick's *The Advancing Guitarist*, moving towards jazz. | To be told what to play next, kept on the clock, and given a musical context. All of it hands-free once started. | Primary |
| **Lesson author** (the same person, wearing another hat) | Starting a new book, topic or instrument, and turning its exercises into drills. | To add lessons, and instrument-specific features, without touching the core. | Primary |
| Other self-learners | Visiting adithyab.in with no help setting anything up. | To understand it and start practising in under a minute. | Secondary |

Practice is fully self-directed. There is no teacher, class or shared workflow (Q-1, resolved).

### 1.3 Jobs to be done

**Core** jobs apply to any instrument. **Add-on** jobs belong to one instrument or to an optional feature, and plug into the core.

| ID | Scope | When… | I want to… | So I can… |
|---|---|---|---|---|
| J-1 | Core | I sit down to work on a lesson | be handed a specific exercise (e.g. a key and a scale, plus whatever the instrument or lesson adds) | play instead of deciding, and cover the ground evenly over time |
| J-2 | Core | I'm in the middle of an exercise | know how long is left, and get a warning before it changes | stay in flow without watching a clock |
| J-3 | Core | I'm playing through a scale | hear the harmony it implies (a drone or chords) over a groove | hear how each note sounds in context, and keep time |
| J-5 | Core | I'm following a book | pick its lesson and get exercises in that lesson's format | work through the book in order |
| J-6 | Core | I start a new book, topic or instrument (e.g. jazz ii–V–I's) | add its lessons, exercise formats and instrument features | make the tool grow with my study, not be replaced by it |
| J-7 | Core | I want to work on a weakness | pin some parts of the exercise (e.g. always B♭, or only Dorian) and randomise the rest | target practice without losing variety |
| J-4 | Add-on: guitar | I'm practising a guitar lesson | have the exercise say which strings and region of the neck to use, and see the notes on a fretboard | cover the whole neck, and find my way until I've learned it |
| J-8 | Add-on | I'm exploring an unusual note collection | change notes in a scale and be told what it's called | learn the vocabulary as I go |

### 1.4 Prior art

| Tool | Gets right | Falls short |
|---|---|---|
| The method book | Carefully sequenced exercise formats | Doesn't generate instances, keep time or play anything |
| Metronome and timer apps | Precise time, practice blocks | Know nothing about the exercise, and are silent about harmony |
| Backing-track apps (iReal Pro, YouTube vamps, a looper) | Real musical context, great feel | You choose and set up every track. They don't follow a random exercise or change key with it |
| Random key/scale generators | Remove the choosing | Cover keys only. Nothing instrument-specific, no timing, no backing |
| An earlier single-page prototype of this tool (guitar only) | Proved the core loop works: random drills, a timer, and a backing track that changes key on the bar line with the drill | Built around one book and one instrument, with guitar concepts and lessons hard-wired. Timer, drills and audio are tangled together, so each change risked breaking timing. There are no automated tests in the codebase |

### 1.5 Constraints

| Constraint | Why it holds |
|---|---|
| Runs in a web browser with nothing to install | It has to work on whatever device is on the music stand |
| Static hosting only (GitHub Pages, served at adithyab.in) | No server to pay for, run or secure |
| One part-time developer (working with Claude) | Simplicity and testability matter more than breadth |
| The musician's hands are on the instrument | Once started, nothing should need attention. Controls must be readable at a glance and usable by keyboard |
| All sound is generated in the browser | No sample licensing and a small download |
| Lessons come from copyrighted books | Describe exercises in our own words and cite the source. Never reproduce book text |

Working offline, or installing it as an app, would be welcome but isn't required. It goes in Section 2 as a *Could* (Q-2, resolved).

The name stays **Guitar Drills** for now, even though guitar is an add-on. Guitar is the first and main instrument (Q-3, resolved).

</details>

---

## 2. Goals and requirements

Seven goals: no deciding, one timeline, hands-free, grows by addition, safe to change, every output is a module, and musical context. Each goal has the requirements that make it true nested beneath it. One **controller**, set through its own **control surface** (compact, expanded or stage), outputs timestamped events slightly ahead of time. Output-only **modules** turn those events into sound and displays.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

Once a lesson is picked, the app runs the whole session hands-free, and it grows by addition. One **controller** takes every input and outputs a timed stream of events: drill, key, scale, notes, chords, genre, bars, beats and guitar details. Every display and sound is an output-only **module** that interprets that stream.

Each goal below says why it matters. The requirements under it are what make it true, and they are also how we'll check it. Requirement IDs are for tests and code reviews to cite; you never need them to read this page. Priorities use MoSCoW: **Must**, **Should**, **Could**.

### G-1 No deciding

From opening the app to playing a drill takes almost no effort.
*Serves: being handed an exercise when I sit down; following a book's lessons in order; pinning some parts to target a weakness.*

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| QR-13 | Time to play | Must | A returning user is playing within 2 actions and 10 seconds of opening the app. A new visitor is playing within 1 minute. |
| FR-1 | Lessons are loaded from curriculum data files and offered in a picker, grouped by book. | Must | Adding a lesson to a data file makes it appear in the picker with no other change. *Also helps G-5 Grows by addition.* |
| FR-11 | Drills are dealt from the lesson's format and the user's pools: at random, or in the pool's order where the lesson asks for it (for example round the cycle of 4ths). An unpinned part doesn't repeat in back-to-back drills if its pool has more than one option. | Must | In a seeded test, every dealt part comes from its pool, and no unpinned part repeats back-to-back. |
| FR-3 | The user can narrow or widen each pool within the lesson, for example which keys or which scale families. | Must | Changing a pool changes what later drills can contain, and only that. |
| FR-4 | The user can pin any part of the drill. A pinned part carries over to the next drill, and setting a part by hand pins it. | Must | With the key pinned to B♭, the next 20 drills are all in B♭ while the unpinned parts vary. |
| FR-20 | Settings and layout are remembered between visits on the same device. | Must | A reload restores the last lesson, pools, pins, musical time inputs, module settings and layout. |
| FR-21 | **Drill display module:** shows the current drill in words: the key, the scale, and any instrument details. | Must | Updates on every drill change. |
| QR-4 | Start-up and size | Must | Interactive in under 2 s on a mid-range phone over 4G. Under 200 KB gzipped. |
| QR-3 | Responsiveness | Must | A visible response within 100 ms of any input. |

~~**G-2 Even coverage**~~ is retired: it isn't an important goal. Its requirements (dealing from pools, pools and pins) moved under G-1 above, and the statistical spread test was dropped.

### G-3 One timeline

The timer, drill changes and backing stay in step, with nothing to reset by hand.
*Serves: hearing the harmony behind a scale; staying in flow mid-exercise.*

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| FR-13 | While musical time runs, a newly dealt drill takes effect on the next bar line. When chords are being output, a drill dealt because time is up waits for the end of the progression instead. A change made by hand (deal, setting a part, picking a lesson) still takes effect on the next bar line, and the new drill's progression starts from its first chord. Tempo, meter and genre changes take effect with the drill. | Must | In tests, every drill change lands exactly on a bar line. With chords on, changes from the timer land on a progression boundary. No user action is needed. |
| FR-7 | Rhythm is part of the drill: tempo (from a range), meter (2 to 15 beats a bar, grouped in 2s and 3s), genre and swing are each dealt from a pool, and each can be pinned, like the key or strings. | Must | Random values stay inside their ranges and pools. The minimum tempo can never exceed the maximum. |
| FR-16 | Musical events are sent a little ahead of the moment they happen (about 100 ms), each stamped with its exact time. Sound modules hand the sound to the audio clock to play at that time. Display modules hold the event until its moment comes. | Must | No musical event reaches a module after its time. A pause or stop takes effect within one lookahead window. |
| QR-1 | Timing accuracy | Must | In tests with a fake audio clock, every sound is under 1 ms from the beat grid (apart from deliberate looseness), and parts on the same step coincide to within 0.1 ms. |
| QR-2 | Timing robustness | Must | Events are scheduled at least 50 ms ahead. In a 10-minute run with UI activity, no event is late. |
| FR-39 | **Diagnostics module:** timing health (late ticks, how far ahead events arrive, output latency). Off by default. | Could | Shows the counts from a recorded session with deliberately late ticks. |

### G-4 Hands-free once started

A session runs on its own, and anything I might need is one glance or one keystroke away.
*Serves: staying in flow mid-exercise. Constraint: the hands are on the instrument.*

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| FR-6 | Drill timer controls: drill length (including no limit, counting up), start, pause and reset, and what happens when time is up (deal the next drill, or stop). Reset goes back to the start of the same drill, however often you press it (still playing if it was); Next drill moves on. | Must | Each control behaves as described, in tests with a fake clock. With "deal the next drill" on, a session of any length runs with no input. |
| FR-9 | Musical time can run always, run only while the drill timer runs, or be off. | Must | In "synced" mode, pausing the timer stops musical time, and resuming starts it again. |
| FR-14 | The next drill is announced shortly before time is up. | Must | An "up next" event arrives 10 seconds before the end of a timed drill. |
| FR-10 | Keyboard shortcuts: Space starts or pauses, R deals the next drill (the Next drill button), B turns musical time on or off. | Must | Each works whenever focus isn't in a text field. |
| FR-22 | **Timer display module:** time remaining, progress bar, session time, drills done, and up next. | Must | Readable at a glance at any supported size. |
| FR-23 | **Beat lights module:** the beat within the bar, with its groupings and the downbeat marked. | Must | Lights match the beat events, in any meter. |
| FR-30 | **Cues module:** a sound at each drill change, and, as an option (off by default), count-down beeps for the last 3 seconds. | Must | Can be switched off. |
| QR-5 | Scalable interface | Must | Usable from 360 px to 2560 px wide with no horizontal scrolling. A user scale control goes from 75% to 200%. |
| QR-6 | Accessibility | Must | Every control can be reached by keyboard and is labelled. WCAG 2.2 AA contrast in light and dark themes. |

### G-5 Grows by addition

New lessons, books and instruments are added, not edited in.
*Serves: following a book; adding a new book, topic or instrument.*

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| FR-2 | A lesson defines its drill format: which parts a drill has (for example key, scale, guitar strings, fret range), the pool each part is dealt from, and optionally a rotation of formats, one per drill. | Must | All six Goodrick lessons (1.1 to 1.6) are expressed as data only, including 1.6's rotation of formats. |
| FR-33 | A lesson can set the pools for the rhythm parts, for example a jazz lesson using swing at 140–180 bpm in 4/4, swing 0.67. The user can narrow or widen them, or pin them, like any other pool. | Should | Picking the lesson sets its rhythm pools. A user change after that sticks until another lesson is picked. |
| QR-9 | Extensibility | Must | A new lesson takes one data entry. A new instrument's details are added without editing the controller's core. Both are shown by a worked example in the docs. |

### G-6 Safe to change

One part-time developer can change it without fear of breaking timing or drills.
*Constraint: one part-time developer.*

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| QR-8 | Testability | Must | The controller and all pure logic run in Node, with an injected clock and random-number generator, with no browser or audio device. Every controller requirement has a test. Tests run on every push. |
| QR-10 | Resilience | Must | The app works, with its built-in settings, when storage is unavailable or holds data from an older version. Saved data carries a version number and is migrated. |

### G-7 Every output is a module

Every display and sound can be added, removed or rearranged without touching the controller or any other module. This is the goal we'll compromise on first if it costs too much (see the risk "full modularity takes longer than it saves" in Section 10). How the controller and modules work is decided in "A controller that transmits, and modules that listen", in Section 9.
*Serves: adding a new book, topic or instrument.*

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| FR-15 | The controller outputs a stream of typed events. Each event carries the time it takes effect: drill, key, scale and notes, chord, genre, tempo and meter, bar, beat, timer state and time remaining, up next, and instrument details (for guitar, strings and fret range). | Must | The event types are in Section 5.2. A recorded stream can be replayed into any module. |
| FR-34 | **Control surface:** the controller has its own UI for every input: the lesson, drill options, pools and pins, note edits, tempo, meter, genre, harmony and transport. It isn't a module: it writes to the controller, while modules only listen. Its panels use the same layout system as module panels: they can be shown, hidden, reordered and dragged. | Must | Every input in this section can be set from the control surface. Its panels follow the same layout rules as module panels. |
| FR-35 | The screen has several layouts of all its panels (controls and modules) to choose from, **compact** (only the essentials, such as transport, lesson and new drill), **expanded** (every input visible) and **stage** (everything hidden except start/pause and the next-drill key). | Should | Switching presentation keeps every setting. The choice survives a reload. |
| FR-36 | A module that gets a genre it doesn't know ignores it, and shows a warning icon. Tapping or hovering on the icon explains which genre it doesn't know. | Should | Sending an unknown genre leaves the module playing as before, with the warning showing. |
| FR-17 | A module is registered with a UI panel and optionally a sound part. It receives the event stream and owns its own settings (for example volume, mute, groove). It can't change the drill or the timeline, and can't reach other modules. | Must | A test module receives every event. A module that throws doesn't stop the others. Removing a module changes nothing else. |
| FR-18 | The user can show, hide and reorder module panels. | Must | The layout survives a reload. |
| FR-19 | The user can drag and drop panels into place. | Should | Dragging a panel moves it, and the layout survives a reload. If this proves too costly, FR-18 alone is the fallback. |
| QR-14 | Module extensibility | Must | A new module takes its own folder plus one registration line. This is shown by a worked example in the docs. |

### G-8 Musical context

I hear the harmony my scale implies over a groove, and I can see and name what I'm playing.
*Serves: hearing the harmony behind a scale; seeing the notes on the guitar; naming unusual scales.*

> [!NOTE]
> This goal is new. Restructuring the requirements showed that the backing and display modules had no goal to sit under.

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| FR-8 | Harmony comes from the lesson's drill format: the harmony pool (scales, chords or progressions) and what the backing plays (drone, chords, or chords over the drone). The user can change both. | Must | Changing the harmony changes the chord events from the next progression onwards. |
| FR-12 | A progression's chords are either derived from the drill's scale (including edited scales) or given by the lesson, each with its own length in beats and, where the lesson says so, its own scale. Every chord gets a name and a roman numeral. | Must | A ii–V–I in C Ionian gives Dm7, G7, Cmaj7. A pentatonic scale gives sensibly named chords. |
| FR-5 | **Control surface input (not a module):** the user can add or remove notes in the current scale, with the root fixed. The edited scale becomes the drill's scale, and the controller outputs it like any other. | Should | Removing a note removes it from the notes, chords and drone in the output events. |
| FR-24 | **Progression display module:** the progression's chords, with the current one highlighted. | Must | The highlight moves with the chord events. |
| FR-25 | **Drums module:** a groove for the genre, in any meter, with adjustable looseness and fills. | Must | Plays in every meter from 2 to 15. |
| FR-26 | **Drone module:** a pad on the drill's key and scale, weighted root first, then the 5th, then the 3rd, then the 7th. | Must | Changes on the drill-change event. |
| FR-27 | **Chords module:** comped chords that follow the progression, in a rhythm suited to the genre. Each new chord lands on the beat. | Must | Every chord change sounds on the downbeat of its bar. |
| FR-28 | **Bass module:** a bass line that follows the drums and the harmony. | Should | Its notes land with the kick drum. |
| FR-29 | **Click module:** a metronome at a chosen subdivision, optionally on 2 and 4 only. | Must | Follows the meter and its groupings. |
| FR-31 | **Fretboard module (guitar):** the scale's notes on the dealt strings and fret range. | Must | Matches the drill and its instrument details. |
| FR-37 | A drill can name **target notes**, such as the 3rds and 7ths of each chord. Modules may highlight them. | Should | The fretboard highlights the target notes of the current chord. |
| FR-38 | **Notation module:** the drill's notes on a staff, the way the fretboard module shows them on the neck. It listens to the same events. | Could | Shows the current scale, chord or progression on a staff with correct spelling and key signature. |
| FR-32 | **Scale naming module:** a name for the current, possibly edited, scale, with spelled notes and degrees. | Should | Common scales and modes get their usual names. |

### 2.9 Baseline qualities

These come from the constraints in Section 1 rather than from a goal.

| ID | Requirement | Priority | Acceptance |
|---|---|---|---|
| QR-7 | Browser support | Must | Current versions of Firefox, Chromium-based browsers (Chrome, Edge and others) and Safari (macOS and iOS). |
| QR-11 | Privacy | Must | No analytics, no tracking, and no network requests apart from loading the app. The app uses each device's system fonts (Q-62). |
| QR-12 | Offline use | Could | After the first visit, the app starts with the network off, and can be installed. |

### 2.10 Non-goals

| ID | Non-goal | Why | Never / not now |
|---|---|---|---|
| NG-1 | Teachers, classes, accounts, or sharing drills | Practice is fully self-directed | Not now |
| NG-2 | Listening to the player: pitch detection, scoring, feedback on mistakes | A different and much harder product. The app decides *what* to practise; the player judges how it went | Never |
| NG-3 | Recording, playback or looping the player | Dedicated loopers and recorders already do this well | Never |
| NG-4 | Realistic, human-sounding backing (samples, full arrangements) | Generated accompaniment that's good enough keeps the app small and licence-free | Never |
| NG-5 | Practice history and progress tracking | Not needed | Never |
| ~~NG-6~~ | ~~Showing notation, tab or book content~~ Split into NG-6a and NG-11 when the reading track was added | | |
| NG-6a | Reproducing book content (text, exercises, melodies, lyrics) | Copyright, and the book is already on the stand | Never |
| NG-11 | A **reading track**: a curriculum for learning to read sheet music, with reading drills (generated lines and rhythms) dealt by the app | Not a goal for this version. The design must leave room for it: a curriculum could deal reading drills and the controller could output the line as note events, all without changing the core. Showing notation itself isn't excluded: it is just another output module, like the fretboard (FR-38) | Not now |
| NG-7 | A server, sync across devices, or cloud storage | Static hosting only | Never |
| NG-8 | Offline use or installing as an app, as a requirement | Welcome but not core. It's a *Could* above | Not now |
| NG-9 | Shipping instruments other than guitar | The core is instrument-neutral, but only the guitar add-on is built | Not now |
| NG-10 | An in-app lesson editor | Data files are enough. An editor is a whole product of its own | Not now |

### 2.11 Open questions

All resolved.

Resolved:

| ID | Question | Answer |
|---|---|---|
| ~~Q-9~~ | ~~Are the first modules right?~~ | Yes |
| ~~Q-10~~ | ~~Bass: own module, or part of drone and chords?~~ | Its own module |
| ~~Q-11~~ | ~~Can a lesson set defaults for musical time and modules?~~ | Yes. Added as FR-33, under G-5 Grows by addition |
| ~~Q-12~~ | ~~Are the timing, size and scaling numbers right?~~ | Yes |
| ~~Q-13~~ | ~~Is "latest two versions of the main browsers" enough?~~ | Firefox, Chromium and Safari. QR-7 updated |
| ~~Q-14~~ | ~~Is G-8 Musical context, and the split of requirements between goals, right?~~ | Yes |
| ~~Q-15~~ | ~~Should the control surface's panels be arrangeable like module panels?~~ | Yes. Added to FR-34 |
| ~~Q-16~~ | ~~Keep the drill display module as well as the drill in the control surface?~~ | Yes, keep both |
| ~~Q-17~~ | ~~Which control surface presentations?~~ | All three: compact, expanded and stage. Added to FR-35 |

</details>

---

## 3. Domain model

A **curriculum** of lessons gives a **drill format**: a pool for each part. Each **drill** deals one value per part: its **harmony** (a scale, chord, progression or tune, always in a key, which can change partway), its **target notes**, its **rhythm** (tempo, meter, genre, swing) and, for guitar, a **voicing**, **strings** and **frets**. Pools can be random or ordered, and any part can be pinned. Notes, chords (each with a length in beats) and targets are worked out from the harmony. Tested against three curricula: *The Advancing Guitarist*, and jazz and neo-soul tracks from research.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

The domain has two halves. A **curriculum** of lessons says what *kind* of exercise to deal, and each **drill** is one dealt instance: a key, a harmony (a scale, a chord or a progression), the notes to aim for, and for guitar a voicing, strings and a fret range. **Musical time** (tempo, meter, swing, bars and beats) and **practice time** (the drill timer and the session) run alongside. These names are the code's names. The concepts marked *(research)* came from the jazz, neo-soul and reading research (see the report linked in Section 13).

Two small diagrams. In both, an arrow **A → B** means "A is used to make B", and everything flows top to bottom.

**How a drill is made.** A lesson says what to pick from. At the moment of dealing (the circle), one value is picked from each pool, unless you've pinned it. The dealing happens when the drill timer runs out, and the new drill starts on the next bar line.

```mermaid
flowchart TD
  curriculum["Curriculum"] --> lesson["Lesson"]
  lesson --> format["Drill format:<br/>a pool for each part,<br/>including rhythm"]
  yours["Your changes:<br/>narrowed pools, pins"] --> deal(("deal"))
  format --> deal
  timer["Drill timer runs out"] --> deal
  deal -->|"starts on the next bar line"| drill["Drill"]
```

**What a drill contains, and what's worked out from it.** The drill holds one value per part. The notes, chords and targets are then worked out from the harmony and its key, and that's what the modules display and play.

```mermaid
flowchart TD
  drill["Drill"] --> subject["Harmony, in a key:<br/>a scale, a chord or a progression"]
  drill --> rhythm["Rhythm:<br/>tempo, meter, genre, swing"]
  drill --> guitar["Guitar: strings and frets"]
  subject --> notes["Notes, spelled"]
  subject --> chords["Chords, each with a length in beats"]
  chords --> targets["Target notes,<br/>per chord"]
  chords --> voicing["Voicings"]
  voicing -->|"placed on"| guitar
```

**Example, lesson 1.1:**
1. The lesson's drill format says: harmony from "the 7 modes of C major, in order"; strings from "any one of the six"; frets "whole neck". It sets no rhythm pools, so your own are used: say tempo 70–120 and genre rock or funk.
2. The timer runs out, so the controller deals. The next mode is D Dorian (which brings the key D); string 3, 92 bpm and funk are picked at random.
3. The drill starts on the next bar line: *D Dorian, string 3, whole neck, funk at 92 bpm in 4/4*.
4. From it, the notes D E F G A B C are worked out, spelled. The drums play a funk groove at 92 bpm, the drone module plays D Dorian, and the fretboard shows the notes on string 3.

### 3.1 Practice content

| Concept | Meaning | Example |
|---|---|---|
| **Curriculum** | A book or topic, such as *The Advancing Guitarist*. Has a title, an author or source, and its lessons in order. **Always:** Lesson order is the book's order. Text is our own words, with the source cited. | *The Advancing Guitarist* (Mick Goodrick), with lessons 1.1 to 1.6 |
| **Lesson** | One exercise type from a curriculum, such as "1.2 Two adjacent strings". Has a title, a short description, and one or more drill formats. **Always:** At least one drill format. If it has several, one is picked per drill (a *rotation*, like Goodrick 1.6). | 1.2 "Two adjacent strings: movable mini positions" |
| **Drill format** | The recipe for dealing a drill: which parts it has, the pool for each part, and what the backing plays (drone, chords, or chords over the drone). **Always:** Every part has a non-empty pool. | Two neighbouring strings, any key, a major-scale mode, the whole neck, drone only |
| **Part** | One dealt aspect of a drill: the harmony (with its key), target notes, a rhythm part (tempo, meter, genre, swing), or an instrument detail such as strings or fret range. A part can have sub-parts that are dealt and pinned separately, such as the harmony's key. **Always:** Each part or sub-part is either *pinned* (kept from the last drill) or *random* (dealt fresh). | The harmony's key; the harmony's scale; tempo; genre; strings; fret range |
| **Pool** | The options a part can be dealt from: the lesson's pool, narrowed or widened by the user, and the **order** it's dealt in. *(research)* A harmony pool can be "the modes of one scale", which replaces a separate parent-scale part (Q-40).. **Always:** Never empty. When the user narrows it to nothing, the lesson's own pool is used. An ordered pool carries on from where the last drill left off. An order can repeat each value for several drills ("2 passes per key"). | Keys: all 12, at random. Keys round the cycle of 4ths from a random start: C, F, B♭ … Keys shuffled, each once before any repeats. Harmonies: the 7 modes of C major, in order (C Ionian, D Dorian … B Locrian) |
| **Rhythm** | The rhythm parts of a drill: tempo, meter, genre and swing. Each is dealt from a pool and can be pinned, exactly like the key or the strings, and the lesson sets their pools. Harmony is separate: it's the harmony. **Always:** Rhythm changes land with the drill, on a bar line. | A jazz lesson's rhythm pools: tempo 140–180, meter 4/4, genre swing, swing 0.67. Dealt: swing at 152 bpm in 4/4 |
| **Pass plan** | *(research)* What the backing does on each pass through a progression: a count-in, which backing parts play, and any section to loop. **Always:** Changes between passes land on bar lines. Muting a part never changes the timeline. | Count in 1 bar. Pass 1: full band. Pass 2: drums only, so you comp. Or: band plays 2 bars, rests 2 bars for your reply |
| **Drill** | One dealt exercise: a harmony (a scale, a chord or a progression, always in a key), target notes, its rhythm (tempo, meter, genre, swing), and any instrument details such as a voicing, strings and frets. **Always:** Every random part comes from its pool. An unpinned part doesn't repeat in back-to-back drills if its pool has more than one option. | E♭ Lydian, strings 2 + 3, whole neck, rock at 96 bpm in 4/4. Or: ii–V–I in F, landing on the 3rd of each chord, strings 2–4 |

### 3.2 Pitch and harmony

| Concept | Meaning | Example |
|---|---|---|
| **Harmony** | What a drill is about, always in a key: a scale (D Dorian), a chord (B♭m7) or a progression or tune (ii–V–I in F, "Blue Bossa" in C minor). Its key and its material (which scale, chord quality or progression) are dealt as two sub-parts, so either can be pinned: pin the key to B♭ and let the scale vary, or the other way round. **Always:** The harmony is never without a key. Transposing the harmony moves everything in it, including any key changes inside it. | D Dorian. B♭m7. ii–V–I in F |
| **Key** | The tonic of a harmony: the note it's built on, such as D in D Dorian. A progression or tune can **change key partway**: each stretch names its key relative to the harmony's starting key, and its chords are written relative to that stretch's key. **Always:** One of the 12 pitch classes, spelled with the fewest accidentals for its scale. When the harmony is dealt from "the modes of one scale", the key comes with the mode (D Dorian brings D). | D, in D Dorian. "Blue Bossa" in C minor: bars 9–12 change to ♭II major, so ii–V–I there is E♭m7, A♭7, D♭maj7 |
| **Scale** | A root plus a set of intervals, with a name. Named scales include the modes of major, melodic minor and harmonic minor, the pentatonics and blues, and *(research)* the bebop, 6th-diminished, altered, diminished and whole-tone scales. A scale can be rooted on a different note from the chord it's played over. Or it's an *edited* scale. **Always:** Always contains its root. Notes are spelled with one letter per degree where possible. An edited scale is named by its nearest named scale plus its alterations, or "custom scale". | D Dorian: D E F G A B C. A minor pentatonic played over Cmaj7 (rooted on the 6th). Edited with a ♯4, D Dorian is named "Dorian ♯4" |
| **Note** | A note of the scale: its spelled name (such as F♯) and its degree (such as ♯4). **Always:** Spelling and degree agree with the scale. *(research)* Every note is stored as a letter plus an accidental, never just a pitch number, so G♭ and F♯ stay distinct in every key. | In A Mixolydian, G is the ♭7 |
| **Chord** | A chord with a root, a quality and a length in beats. Its symbol can carry *(research)* extensions (9, 11, 13), alterations (♭9, ♯9, ♯11, ♭13), sus, add9, 6, a slash bass, or be "no chord". It's either built from the drill's scale or given by the lesson, and a given chord can carry its own scale. **Always:** A built chord uses only scale notes, so it changes when the scale is edited. A given chord has a scale only if the lesson names one; there is no fallback. | Dm7, 4 beats. G7♭9, 4 beats, with Phrygian dominant. C/E. N.C. for 2 beats |
| **Chord function** | *(research)* A chord written relative to the key it sits in (the harmony's key, or a key change inside it) as a Roman numeral, so a progression works in any key. It can be altered or come from outside the scale: secondary dominants, borrowed chords, tritone substitutes. **Always:** Turns into a concrete, correctly spelled chord when the harmony's key is dealt. | ii7, V7, Imaj7. V7/ii (A7 in C). iv borrowed from minor (Fm6 in C). ♭II7 |
| **Progression** | A harmony: a sequence of chord functions (or chords built from the scale), each with a length in beats, in a key that can change partway. **Always:** Chord lengths add up to whole bars. A drill change waits for the progression to finish. | ii–V–I: ii7 (4 beats), V7 (4), Imaj7 (8). In F: Gm7, C7, Fmaj7. ii–V–I's moving down in whole steps: one progression with a key change every 2 bars |
| **Harmonic rhythm** | *(research)* A multiplier on chord lengths, so the same progression can get faster without being rewritten. **Always:** Every chord still lasts a whole number of beats. | ii–V–I at 2 bars per chord, then 1 bar, then 2 beats |
| **Tune** | A whole chart to play over, chorus after chorus: its sections (A, B …), repeats and endings, its chord functions with their lengths in beats, its original key and its feel. A section can change the feel or meter (a 2-feel first chorus). We enter only the chords, never the melody or lyrics. **Always:** the chord lengths in each section add up to whole bars. A tune drill ends at the end of a chorus. | "Autumn Leaves": 32 bars, A A B C, in G minor, medium swing |
| **Drone** | The sustained harmony of the drill: the root, 5th, 3rd and 7th of the scale. **Always:** The root is loudest, then the 5th, then the 3rd, then the 7th. | In D Dorian: D loudest, then A, then F, then C |
| **Target notes** | *(research)* The notes to aim for, named relative to the chord that's sounding, and where to land them in the bar. A **guide-tone** mode picks whichever 3rd or 7th of the next chord is nearest. **Always:** Re-evaluated at every chord change, so they follow the progression. | "The 3rd of each chord, on beat 1." "Guide tones through a ii–V–I." "The ♭9 of the V" |
| **Approach** | *(research)* How to reach a target note: chromatically from below or above, from the scale note above, by two chromatic notes, or by an enclosure (above, then below). **Always:** Always attached to a target note. | "The 3rd of each chord, approached from a half step below" |
| **Voicing** | *(research)* How a chord's notes are stacked: the spacing family (triad, shell, closed, drop-2, drop-3, quartal, rootless, extended shape), the inversion, and the top note. Separate from where it sits on the instrument. **Always:** Uses only notes of its chord. The same voicing can be placed on different string sets. | Cmaj7, drop-2, second inversion, 7th on top. A shell (root, 3rd, 7th) |
| **Texture** | *(research)* What you play at once: a single line, octaves, double stops (two notes a 3rd, 4th or 6th apart), or chords. **Always:** A double stop's two notes both belong to the scale. | Double stops in 3rds through the key of A |
| **Ornament** | *(research)* A decoration of a held chord shape: hammer-on, pull-off, slide, flutter, with the degree it moves from and to and where in the bar. **Always:** Starts and ends on notes that fit the held chord. | Inside an Amaj7 shape, hammer from the 6th to the 7th on beat 2 |

### 3.3 Musical time

| Concept | Meaning | Example |
|---|---|---|
| **Tempo** | Beats per minute. A rhythm part, dealt from a range or pinned. **Always:** 30 to 260 bpm. The minimum never exceeds the maximum. | 80 bpm fixed, or random between 70 and 120 |
| **Meter** | Beats per bar, and how they group. **Always:** 2 to 15 beats. The groups are 2s and 3s, and they add up to the beats (for example 7 = 2+2+3). | 4 = 2+2. 7 = 2+2+3. 11 = 2+2+2+3+2 |
| **Bar** and **beat** | Positions in musical time. Every musical length is counted in beats. **Always:** Drill, tempo, meter and genre changes happen only on a bar line. Chord changes happen on a beat. | Bar 3, beat 1: where a new drill lands |
| **Genre** | A style name: rock, half-time, funk, bossa nova, swing or none. The controller only names it. Each module decides what it means. **Always:** Comes from a fixed list. A module that doesn't know a genre ignores it and shows a warning. | "funk": the drums play a 16th-note groove, and the chords play short stabs |
| **Swing** | How unevenly each pair of 8ths (or 16ths) is split. 0.5 is straight, 0.67 is triplet swing, and up to about 0.78 suits a slow ballad. It can be set to follow the tempo, heavier when slow and lighter when fast, as measured in jazz drummers. A rhythm part, dealt from a pool or pinned. **Always:** Between 0.5 and 0.8. The controller outputs one swing value; each module applies it, and may add its own per-instrument timing (for example a late hi-hat), as a module setting. | Medium swing: 0.67 on 8ths. Laid-back neo-soul: 0.56 on 16ths |
| **Comping rhythm** | *(research)* A rhythm for chords, as onsets in the bar, with an articulation for each hit: push (anticipate), shot (short), hold, or rest. Used both as a prompt for what you play and by the chords module. **Always:** Onsets fall inside the bar. A push can cross into the bar line it anticipates. | Four to the bar. The Charleston (beat 1 and the "and" of 2). Short stabs on the kick |

### 3.4 Practice time

| Concept | Meaning | Example |
|---|---|---|
| **Drill timer** | Counts down a drill's length (or counts up with no limit). For a tune, the length can be a number of choruses instead of minutes, and a timed tune drill always finishes the chorus it's in. States: idle, running, paused, done. **Always:** Only one drill is current. When time is up it either deals the next drill or stops. When musical time is running, the new drill takes effect on the next bar line, or at the end of the progression. | 2:00 counting down; or 0:00 counting up with no limit |
| **Up next** | The drill that will follow, announced shortly before time is up. **Always:** Becomes the current drill unchanged, unless the user deals another one by hand first. | "Up next: A♭ Phrygian, string 5", 10 seconds before time is up |
| **Practice session** | From opening the app to closing it: total time played and drills done. **Always:** Not kept after the app is closed (no practice history). | 34 minutes, 12 drills |

### 3.5 Guitar add-on

| Concept | Meaning | Example |
|---|---|---|
| **Strings** | The strings a drill is played on, numbered 1 (high E) to 6 (low E): a pool, or *(research)* an exact **string set** a voicing or double stop is placed on, with skips allowed. **Always:** At least one string. Neighbouring strings only, if the format says so. A voicing's notes each sit on their own string of the set. | String 3. Strings 2 + 3. The set 4-3-2-1 for drop-2. The set 6-x-4-3-2 for drop-3 |
| **Fret range** | The region of the neck: a window such as frets 5–9, or the whole neck. *(research)* A window can carry a label: a position number or a CAGED shape. **Always:** From ≤ to, within 0 to 15. A window has the size the format asks for. | Frets 5–9. The whole neck. The open position, frets 0–4. Position 5 (C shape) |

### 3.6 Worked examples

Two curricula written out with the concepts above. They test whether the model can express real lessons. Where it can't, the gap is listed at the end and becomes an open question.

All three curricula use the same table: one column per lesson, and one row per part of a drill format. Each row is a part of the drill, and each cell says what that part is dealt from in that lesson. The last row shows **one possible drill**, made by picking one value at random from each pool in that lesson's column. For example, in 1.1 the controller picked the 2nd mode of C major (D Dorian) and string 3. The next drill would pick again.

The **harmony** is what the drill is about: its **key**, and **what** is played in that key (a scale, a chord or a progression), and **backing plays** is what the backing does with it: a drone, chords, chords over a drone, or only some parts (such as bass and drums). **Target notes** are the notes to aim for. The **Guitar** rows belong to the guitar add-on; another instrument would bring its own rows there. "None" means the lesson doesn't use that part.

#### Curriculum 1: *The Advancing Guitarist* (Mick Goodrick), lessons 1.1 to 1.6

| Part | 1.1 Playing up and down a single string | 1.1a Single string, all keys | 1.2 Two adjacent strings: movable mini positions | 1.2a Two adjacent strings, all keys | 1.3 Poor man's guide to counterpoint | 1.4 The open position | 1.5 Position playing | 1.6 Combination playing |
|---|---|---|---|---|---|---|---|---|
| **What you practise** | Play each mode of C major up and down one string, along the whole neck | As 1.1, in any key | Find small fingerings for each mode of C major on a pair of strings, and move them along the neck | As 1.2, in any key | Treat two strings as two voices: hold or repeat a note on one while the other moves | Play the mode across all six strings, using open strings wherever the scale allows | Stay inside one 5-fret position across all six strings | Start in the dealt format, then move freely between single strings, pairs and positions |
| **Harmony: key** | Follows from the mode (C, D, E … B) | All 12 keys | Follows from the mode (C, D, E … B) | All 12 keys | All 12 keys | All 12 keys | All 12 keys | All 12 keys |
| **Harmony: what** | The 7 modes of C major, in order (C Ionian, D Dorian … B Locrian), one per drill | Scales: the 7 major-scale modes | The 7 modes of C major, in order, one per drill | Scales: the 7 major-scale modes | Scales: the 7 major-scale modes | Scales: the 7 major-scale modes | Scales: the 7 major-scale modes | Scales: the 7 major-scale modes |
| **Backing plays** | As you set it | As you set it | As you set it | As you set it | As you set it | As you set it | As you set it | As you set it |
| **Target notes** | None | None | None | None | None | None | None | None |
| **Voicing / texture** | Single line | Single line | Single line | Single line | Single line | Single line | Single line | Single line |
| **Guitar: strings** | Any one of the six strings | Any one of the six strings | Any two neighbouring strings (1+2, 2+3, 3+4, 4+5 or 5+6) | Any two neighbouring strings | Any two strings (15 possible pairs) | All six strings | All six strings | Each drill first picks one of three formats (1.1a's, 1.2a's or 1.5's), and uses that format's strings |
| **Guitar: frets** | Whole neck only | Whole neck only | Whole neck only | Whole neck only | Whole neck only | Frets 0–4 only | Any 5-fret window, from frets 1–5 up to 8–12 | That format's frets |
| **Rhythm** | Your pools | Your pools | Your pools | Your pools | Your pools | Your pools | Your pools | Your pools |
| **One possible drill** | D Dorian (the 2nd mode of C major), string 3, whole neck | G Mixolydian, string 4, whole neck | E Phrygian (the 3rd mode of C major), strings 2 + 3, whole neck | E♭ Lydian, strings 3 + 4, whole neck | A Aeolian, strings 1 + 4, whole neck | E Phrygian, all six strings, frets 0–4 | B♭ Dorian, all six strings, frets 6–10 | D Ionian, format 1.1a: string 5, whole neck |

In every lesson you can narrow the pools (for example, only the flat keys) or add more scales to the harmony, such as the melodic and harmonic minor modes. "As you set it" and "Your pools" mean the lesson sets nothing for that part, so your own settings and pools are used.

Lessons 1.1 and 1.2 work through the modes of the C diatonic scale, as the book asks: the harmony pool is "the 7 modes of C major", and each drill deals the next one, so the tonic moves (C Ionian, D Dorian, E Phrygian …). Lessons 1.1a and 1.2a are our own variants of the same formats in all 12 keys. Lessons 1.3 to 1.6 use all 12 keys.

**Fit:** all eight lessons fit the model. Lessons 1.1 and 1.2 use an ordered harmony pool (the modes of C major), and 1.6 uses the rotation of formats.

#### Curriculum 2: Jazz (from the research)

This replaces my earlier "Jazz foundations" lessons (Q-35). A 28-lesson track in 7 stages, synthesised from Aebersold, Berklee, Levine and the jazz guitar methods. The full track is in the research report; the lessons below are one from each stage, chosen to test every new concept. Swing values follow the research: heavier when slow, lighter when fast.

| Part | J2 Blues scale and major pentatonic | J7 Diatonic 7th arpeggios | J10 Guide-tone lines | J16 Enclosures | J18 Drop-2 inversions | J21 Jazz blues form | J25 Altered dominants |
|---|---|---|---|---|---|---|---|
| **What you practise** | Blues and pentatonic lines over a 12-bar blues | Arpeggiate each chord of the key in one position | Play only 3rds and 7ths, moving by the nearest step | Approach chord tones by enclosure, then double chromatic | Play a chord's four drop-2 inversions on one string set | Solo and comp through several choruses of a jazz blues | Altered, half-whole diminished and whole-tone colours on V, resolving to I |
| **Harmony: key** | C, F, B♭ in order, then random from that pool | All 12, cycle of 4ths | All 12, cycle of 4ths | All 12, shuffled without repeats | All 12, shuffled without repeats | F and B♭, then all 12 | All 12, random |
| **Harmony: what** | 12-bar dominant blues, 1 bar per chord | Chords I to vii built from the key's scale, 1 bar each | ii–V–I major, 2 bars per chord, then 1 bar (harmonic rhythm) | ii–V–I major and minor | One chord quality at a time: maj7, m7, 7, m7♭5 | Jazz blues with ii–V substitutions and a turnaround; then a minor blues | V7alt to I, and its tritone substitute |
| **Backing plays** | Chords | Chords | Bass and drums only, so the guide tones are heard | Chords | Bass only | Chords; 2-feel in the first chorus, 4-feel after | Chords |
| **Target notes** | Root, and the ♭3 bending to the 3 on the I chord | 1, 3, 5, 7 of each chord, starting tone rotating | Guide tones, landing on beat 1 | 3rd, then 7th, each reached by an enclosure | A named top note, e.g. "the 7th on top" | Guide tones through the form | ♭9, ♯9 or ♭13 on the V; the 3rd on the I |
| **Voicing / texture** | Single line | Single line | Single line | Single line | Drop-2, any of 4 inversions | Single line, then shells for a comping pass | Single line |
| **Guitar: strings** | All six strings | All six strings | Strings 2, 3 and 4 | High strings only on the second pass | String set 4-3-2-1, then 5-4-3-2, then 6-5-4-3 | All six strings | All six strings |
| **Guitar: frets** | One 5-fret position | Position windows 1–5, labelled by CAGED shape | Any 5-fret window | One position | Whole neck | Two positions | One position |
| **Rhythm** | Swing, medium, 4/4, swing 0.67 on 8ths | Swing, 120 bpm, 4/4, swing 0.67 on 8ths | Swing, 100 bpm, 4/4, swing 0.67 on 8ths | Swing, 140 bpm, 4/4, swing 0.65 on 8ths | None (drone) | Swing, 150 bpm, 4/4, swing 0.66 on 8ths | Swing, 160 bpm, 4/4, swing 0.62 on 8ths |
| **One possible drill** | 12-bar blues in F, frets 5–9 | B♭: B♭maj7, Cm7, Dm7 … in position 3 (C shape) | In E♭: Fm7, B♭7, E♭maj7; frets 3–7 | In A minor: Bm7♭5, E7♭9, Am6; enclose the 3rds | G7, drop-2, 3rd on top, on strings 4-3-2-1 | Jazz blues in B♭, 4 choruses | In D♭: A♭7alt with the altered scale, to D♭maj7 |

The first tunes for the jazz track are a jazz blues, a minor blues, "Autumn Leaves", "Blue Bossa", "Summertime", "Satin Doll", a modal AABA tune ("So What"-type form) and rhythm changes. We enter their chord changes ourselves.

#### Curriculum 3: Neo-soul (from the research)

An 18-lesson track in 5 stages, following the order shared by Pickup Music, *The Neo-Soul Guitar Book* and others: feel and chord shapes first, then ornaments, double stops, progression vocabulary and gospel colours. One lesson from each stage is below. The neo-soul swing values are estimates to tune by ear; no source measured them.

| Part | N1 Feel-only stabs | N3 Ornaments on a held shape | N8 Double stops in 3rds | N10 Progressions in all keys | N14 Gospel passing chords |
|---|---|---|---|---|---|
| **What you practise** | Short chord stabs locked to the kick, nothing else | Decorate one held chord shape with hammer-ons and slides | Run diatonic 3rds through the key over a two-chord vamp | Play one of ten classic neo-soul loops in every key | Move between chords through passing chords |
| **Harmony: key** | A, fixed | A, D or E, random | All 12, cycle of 4ths | All 12, cycle of 4ths, 2 passes per key | All 12 |
| **Harmony: what** | One maj9 chord, 2-bar loop | One chord per loop (maj7 or m7), 2 bars | I–IV vamp, 2 bars each | A pool of key-relative loops (I–vi–IV–V, ii–V–I, iii–vi–ii–V, vi–IV–I–V …), one picked per drill | I–IV with a diminished passing chord, a half-diminished approach and a tritone-sub dominant before I |
| **Backing plays** | Drums and bass | Drums, bass and pad | Drums and bass | Chords | Chords |
| **Target notes** | None (rhythm only) | None | The pair whose lower note is the chord's 3rd, on the change | The 7th of each chord on top | The 3rd of I on top, after each passing chord |
| **Voicing / texture** | A 3- or 4-note maj9 shape; comping rhythm: stabs on the kick | A held maj7 shape with an ornament: hammer from the 6th to the 7th on beat 2 | Double stops in 3rds | Extended voicings, varied on repeats | Rootless dim7 and sus voicings |
| **Guitar: strings** | String set 4-3-2-1 | String set 4-3-2-1 | String pair 2-3, then 3-4, then 1-2 | One string set per pass | String set 4-3-2-1 |
| **Guitar: frets** | Frets 2–6 | One 5-fret window | Whole neck | Whole neck | Whole neck |
| **Rhythm** | Neo-soul, 85 bpm, 4/4, swing 0.56 on 16ths | Neo-soul, 80 bpm, 4/4, swing 0.56 on 16ths | Neo-soul, 90 bpm, 4/4, swing 0.56 on 16ths | Neo-soul, 85 bpm, 4/4, swing 0.56 on 16ths | Neo-soul, 75 bpm, 4/4, swing 0.58 on 16ths (or 6/8) |
| **One possible drill** | Amaj9 stabs on strings 4-3-2-1 | Dmaj7 on strings 4-3-2-1, hammer 6 to 7 | E major 3rds on strings 2-3 over Emaj7 to Amaj7 | In G: Em9, Cmaj9, Gmaj9, D9 on strings 4-3-2-1 | In F: Fmaj7, B♭maj7, B°7, Fmaj7/C |

**Fit:** with the research concepts added above, every lesson in all three curricula fits. A few things the research found can wait, because no early lesson needs them:

| Concept | Needed by | Why it can wait |
|---|---|---|
| Tempo ladder (raise the tempo each pass) | Some later jazz lessons | Setting the tempo by hand works first |
| Voice-leading rules and cycle generators | Drop-2 ii–V–I's, Goodrick-style cycles | Progressions can be written out at first |
| Substitution rules (tritone sub, backdoor …) | Late jazz and gospel lessons | Substituted progressions can be stored as written |
| Sections with their own feel or meter | Tunes (Q-32) | Comes with tune forms |
| Ending at the end of a form, not mid-chorus | Tunes (Q-33) | Comes with tune forms |
| Teacher "lenses" and lineage tags | Optional lessons (Barry Harris, Galper, Bergonzi …) | They're labels, not behaviour |
| Phrase constraints (motif length, start on an upbeat) | A few lessons | A text prompt in the lesson covers it |
| Per-instrument timing (late hats, early snare) | All neo-soul lessons | Not a domain concept: it's each module's own setting, applied on top of the swing value (D-1) |

### 3.7 Open questions

All resolved.

Resolved:

| ID | Question | Answer |
|---|---|---|
| ~~Q-18~~ | ~~Can a chord last more or less than a bar?~~ | Yes. Every musical length is counted in beats |
| ~~Q-19~~ | ~~Is the key the tonic or the parent major key?~~ | The tonic. A parent scale is a separate, optional part (Q-27) |
| ~~Q-20~~ | ~~Fixed genre list, or can curricula add genres?~~ | Fixed. A module that doesn't know a genre ignores it and shows a warning (FR-36) |
| ~~Q-21~~ | ~~Guitar limits: 6 strings, standard tuning, frets 0–15?~~ | Yes, kept in the guitar add-on |
| ~~Q-22~~ | ~~Can a drill's subject be a chord or a progression?~~ | Yes |
| ~~Q-23~~ | ~~Can each chord carry its own scale?~~ | Yes, and with no fallback unless the lesson says so |
| ~~Q-24~~ | ~~Can a pool deal in order?~~ | Yes |
| ~~Q-25~~ | ~~Can a drill name target notes?~~ | Yes (FR-37) |
| ~~Q-26~~ | ~~Is the jazz curriculum right as a first version?~~ | Not yet: it needs to cover playing over a whole standard. J.7 added; see Q-32 to Q-35 |
| ~~Q-27~~ | ~~How to deal "all the modes of C diatonic"?~~ | A parent scale part (C major, pinned) with the mode dealt within it. Later simplified by Q-40 |
| ~~Q-28~~ | ~~One mode per drill, or all seven in one drill?~~ | One mode per drill. The order is Q-30 |
| ~~Q-29~~ | ~~Should the rhythm preset be rhythm only?~~ | Yes. Rhythm and harmony are separate parts |
| ~~Q-30~~ | ~~Lesson 1.1: modes in order, or shuffled?~~ | In order |
| ~~Q-31~~ | ~~Do lessons 1.2 to 1.6 also use the modes of C diatonic?~~ | 1.1 and 1.2 use C diatonic. New variants 1.1a and 1.2a use all 12 keys. 1.3 onwards use all 12 keys |
| ~~Q-32~~ | ~~Should a tune be a full chart with sections, repeats, endings and per-section feel?~~ | Yes. Added as the Tune concept |
| ~~Q-33~~ | ~~Tunes measured in choruses, ending at the end of a chorus?~~ | Yes |
| ~~Q-34~~ | ~~Which first tunes?~~ | Jazz blues, minor blues, Autumn Leaves, Blue Bossa, Summertime, Satin Doll, a So What-type modal tune, rhythm changes |
| ~~Q-35~~ | ~~Research tracks replace "Jazz foundations"?~~ | Yes |
| ~~Q-36~~ | ~~Swing as 0.5–0.8 on 8ths or 16ths, optionally following tempo?~~ | Yes |
| ~~Q-37~~ | ~~Per-instrument timing in module settings?~~ | Yes |
| ~~Q-38~~ | ~~All research concepts in the model from the start?~~ | Yes |
| ~~Q-39~~ | ~~Lesson 1.2: modes of C major in order?~~ | Yes |
| ~~Q-40~~ | ~~Should the parent scale become a kind of subject pool?~~ | Yes. "The modes of one scale" is now a kind of subject pool, and the separate parent-scale part is gone |
| ~~Q-41~~ | ~~Should tempo, meter, genre and swing become drill parts, replacing the rhythm preset?~~ | Yes. "Rhythm" is now part of the drill, with pools and pins |
| ~~Q-42~~ | ~~Should progressions support key changes, and how?~~ | The key is part of the harmony. A progression or tune can change key partway, each stretch written relative to the subject's key |

</details>

---

## 4. Architecture

A pure **controller** sits at the centre, and everything else is a plug-in in two mirrored pairs: controls and modules (inputs and outputs), and curricula and instrument add-ons (what and where). Packages form three rings, with dependencies pointing inwards: shell, then plug-ins, then the core (controller, events, model, theory).

<details>
<summary><b>✅ Agreed</b> · show section</summary>

Guitar Drills is a static web app that runs entirely in the browser. At its centre is the **controller**: a plain program with no screen or sound of its own. Everything else is a **plug-in**, and the plug-ins come in two mirrored pairs:

- **Inputs and outputs.** **Controls** are input panels that write to the controller. **Modules** are output panels (and sounds) that listen to it. They have the same shape, and the same layout system arranges both.
- **What and where.** **Curricula** say *what* to deal (the harmony, rhythm and targets). **Instrument add-ons** say *where* on the instrument (for guitar, strings and frets). Both feed the controller.

A thin **shell** wires everything together in the browser. The music theory everything relies on is a separate, pure library.

> [!NOTE]
> A naming clash to avoid: in this doc, **module** means an output module (Section 2, G-7), such as the drums or the fretboard. The parts of the code described in this section are called **packages**.

### 4.1 System context

The app talks to very little: the musician, the browser's audio output and storage, and the static host that serves it. There is no server of ours (NG-7).

```mermaid
flowchart LR
  musician(["Musician"]) -->|"keyboard, mouse, touch"| app["Guitar Drills<br/>(in the browser)"]
  app -->|"screen"| musician
  app -->|"sound"| speakers(["Speakers or headphones"])
  host["GitHub Pages<br/>(adithyab.in)"] -->|"serves the app once"| app
  app <-->|"settings and layout"| storage[("Browser storage")]
```

### 4.2 How it runs

What happens while you practise. An arrow **A → B** means "A sends to B".

```mermaid
flowchart LR
  curricula["Curricula<br/>(what)"] -->|"lessons"| controller
  instruments["Instrument add-ons<br/>(where)"] -->|"strings and frets"| controller
  controls["Controls<br/>(input panels)"] -->|"set · pin · pool"| controller(("Controller"))
  controller -->|"spans, about 100 ms ahead"| modules["Modules<br/>(output panels and sounds)"]
  clock["Clock"] -->|"time"| controller
  modules -->|"sounds at exact times"| audio["Audio engine"]
```

**Walk-through: the timer runs out mid-session.**
1. Every 25 ms or so, the controller reads the clock and looks about 100 ms ahead.
2. It sees the drill time is up, so it deals the next drill: from the lesson's pools, your pools and pins, and the guitar add-on's rules for strings and frets.
3. It works out where the next bar line is, and sends the new *drill* span starting there, followed by the *bar*, *beat* and *chord* spans inside it.
4. The event stream hands each event to every module that wants it.
5. The drums and chords modules schedule their sounds on the audio engine for the exact stamped times. The fretboard and drill display hold the event until its time comes, then redraw.
6. The controls show the new drill's parts, so you can pin any of them.

### 4.3 Packages and dependency rules

> [!NOTE]
> This app lives in `apps/drills`, beside the game in `apps/game` (D-15). Paths in this document, such as `src/core`, start from `apps/drills`. Code that several apps use goes in `packages/`, which never depends on an app.

An arrow **A → B** here means "A depends on B" (A's code uses B's). There are three rings: the **shell** outside, the **plug-ins** in the middle, and the pure **core** inside. Dependencies only point inwards, and nothing in the core knows about the browser. Plug-ins never depend on each other.

```mermaid
flowchart TD
  shell["shell"] --> plugins
  shell --> platform["platform<br/>(audio, clock, storage)"]
  subgraph plugins["plug-ins (one folder each)"]
    direction LR
    controls["controls/*"]
    modules["modules/*"]
    curricula["curricula/*"]
    instruments["instruments/*"]
  end
  plugins --> core
  subgraph core["core (no browser)"]
    direction LR
    controller["controller"] --> events["events"] --> model["model"] --> theory["theory"]
  end
```

| Package | Responsibility (one sentence) | May depend on | Must not depend on |
|---|---|---|---|
| `theory` | Pitch, spelling, scales, chords, chord functions, keys, progressions, voicings and scale naming, as pure functions and data. | Nothing | Anything else |
| `model` | The types of the Section 3 concepts that aren't pure theory: curriculum, lesson, drill format, part, pool, drill, rhythm, pass plan. | `theory` | Anything else |
| `events` | The types of every event the controller sends, which is the contract between the controller and the modules. | `model`, `theory` | Anything else |
| `curricula/*` | Lesson data: one folder per curriculum, each lesson a drill format with pools. | `model`, `theory` | `controller`, browser, audio, other curricula |
| `instruments/*` | Instrument-specific drill parts and rules, starting with guitar: string sets, fret windows, and placing a voicing on strings. | `model`, `theory` | `controller`, browser, audio |
| `controller` | Takes inputs, deals drills, runs the drill timer and musical time, and sends timed events. It's given the curricula and instrument add-ons when it starts, rather than importing them. | `model`, `events`, `theory`, plus an injected clock and random-number generator | Browser APIs, audio, the DOM, any module, any specific curriculum or instrument |
| `modules/*` | One output each (display, sound, or both): a Svelte component that listens to events and renders or plays them, with its own settings. | `events`, `theory`, the audio engine and panel interfaces passed to it | `controller` internals, other modules |
| `controls/*` | One input panel each (the lesson picker, the harmony, rhythm and guitar pools, the transport): a Svelte component that reads the controller's state and calls its three input verbs. Together they make up the control surface. | `controller`'s interface, `model`, `theory` | Modules, other controls |
| `platform` | The browser-specific services: the audio engine (Web Audio), the clock, and versioned storage. | Browser APIs | `controller`, modules |
| `shell` | Starts the app: creates the platform services, registers the curricula, instrument add-ons and modules, creates the controller, lays out the panels and saves settings. | Everything | Nothing depends on it |

**Rules the code must keep:**
- `theory`, `model`, `events`, `controller`, `curricula` and `instruments` never touch browser or audio APIs. They run in Node for tests (QR-8).
- Modules never import from the controller or from each other. They only get the event stream, and the services the shell passes them.
- Only controls send inputs to the controller. Modules only listen (D-1). The two are mirror images: same shape, opposite direction.
- The controller never imports a specific curriculum, instrument or module: the shell registers them, so adding one never changes the controller.
- Time and randomness are always passed in, never read globally, so tests can use a fake clock and a seeded random-number generator.

### 4.4 Extension points

Each kind of growth the goals expect has one place where it plugs in. None of them needs changes to the controller.

| Extension | How you add one | Contract | Serves |
|---|---|---|---|
| **A curriculum or lesson** | Add a folder under `curricula/` and one registration line | Lessons are drill formats: pools for harmony, rhythm, targets and instrument parts, using only Section 3 concepts | G-5 Grows by addition |
| **A control** (input panel) | Add a folder under `controls/` and one registration line | A control is a Svelte panel plus a descriptor, like a module, but it reads the controller's state and calls `set`, `pin` or `pool` | G-7, FR-34 |
| **A module** (output panel or sound) | Add a folder under `modules/` and one registration line | A module is a Svelte component plus a short descriptor. It declares its id, title and settings, draws its panel, optionally creates a sound part on the audio engine, and handles the events it wants | G-7 Every output is a module |
| **An instrument add-on** | Add a folder under `instruments/` and one registration line | It defines its drill parts and pools (for guitar: strings and frets), how to deal them, and how to place a voicing on the instrument. It ships its own controls (string and fret pools) and modules (the fretboard), so an add-on is a small copy of the whole pattern | G-5 Grows by addition |
| **A genre's sound** | Inside each module that cares, such as a new drum pattern set | Modules map genre names to their own patterns. Unknown genres show a warning (FR-36) | G-8 Musical context |
| **The reading track (future)** | A curriculum of reading drills, and a notation module (FR-38) | The controller sends the line to read as note events; the notation module renders them behind its own interface, so the drawing library can change | NG-11 |

### 4.5 Open questions

All resolved.

| ID | Question | Options | Recommendation |
|---|---|---|---|
| ~~Q-44~~ | Resolved: **Svelte 5**. ~~Which UI library should the screen be built with?~~ The UI needs draggable panels, three control-surface presentations, many small controls that follow the controller's state, and module panels that draw custom graphics (the fretboard, a staff). | See the comparison below | **Svelte 5** |

<details>
<summary>UI library comparison for Q-44</summary>

| Option | What it is | Size (approx., gzipped) | Good for this app | Costs |
|---|---|---|---|---|
| **Svelte 5** | A compiler: components are compiled to plain browser code, with built-in reactive state ("runes") and styles scoped to each component | About 3–10 KB of runtime | The least code to write. State from the controller flows straight into the UI. Each module folder can hold one component with its own scoped styles. Good drag-and-drop libraries exist | Its own file format and syntax to learn. Smaller ecosystem than React |
| **Preact + Signals** | A tiny React-compatible library with fine-grained state | About 5–8 KB | The familiar React model and JSX, with signals for efficient updates. Many React libraries work through its compatibility layer, including drag-and-drop | More boilerplate than Svelte. The compatibility layer occasionally has gaps |
| **SolidJS** | JSX with fine-grained reactivity and no virtual DOM | About 7 KB | Very fast and small, with a clean state model | Smallest ecosystem of these. Fewer ready-made drag-and-drop and UI pieces |
| **Lit** | Web Components: each panel is a standard custom element | About 5 KB | Matches "every output is a module" closely, since each module could be its own element, independent of any framework | More verbose. State has to be wired up by hand more often |
| **Vue 3** | A full framework with single-file components | About 35 KB | Approachable, with a large ecosystem | Larger, and more framework than this app needs |
| **React** | The most widely used UI library | About 45 KB | The biggest ecosystem and the most examples | The heaviest, and the most boilerplate for what the app needs |
| **No library** | Plain browser code | 0 KB | Nothing to learn or update | Keeping many controls in sync with the controller by hand is where the old app's complexity came from |

**Why Svelte 5:** it removes the most code. The control surface, the layout and every module panel become small components that update themselves when the controller's state changes. The size cost is minimal (QR-4). Modules would be Svelte components, which keeps the module contract simple. A module can still draw its own graphics (SVG or canvas) inside its component.

</details>

Resolved:

| ID | Question | Answer |
|---|---|---|
| ~~Q-43~~ | ~~TypeScript or JavaScript?~~ | TypeScript |
| ~~Q-45~~ | ~~Should instrument add-ons plug into the controller?~~ | Yes. Their displays are modules |
| ~~Q-46~~ | ~~One shared audio engine for all sound modules?~~ | Yes |
| ~~Q-47~~ | ~~Deploy from this repo to adithyab.in/guitar-drills?~~ | Yes, on every push to main |

</details>

---

## 5. Package design

Three shapes, used everywhere: **Part** (pool, order, pin, value), **Span** (a start and a duration, nested) and **Plug-in** (a folder plus one registration line). The controller has three verbs that work on any part (`set`, `pin`, `pool`) and two outputs: its state for controls, and spans for modules.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

The whole design is built from **three shapes**, each used again and again. Learn the three and you know how every package works.

| Shape | What it is | Where it repeats |
|---|---|---|
| **Part** | Something that's dealt: a pool to deal from, an order, a pin, and a value | Every piece of a drill: the harmony's key and what, the targets, the rhythm's tempo, meter, genre and swing, the guitar's strings and frets, the voicing |
| **Span** | Something that happens in time: a start and a duration, nested inside a bigger span | Practice time (session ⊃ drill) and musical time (pass ⊃ bar ⊃ beat, and progression ⊃ chord). Every event is the start of a span |
| **Plug-in** | Something you add with a folder and one registration line: a descriptor with an id and a title | Controls and modules (inputs and outputs, mirrored), curricula and instrument add-ons (what and where, paired) |

Because each shape repeats, the interfaces shrink:
- The controller has **three input verbs** (`set`, `pin`, `pool`) that work on any part.
- There is **one event shape**, a span.
- There is **one plug-in shape**, extended four ways.

> [!NOTE]
> This section was titled "Module design" in the template. It's renamed "Package design", because "module" means an output module in this doc (see Section 4).

### 5.1 Part: everything that's dealt

- **Responsibility:** One shape for every dealt piece of a drill, so dealing, pinning and editing work the same everywhere.
- **Public interface:**

  ```ts
  interface Part<T> {
    pool: Pool<T>;                       // the options, and the order they're dealt in
    pinned: boolean;                     // kept from the last drill
    value: T;                            // what was dealt (or set by hand)
  }

  interface Pool<T> {
    options: T[] | Range<T>;
    order: 'random' | 'shuffle' | 'in order' | KeyCycle;    // shuffle = each once before any repeats
    passes?: number;                     // drills per value before moving on
  }

  // A drill is a tree of parts, addressed by path
  type PartPath =
    | 'harmony.key' | 'harmony.what' | 'targets' | 'voicing'
    | 'rhythm.tempo' | 'rhythm.meter' | 'rhythm.genre' | 'rhythm.swing'
    | `${InstrumentId}.${string}`;       // e.g. 'guitar.strings', 'guitar.frets'
  ```

- **Invariants:**
  - Every part is dealt by the same rule: a pinned part keeps its value; an unpinned part takes the next value from its pool, in the pool's order, without repeating back-to-back when the pool allows.
  - Setting a part by hand pins it (FR-4).
  - A pool is never empty. If it's narrowed to nothing, the lesson's own pool is used.

### 5.2 Span: everything that happens in time

- **Responsibility:** One shape for every event, so a module reads time the same way whatever it listens to (D-1).
- **Public interface:**

  ```ts
  type Time = number;                    // seconds on the shared audio clock

  interface Span<K extends string, D> {
    type: K;
    at: Time;                            // when it starts
    duration: number | null;             // seconds; null = open-ended (no time limit)
    data: D;
  }

  type ControllerEvent =
    // practice time
    | Span<'session', { drillsDone: number }>
    | Span<'drill',   { drill: Drill; notes: SpelledNote[] }>
    | Span<'next',    { drill: Drill }>              // up next: from when it's dealt until it starts
    // musical time
    | Span<'pass',    { number: number; layers: LayerPlan }>
    | Span<'bar',     { number: number; meter: Meter; tempo: number; swing: Swing; genre: Genre }>
    | Span<'beat',    { number: number; groupStart: boolean; downbeat: boolean }>
    | Span<'chord',   { chord: Chord; key: Key; targets: SpelledNote[]; index: number; of: number }>
    // the one exception: not a span
    | { type: 'cancel'; at: Time; types: EventType[] | 'all' };   // cut these spans from `at` on

  interface EventStream {
    ahead(types: EventType[], handler: (e: ControllerEvent) => void): Unsubscribe;   // for sound
    onTime(types: EventType[], handler: (e: ControllerEvent) => void): Unsubscribe;  // for displays
  }
  ```

- **Invariants:**
  - Spans nest. A drill starts on a bar line, a chord starts on a beat, and a child span never outlasts its parent, unless the parent is open-ended.
  - Musical spans reach `ahead` handlers at least 50 ms before `at` (QR-2), in time order.
  - The drill timer isn't a separate event. Time left is the drill span's `at + duration` minus now, which any display can work out from the clock. When you pause, the controller sends `cancel` and then re-sends the drill span with the time that's left.
  - **Every correction is cancel, then send again.** A cancel names the span types it cuts, so pausing in "always" mode cuts only the drill span and the music plays on, and a re-dealt up next cuts only the `next` span (Q-58).
  - `onTime` handlers are called when a span can be *heard*: at `at` plus the audio output's latency (Q-49).
- **Errors and edge cases:** A handler that throws is reported and skipped; the others still run (FR-17).

### 5.3 Plug-in: everything you add

- **Responsibility:** One shape for every extension, so adding anything is a folder plus a registration line (G-5, G-7).
- **Public interface:**

  ```ts
  interface PlugIn {
    id: string;
    title: string;
  }

  // The panel pair: mirror images
  interface Control<S = {}> extends PlugIn {
    kind: 'control';
    panel: Component<{ controller: ControllerView; settings: S; setSettings(c: Partial<S>): void }>;
  }
  interface Module<S = {}> extends PlugIn {
    kind: 'module';
    panel?: Component<{ events: EventStream; settings: S; setSettings(c: Partial<S>): void }>;
    sound?: (ctx: { engine: AudioEngine; channel: AudioChannel; events: EventStream; settings(): S }) => { dispose(): void };
  }

  // The content pair: what and where
  interface Curriculum extends PlugIn {
    kind: 'curriculum';
    lessons: Lesson[];                   // each lesson gives pools for the parts it cares about
  }
  interface Instrument<Parts> extends PlugIn {
    kind: 'instrument';
    parts: PartDefinition[];             // e.g. guitar.strings, guitar.frets
    deal(pools: Pools<Parts>, previous: Parts | null, pins: Pins, rng: Rng): Parts;
    place?(voicing: Voicing, parts: Parts): Placement | null;
    describe(parts: Parts): string;
    controls: Control[];                 // the instrument's own input panels
    modules: Module[];                   // and output panels (the fretboard)
  }
  ```

- **Invariants:**
  - Controls and modules are mirror images: the same props shape (a source, settings, setSettings), facing opposite ways. A control reads the controller's state and writes inputs. A module reads events and writes nothing back.
  - Every panel, control or module, is placed by the same layout system, so compact, expanded and stage are just three layouts over all panels. Stage hides the controls and keeps the modules.
  - An instrument add-on is a small copy of the whole pattern: its own parts, its own controls and its own modules.
  - No plug-in imports another plug-in.
- **Errors and edge cases:** A plug-in that throws breaks only its own panel or sound; the shell shows the error there. `place` returns `null` when a voicing doesn't fit the dealt strings and frets, and the controller deals again.

### 5.4 `controller`

- **Responsibility:** The one core (D-1): it turns parts into drills, and drills into spans.
- **Public interface:**

  ```ts
  function createController(options: {
    clock: Clock; rng: Rng;              // injected: real in the app, fake and seeded in tests
    curricula: Curriculum[]; instruments: Instrument<unknown>[];
    saved?: SavedState; lookahead?: number;
  }): Controller;

  interface Controller {
    // Inputs: three verbs that work on any part
    set(path: PartPath, value: unknown): void;     // set a value (and pin it)
    pin(path: PartPath, pinned: boolean): void;
    pool(path: PartPath, pool: Pool<unknown>): void;

    // and the practice settings
    lesson(id: LessonId): void;
    practice(settings: Partial<{ drillLength: number | null; whenTimeUp: 'deal' | 'stop'; musicalTime: 'always' | 'synced' | 'off' }>): void;
    transport(action: 'start' | 'pause' | 'reset' | 'deal'): void;

    // Outputs: the mirror of the inputs
    state: Readable<ControllerState>;              // what controls read; { subscribe }, like a Svelte store
    events: EventStream;                           // what modules read

    tick(): void;                                  // driven by the shell about every 25 ms
    dispose(): void;
  }
  ```

  Editing a scale's notes is just `set('harmony.what', editedScale)`. It needs no special verb.

- **Owns state:** The lesson, every part (pool, pin, value), the current drill, up next, any drill waiting for a bar line, the practice settings, the session, and the position in musical time.
- **Invariants:**
  - It reads time only from `clock` and randomness only from `rng`.
  - A new drill starts only on a bar line, or at the end of the progression when chords are playing (FR-13).
  - Only one drill can be waiting at a time. Dealing again replaces it (the race bug in the old app).
  - The minimum of a tempo range never exceeds its maximum.
- **Errors and edge cases:** If `tick` is late (a busy or background tab), spans whose time has passed are skipped, not played late, and the next bar starts on time.

### 5.5 The other packages

| Package | Public interface (summary) | Owns state | Key invariants |
|---|---|---|---|
| `theory` | Spell, name, build, resolve, voice and transpose: pure functions over notes, scales, chords, keys and progressions | None | Notes are always a letter plus an accidental. Every function is deterministic |
| `model` | The Section 3 types (`Lesson`, `DrillFormat`, `Drill`, `Harmony`, `Rhythm` …) built from `Part` and `Pool`, plus validators | None | A lesson that breaks a Section 3 rule is rejected with a message naming the lesson and the part |
| `events` | `Span`, `ControllerEvent`, `EventStream` (5.2) | The queue of spans waiting for `onTime` | As 5.2 |
| `platform` | `AudioEngine` (one context, master volume, mixer channels, output latency), `Clock`, `Ticker`, versioned `Storage` | The audio context and saved data | Storage failures fall back to built-in settings and never stop the app (QR-10) |
| `shell` | Creates the platform services, registers every plug-in, creates the controller, and runs the layout and saving | The layout of all panels | The only package that knows about all the others |

Every plug-in folder has the same layout, whatever its kind:

```
plugins/<kind>/<id>/
  index.ts        the descriptor (id, title, and the rest of its kind's shape)
  *.svelte        its panel, if it has one
  *.test.ts       its tests
```

### 5.6 Open questions

All resolved.

| ID | Question | Answer |
|---|---|---|
| ~~Q-48~~ | ~~Cancel event when pausing, resetting or dealing by hand?~~ | Yes |
| ~~Q-49~~ | ~~Show displays when the sound is heard?~~ | Yes |
| ~~Q-50~~ | ~~Sound keeps playing when its panel is hidden?~~ | Yes |
| ~~Q-51~~ | ~~Rename "Module design" in the skill's template too?~~ | No, only in this doc |
| ~~Q-52~~ | ~~Build the design from three shapes (part, span, plug-in)?~~ | Yes |
| ~~Q-53~~ | ~~Controls as plug-ins mirroring modules?~~ | Yes. Section 4 updated |
| ~~Q-54~~ | ~~Derive the drill timer from the drill span?~~ | Yes |

</details>

---

## 6. Key flows

Every change goes through one door: a **waiting drill** takes over at the next **boundary** (the next bar line; the end of the progression only when the timer deals with chords playing). Anything already sent is corrected by **cancel, then send again**. Pause resumes at the start of the bar; late ticks skip rather than play late.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

Every change to what you hear goes through one door: the controller makes a **waiting drill**, and the waiting drill becomes the current drill at the next **boundary**. The timer running out, pressing R, setting a part by hand and picking a lesson all use that door. Anything that changes what has already been sent (pausing, resuming, a new up next) does it the same way: **cancel, then send again**. The flows below are those two ideas, plus the transport's lifecycle and what happens when the browser is slow.

Each flow has the same parts: what happens, a diagram where one helps, the rules, and a walk-through.

### 6.1 The transport

**What happens:** the drill timer has four states. Start, pause, reset and deal move between them. Musical time (the drums, chords and other sound) follows the timer, depending on the musical-time setting (FR-9).

```mermaid
stateDiagram-v2
  state "Ready" as Ready
  state "Running" as Running
  state "Paused" as Paused
  state "Time up" as TimeUp
  [*] --> Ready
  Ready --> Running : start
  Running --> Paused : pause
  Paused --> Running : start
  Running --> Running : time is up, set to deal
  Running --> TimeUp : time is up, set to stop
  Running --> Running : reset (back to bar 1)
  Paused --> Ready : reset
  TimeUp --> Ready : reset
```

Whether musical time runs in each state:

| Musical time | Ready | Running | Paused | Time up |
|---|---|---|---|---|
| **Always** | Silent until the first start, then runs | Runs | Runs, and the drill holds | Runs, and the drill holds |
| **Synced** (with the timer) | Silent | Runs | Silent | Silent |
| **Off** | Silent | Silent | Silent | Silent |

**Rules:**
- Reset goes back to the start of the same drill, however often you press it (FR-6): the timer is full again and the music restarts from bar 1. While running it keeps running; paused or time up, it waits for Start. A drill waiting to start is dropped. Next drill (R) deals a new one.
- Deal (R) never changes the state: it makes a waiting drill (Section 6.3) and the state carries on.
- The first start in a session also starts the audio engine. Browsers only allow sound to start from a key press or a tap, so the shell does this inside the start key's handler, before calling `transport('start')`.
- Anything that starts sound starts one lookahead (about 100 ms) in the future, so sound modules always have time to schedule it.

**Walk-through:** you open the app; it's Ready, showing D Dorian on strings 3 + 4. You press Space: Running, and the drums count in on the next bar. You press Space again: Paused, and with musical time synced the drums stop. You press R: still Paused, but the drill is now E♭ Lydian. You press Space: Running again, in E♭ Lydian.

### 6.2 A drill changes on the bar line

**What happens:** 10 seconds before time is up, the controller deals the waiting drill and announces it as up next (FR-14). When time is up, the drill keeps playing until the next boundary, and the waiting drill starts exactly there (FR-13).

```mermaid
sequenceDiagram
  participant T as Ticker
  participant C as Controller
  participant S as Event stream
  participant D as Drums (sound)
  participant TD as Timer display
  participant F as Fretboard (display)
  Note over C: 60.0 s, 10 s left in D Dorian
  T->>C: tick()
  C->>C: deal the waiting drill, E♭ Lydian on strings 2 + 3
  C->>S: next span (E♭ Lydian)
  S->>TD: next, on time
  Note over C: 70.0 s, time is up. Next bar line is at 71.333 s
  T->>C: tick() at about 71.23 s
  C->>S: drill, bar and beat spans, all at 71.333 s
  S->>D: bar and beat, ahead
  D->>D: schedule the kick at 71.333 s on the audio clock
  S->>F: drill, on time (71.333 s plus output latency)
  F->>F: redraw E♭ Lydian on strings 2 + 3
```

**Rules:**
- **The boundary** is the one place a drill can change:
  - while musical time runs, the next bar line. When chords are playing and the change comes from the timer, the end of the progression instead. Changes you make by hand don't wait for the progression (Q-56): they start on the next bar line, and the new drill's progression starts from its first chord;
  - while it doesn't, now.
- Up next *is* the waiting drill. It's dealt 10 seconds before time is up, or at the start of the drill if the drill is shorter than that. A drill with no time limit has no up next until you deal by hand.
- Between time up and the boundary, the drill keeps playing and the timer shows 0:00. This is at most one bar, or the rest of the progression. (Tunes are timed in choruses, so for them it's zero.)
- The new drill's timer starts at the boundary, not at time up, so every drill gets its full length.
- If you change a pin or a pool after up next is announced, the waiting drill is dealt again and up next changes (Section 6.3).

**Walk-through:** lesson 1.3 (all keys), drill length 60 s, 90 bpm in 4/4, so a bar lasts 2.667 s. Chords are off and musical time is synced. The current drill, D Dorian on strings 3 + 4, started at 10.0 s.
1. **60.0 s:** 10 seconds are left. The controller deals the waiting drill: E♭ is the next key from the key pool (shuffled, so each key comes once before any repeats), Lydian is picked at random from the scale pool, and strings 2 + 3 are picked at random from the string pool. The timer display shows "Up next: E♭ Lydian, strings 2 + 3".
2. **67 to 69 s:** the cues module beeps the last three seconds.
3. **70.0 s:** time is up. The last bar line was at 68.667 s (bar 23), so the next is at 71.333 s. The timer shows 0:00, and D Dorian plays on.
4. **About 71.23 s:** the tick's 100 ms lookahead reaches 71.333 s. The controller sends the new drill span (E♭ Lydian, 60 s), then bar 1 and beat 1, all stamped 71.333 s.
5. The drums get them at once (ahead), and put the kick on the audio clock at exactly 71.333 s. The fretboard gets the drill span when it's heard (on time): at 71.333 s plus the output latency, say 20 ms. It redraws then.
6. **131.333 s:** the E♭ Lydian drill's time is up, and the cycle repeats.

### 6.3 Changing things mid-drill

**What happens:** every input does one of three things. It makes a waiting drill (which starts at the next boundary), it re-deals the waiting drill, or it changes the timer. None of them changes the current drill directly.

| Input | What it does | When you hear it |
|---|---|---|
| Deal (R) | Makes a waiting drill: a fresh deal, keeping pinned parts | The next boundary |
| `set` a part | Makes a waiting drill: the current drill with that part changed, and pins it | The next boundary |
| Pick a lesson | Resets the pools to the new lesson's (FR-33), and makes a waiting drill from it (pins: see Q-57) | The next boundary |
| `pin` or `pool` | Changes what later deals can give. If a drill is already waiting, deals it again | The drill after the current one |
| Time up (set to deal) | The waiting drill dealt 10 s earlier (Section 6.2) | The next boundary |
| Change the drill length | Changes the current drill's time left, counted from its start. If that's already past, time is up now | Now |

```mermaid
sequenceDiagram
  participant M as Musician
  participant TC as Transport control
  participant C as Controller
  participant S as Event stream
  participant TD as Timer display
  M->>TC: press R at 40.0 s
  TC->>C: transport('deal')
  C->>C: deal a waiting drill, replacing any already waiting
  C->>S: cancel next, then a new next span
  S->>TD: cancel and next, on time
  Note over C: the next boundary
  C->>S: drill, bar and beat spans
```

**Rules:**
- Only one drill can wait. A new waiting drill replaces the old one (the race in the old app, Section 5.4).
- The controls show the waiting drill within 100 ms (QR-3), even when the boundary is a few seconds away. That's the visible response to your input.
- Rhythm parts are parts like any other, so setting the tempo by hand also waits for the boundary, and the tempo, meter, genre and swing all change together with the drill (FR-13).
- Inputs work in every transport state. In Ready, Paused and Time up there's no musical time, so the boundary is now, and the change shows at once.

**Walk-through:** you're 20 s into D Dorian at 90 bpm, with chords off. You set the key to B♭. The controls show "Next: B♭ Dorian, strings 3 + 4" at once, with the key pinned. At the next bar line, 1.2 s later, the drums carry on without a gap, and the fretboard and drill display switch to B♭ Dorian. The drill timer restarts at 60 s. Every later drill is in B♭ until you unpin it.

### 6.4 Pause and resume

**What happens:** pausing cancels everything already sent from now on. Resuming sends the drill again with the time that's left (Section 5.2).

```mermaid
sequenceDiagram
  participant M as Musician
  participant TC as Transport control
  participant C as Controller
  participant S as Event stream
  participant D as Drums (sound)
  participant TD as Timer display
  M->>TC: press Space at 40.0 s
  TC->>C: transport('pause')
  C->>S: cancel all at 40.0 s
  S->>D: cancel, ahead
  D->>D: drop the kick already scheduled for 40.05 s
  S->>TD: cancel, on time
  TD->>TD: freeze at 30 s left
  M->>TC: press Space at 55.0 s
  TC->>C: transport('start')
  C->>S: the same drill at 55.1 s with 30 s left, then bar and beat spans
  S->>D: bar and beat, ahead
  S->>TD: drill, on time
```

**Rules:**
- Cancel cuts every open span of the types it names (with synced musical time, all of them). A display that gets a cancel freezes what it shows. For the timer, that's the time left at the cancel.
- A sound module drops every sound it has scheduled after the cancel time. Sounds that have already started fade out quickly, so there are no clicks (Q-55).
- Resuming starts one lookahead in the future (Section 6.1). Musical time restarts at the start of the bar you paused in (Q-55), on the chord that was playing then.
- In "always" mode, pausing stops only the timer: the cancel names only the drill span, so the music plays on (Q-58).

**Walk-through:** D Dorian started at 10.0 s with 60 s on the timer, synced musical time. At 40.0 s you press Space. The controller sends a cancel at 40.0 s. The drums had already scheduled a kick for 40.05 s (inside the lookahead), so they drop it. The timer display freezes at 0:30. At 55.0 s you press Space again. The controller sends the D Dorian drill span again, at 55.1 s with 30 s on it, then the bar you paused in from its first beat. The drums come back in at 55.1 s, and the drill now ends at 85.1 s.

### 6.5 When ticks are late

**What happens:** the controller's tick normally runs every 25 ms. A busy laptop, or a tab in the background, can delay it. The controller never plays anything late. It skips what it missed, and carries on in time.

**Rules:**
- On each tick, spans whose time has already passed are skipped, not sent. The musical grid doesn't move, so the next bar still starts exactly on time (Section 5.4).
- The drill timer is unaffected, because time left is worked out from the clock, not counted in ticks.
- **The ticker runs in a Web Worker.** Browsers slow down timers on a page in the background to as little as once a second, which would leave gaps much longer than the 100 ms lookahead. Timers in a worker are slowed down much less. This is a platform detail, inside `platform`'s `Ticker`, and nothing else knows about it. The remaining risk is R-2.

**Walk-through:** at 90 bpm a beat lasts 0.667 s. A tick due at 30.000 s arrives at 30.400 s. A beat stamped 30.200 s is now in the past, so the controller skips it: the drums are silent for that beat and the beat lights skip it. The beat at 30.867 s is sent and scheduled normally. The timer shows the right time throughout.

### 6.6 Open questions

All resolved, except Q-57, which waits for user testing and doesn't block this section.

| ID | Question | Options | Recommendation |
|---|---|---|---|
| ~~Q-55~~ | ~~When you pause and resume, where does the music pick up?~~ | Resolved: restart at the start of the bar you paused in; ringing notes fade out | |
| ~~Q-56~~ | ~~Do changes by hand wait for the end of the progression?~~ | Resolved: no. They take effect at the next bar line; only the timer waits. FR-13 updated | |
| Q-57 | When you pick a new lesson, what happens to your pins? | (a) All pins are cleared. (b) All pins are kept. (c) Pins are kept where the value fits the new lesson's pools, and the others are cleared | **Deferred to user testing.** Doesn't block Section 6. The code keeps this rule in one function so it's cheap to change |
| ~~Q-58~~ | ~~How should the controller change things it has already sent?~~ | Resolved: the lowest-cost option, (a). Cancel names the span types it cuts, and up next is its own `next` span. Section 5.2 updated | |

</details>

---

## 7. Data and state

The app remembers your choices and nothing else, in one versioned record in local storage: parts (pool, pin, value), each plug-in's own versioned settings, the layout of each presentation, and the display. Spans and derived values are never saved. Migrations run one version at a time, and any failure falls back to built-in settings.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

The app remembers your choices and nothing else: no history, no account and no server (Q-4, NG-7). What it saves is the three shapes from Section 5 at rest:
- **parts** are saved as their pool, pin and value;
- **plug-ins** each save their own settings, under their own version;
- **spans** are never saved, because time is recreated each time you start.

Everything lives in one versioned record in the browser's local storage. If that record is missing, unreadable or from a version we can't migrate, the app starts with its built-in settings (QR-10).

### 7.1 What is remembered

| Data | Owner | Lives in | Lifetime | Saved? |
|---|---|---|---|---|
| Lessons and curricula | `curricula/*` | The app's code | Until the next release | No. It ships with the app |
| The lesson you picked | `controller` | Local storage | Until you pick another | Yes |
| Every part: pool, pin, value | `controller` | Local storage | Pools until you pick another lesson (FR-33); pins and values until you change them | Yes |
| Practice settings: drill length, when time is up, musical time | `controller` | Local storage | Until you change them | Yes |
| Each plug-in's settings (volume, groove, looseness, fretboard labels …) | That plug-in | Local storage, under its id | Until you change them | Yes |
| Layout: which panels show, their order and position, and the presentation | `shell` | Local storage | Until you change it | Yes |
| Display: scale (75–200%) and theme | `shell` | Local storage | Until you change it | Yes |
| Transport state, timer, session, waiting drill, position in musical time | `controller` | Memory | This visit only | No |
| Spans and scheduled sounds | `events`, sound modules | Memory | Seconds | No |

### 7.2 Source of truth and derived state

Only the controller's parts, its practice settings, each plug-in's settings and the layout are sources of truth. Everything else is worked out from them, and is never saved, so it can never disagree with them:

| Derived | Worked out from |
|---|---|
| A drill's notes, chords, roman numerals, targets and scale names | The harmony part, by `theory` |
| A voicing's place on the strings | The voicing and guitar parts, by the guitar add-on's `place` |
| Time left, progress, session time | The drill span and the clock (Section 5.2) |
| What each panel shows | The events it has received |

### 7.3 The saved record

```ts
interface SavedState {
  version: number;                       // the record's format, starting at 1
  savedBy: string;                       // app version, for debugging only
  controller: {
    lesson: LessonId;
    parts: Record<PartPath, { pool: Pool<unknown>; pinned: boolean; value: unknown }>;
    practice: { drillLength: number | null; whenTimeUp: 'deal' | 'stop'; musicalTime: 'always' | 'synced' | 'off' };
  };
  plugins: Record<PlugInId, { version: number; settings: unknown }>;
  layout: { presentation: 'compact' | 'expanded' | 'stage'; panels: Record<Presentation, PanelPlacement[]> };
  display: { scale: number; theme: 'light' | 'dark' | 'system' };
}

// Each plug-in describes its own settings, the same way everywhere
interface SettingsSpec<S> {
  version: number;
  defaults: S;
  migrate?(saved: unknown, from: number): S | null;   // null = start again from defaults
}
```

**Rules:**
- **One record, under one storage key.** It's written about half a second after the last change, and again when the page is hidden or closed.
- **Migration runs one step at a time.** The record's `version` goes 1 → 2 → 3 through a chain of small functions, each tested with a saved record from the version before.
- **Each plug-in migrates its own settings.** The shell never reads inside them. If a plug-in's settings can't be migrated, only that plug-in goes back to its defaults; everything else is kept. This is self-similarity again: each plug-in is versioned like a small copy of the whole record.
- **Saved values are checked against today's lessons.** A lesson that no longer exists falls back to the first lesson. A pool option that no longer exists is dropped, and an empty pool falls back to the lesson's own pool (Section 5.1). A pinned value outside its pool is unpinned.
- **Settings for a plug-in that's been removed are kept, but ignored.** If it comes back, its settings come back too.
- **Storage never stops the app.** If storage is blocked or full, the app runs on its built-in settings, and shows a small notice that settings won't be remembered. It never fails silently.
- **No personal data.** The record holds only practice settings, so privacy (QR-11) needs nothing more here.

**Walk-through:** you used version 1 of the app, with the drums looseness set to 30%, lesson 1.3, and B♭ pinned. Version 2 renames the drums' "looseness" setting to "feel". You reload:
1. The shell reads the record. Its `version` is 1, and the app now expects 2, so it runs the 1 → 2 step, which (in this example) only adds a `display.theme` default.
2. It checks the controller's part: lesson 1.3 still exists, and B♭ is still in its key pool, so the pin stays.
3. It hands the drums its saved settings with `from: 1`. The drums' `migrate` turns looseness 30% into feel 30%.
4. The fretboard's saved settings are from a version it can't migrate, so `migrate` returns `null` and the fretboard alone starts from its defaults.
5. You're back where you were: lesson 1.3, the same drill with B♭ pinned, the timer full, and the transport Ready (Q-59).

### 7.4 Open questions

All resolved.

| ID | Question | Options | Recommendation |
|---|---|---|---|
| ~~Q-59~~ | ~~When you come back, which drill is waiting for you?~~ | Resolved: the drill you were on, with the timer full. Either was fine; this one needs no extra rule, since part values are already saved | |
| ~~Q-60~~ | ~~Does each presentation remember its own panel arrangement?~~ | Resolved: yes, each has its own | |
| ~~Q-61~~ | ~~Export and import settings as a file?~~ | Resolved: not now | |

</details>

---

## 8. Cross-cutting concerns

Tests at four levels (unit, a shared contract test per plug-in kind, components, and end-to-end in three browsers), with timing tested on a fake audio engine. Errors are caught at five boundaries and shown where they happen. System fonts, no outside requests, a 200 KB budget, WCAG 2.2 AA, and changes on branches with all three browsers tested before publishing.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

The three shapes carry the cross-cutting work too. Each **plug-in kind** has one shared contract test, run over every plug-in of that kind. Each **plug-in** is its own error boundary. **Spans** make timing testable without a sound card. Everything else follows from the constraints: a static site with no server, no tracking and three browsers.

Each concern below has the same three parts: the approach, how it's checked, and what's deliberately left out.

### 8.1 Testing

**Approach:** four levels, cheapest first. Tests are named after the requirement or behaviour they check, such as `FR-13 a drill dealt by the timer waits for the end of the progression`.

| Level | What it covers | Tools | Runs |
|---|---|---|---|
| **Unit** | `theory`, `model` validators, `controller`, each instrument add-on's `deal` and `place`, settings migrations (Section 7.3) | Vitest in Node, with a fake clock and a seeded random-number generator | Every push |
| **Contract** | One shared suite per plug-in kind, run over every plug-in of that kind. **Every lesson** validates, and deals 200 drills whose parts all come from their pools. **Every module** takes a recorded event stream, a cancel and an unknown genre without throwing. **Every control** changes the controller only through its verbs. | Vitest, with a recorded stream and a fake audio engine | Every push |
| **Component** | Panels render their settings, are labelled, and can be reached by keyboard | Vitest with jsdom and Svelte's testing library | Every push |
| **End-to-end** | Open the app, start, pause, deal, reload and get the same lesson back, run with storage blocked | Playwright in Chromium, Firefox and WebKit | Chromium on every push to a branch. All three before anything is published from `main` (Q-64) |

**Timing is tested without sound.** A fake audio engine records the time of every sound a module schedules. Tests then check them against the beat grid: under 1 ms off (QR-1), and at least 50 ms ahead (QR-2). A 10-minute session runs in well under a second, because the clock is fake.

**Checked by:** a coverage report on the core packages, aiming high but not gating on a number. The traceability table in Section 12 links each requirement to its test.

**Left out:** how it *sounds*. Before each release there's a short manual listening check: every genre at a slow and a fast tempo, an odd meter, a hidden tab (R-2), and an iPhone in Safari. Playwright's WebKit is close to Safari, but not the same.

### 8.2 Errors

**Approach:** every error is caught at one of five boundaries, and shown where it happened. Nothing is swallowed silently.

| Boundary | What goes wrong | What happens |
|---|---|---|
| A plug-in | A panel or sound throws | That panel shows the error, with a button to reload it. Its sound is disposed. Everything else carries on (FR-17) |
| A lesson | It breaks a Section 3 rule | Caught by the contract test before release. If one slips through, it's left out of the picker, with a message naming the lesson and the part |
| A controller input | An unknown part path, or a value outside its pool | The input is refused, and the reason appears in the controller's state for the controls to show. The controller never throws at its callers |
| Storage | Blocked, full, or unreadable | Section 7: built-in settings, and a notice |
| Audio | The browser won't start sound | A notice explains why (usually that sound needs a tap first). The displays and timer still work |

**Checked by:** unit tests for each boundary, and the module contract test (a module that throws).

**Left out:** reporting errors anywhere outside the browser (QR-11).

### 8.3 Timing and performance

**Approach:**
- The tick's work stays small: under 2 ms per tick on a mid-range phone, so it never competes with drawing.
- Displays redraw on the browser's animation frame, never in the tick.
- Sound modules disconnect their audio nodes once each sound has played, so a long session doesn't slowly use more memory.
- The build fails if the app grows past 200 KB gzipped (QR-4).

**Checked by:** the size check on every push, and a long-session test in the end-to-end suite that checks the number of audio nodes stays flat.

**Left out:** squeezing the size further than the budget needs.

### 8.4 Accessibility

**Approach:**
- Every control is a real, labelled HTML control, reachable by keyboard, with visible focus (QR-6).
- Dragging panels always has a keyboard alternative: move up, move down, and show or hide. This is also the fallback if drag and drop proves too costly (FR-18, FR-19).
- Colours come from one set of tokens for light and dark themes, each pair checked for WCAG 2.2 AA contrast.
- Beat lights and flashes respect the "reduce motion" setting, and switch to a gentle change of shade.
- The user scale (75–200%) scales the whole layout, not just the text (QR-5).

**Checked by:** an automated accessibility check (axe) in the component and end-to-end tests, and keyboard-only use in the manual release check.

**Left out:** screen-reader announcements of every beat, which would be noise. The drill change is announced.

### 8.5 Security and privacy

**Approach:**
- A static site with no server of ours, no account, no analytics and no tracking (QR-11, NG-7).
- The only network request is loading the app. Text uses each device's system fonts, so there are no font files to fetch (Q-62).
- A strict Content Security Policy allows scripts only from the app itself.
- Lessons are code that ships with the app, so there's no user-supplied content to sanitise.
- Few dependencies, kept up to date by Dependabot.

**Checked by:** an end-to-end test that fails if the app makes any network request it shouldn't.

**Left out:** anything else, because there's no data worth protecting and no server to attack.

### 8.6 Build, deploy and CI

**Approach:**
- **Build:** Vite builds the app into static files for GitHub Pages.
- **Branches:** changes are made on a branch and merged into `main` when ready (Q-64).
- **Checks** run on every push and pull request, in GitHub Actions: type checking (TypeScript and `svelte-check`), ESLint, Prettier, the unit, contract and component tests, and the size budget.
- **`main` is protected:** it changes only by pull request, once the checks have passed.
- **Deploy:** every merge into `main` that passes the checks, including the end-to-end tests in all three browsers, is deployed to adithyab.in/guitar-drills (D-6).
- **Versions:** the app's version, from `apps/drills/package.json`, is shown in the app and saved in the record's `savedBy` (Section 7.3).

**Checked by:** the pipeline itself. `main` can only be updated through checks that pass.

**Left out:** preview deployments for each pull request, until they're needed.

### 8.7 Not applicable

| Concern | Why it doesn't apply |
|---|---|
| Observability | There's nowhere to send data (QR-11). Errors show where they happen (Section 8.2). Timing health is shown by the diagnostics module, off by default (FR-39) |
| Internationalisation | English only for now. Note names use the letters and ♭ ♯ signs that are standard everywhere |
| Scaling and load | A static site: each visitor runs their own copy |

### 8.8 Open questions

All resolved.

| ID | Question | Options | Recommendation |
|---|---|---|---|
| ~~Q-62~~ | ~~Which fonts?~~ | Resolved: each device's system fonts. QR-4, QR-11 and the Section 4.1 diagram updated | |
| ~~Q-63~~ | ~~Should there be a diagnostics module for timing health?~~ | Resolved: yes, a module like any other, off by default (FR-39) | |
| ~~Q-64~~ | ~~When should the end-to-end tests run in all three browsers?~~ | Resolved: Chromium on every branch push; all three before publishing from `main` | |

</details>

---

## 9. Decisions

Fifteen decision records, D-1 to D-15, all accepted: from the controller that transmits (D-1) to one repository for both apps (D-15).

<details>
<summary><b>✅ Agreed</b> · show section</summary>

Every real choice, with the options and the consequences. All are accepted.

### D-1: A controller that transmits, and modules that listen

- **Status:** accepted
- **Context:** The goals "Grows by addition" (G-5) and "Every output is a module" (G-7) require features to be added and removed without touching each other. Several features need the same facts at the same moment, such as the current key, scale and chord, and the next bar line.
- **Options:**

  | Option | Pros | Cons |
  |---|---|---|
  | A. Modules call each other directly (e.g. chords asks the drill module for its scale) | Simple at first | Modules become coupled, and removing one breaks the others |
  | B. A shared mutable app state that everyone reads and writes | Easy access | No one owns anything, so ordering and timing bugs multiply |
  | C. One controller owns all inputs, the lesson, drills and time, and transmits events, like a MIDI controller. Modules only listen | Each module is independent and testable against a recorded event stream; this matches how musicians think about gear | The event vocabulary must be designed carefully, and every new kind of fact needs a new event |

- **Decision:** C. The controller owns every input: the lesson, drill options and pins, tempo and meter, transport (start, pause, reset), and note edits. It also owns drill dealing, the drill timer, session time and musical time. Modules are output-only. They subscribe to its events and render or play them. A module's only controls are for its own output, such as volume, mute or groove.
- **Consequences:**
  - The event vocabulary becomes the system's main contract (Section 5).
  - Modules can be tested by replaying events.
  - A module that needs a fact the controller doesn't transmit has to wait for the controller to add it. That is deliberate.

### D-2: TypeScript

- **Status:** accepted (Q-43)
- **Context:** The event types, lesson formats and module contract are the contracts between packages (Section 4.3), and lessons are written by hand as data (NG-10).
- **Options:** TypeScript; plain JavaScript with JSDoc comments.
- **Decision:** TypeScript.
- **Consequences:** A build step is needed (Vite already provides one). Mistakes in a lesson file or module show up while writing it, not while practising.

### D-3: Svelte 5 for the UI

- **Status:** accepted (Q-44)
- **Context:** The UI has many controls that must follow the controller's state, draggable panels, three control-surface presentations and custom-drawn module panels, and must stay small (QR-4).
- **Options:** Svelte 5, Preact with Signals, SolidJS, Lit, Vue 3, React, no library. The comparison is under Q-44 in Section 4.5.
- **Decision:** Svelte 5.
- **Consequences:** Modules and the control surface are Svelte components, with styles scoped to each. The pure packages (`theory`, `model`, `events`, `controller`, `curricula`, `instruments`) stay free of Svelte, so they can be tested in Node and survive a future UI change.

### D-4: Instrument add-ons plug into the controller

- **Status:** accepted (Q-45)
- **Context:** Dealing guitar strings and frets is part of making a drill, but D-1 says only the controller makes drills, and modules only listen.
- **Options:** add-ons as controller plug-ins; add-ons as modules.
- **Decision:** An add-on defines its drill parts and how to deal them, and the controller is given it at start-up. Its displays, such as the fretboard, are ordinary modules.
- **Consequences:** A new instrument needs no controller changes (G-5). The add-on interface becomes a second contract to keep stable, next to the event types.

### D-5: One shared audio engine

- **Status:** accepted (Q-46)
- **Context:** Parts on the same step must sound together to within 0.1 ms (QR-1).
- **Options:** one engine and clock shared by all sound modules; an engine per module.
- **Decision:** The shell creates one audio engine (one clock, a master volume and a mixer) and gives it to every sound module.
- **Consequences:** All sound is scheduled against one clock, which is also the controller's clock. Each module still owns its own sounds and volume.

### D-6: Deploy from this repo to GitHub Pages

- **Status:** accepted (Q-47)
- **Context:** Static hosting only (Section 1.5), served at adithyab.in.
- **Options:** this repo's own GitHub Pages; copying the built file into the site repo.
- **Decision:** This repo deploys itself on every push to main, served at adithyab.in/guitar-drills.
- **Consequences:** The site repo needs no copy. Every merge to main is live, so CI must pass before deploying. Refined by D-13.


### D-7: Three shapes, used everywhere

- **Status:** accepted (Q-52)
- **Context:** Many kinds of thing get dealt (key, harmony, targets, rhythm, strings, frets), many things happen in time (drills, bars, beats, chords), and many things get added (lessons, panels, instruments). Giving each its own interface would multiply the code and the learning.
- **Options:** an interface for each kind; a few shared shapes.
- **Decision:** Three shapes: **Part** (pool, order, pin, value), **Span** (start, duration, nested) and **Plug-in** (a folder plus one registration line). See Section 5.
- **Consequences:** The controller needs only three input verbs, and modules only one event shape. A new kind of part, event or plug-in fits an existing shape, or makes us question the design.

### D-8: Controls are plug-ins that mirror modules

- **Status:** accepted (Q-53)
- **Context:** Inputs belong to the controller (D-1), but they still need panels that can be shown, hidden and arranged like module panels (FR-34, FR-35).
- **Options:** one hard-coded control surface; controls as plug-ins with the same shape as modules.
- **Decision:** Controls are plug-ins. A control reads the controller's state and calls its verbs. A module reads events and calls nothing.
- **Consequences:** One layout system arranges every panel. An instrument add-on can bring its own controls, as it brings its own modules.

### D-9: One door for changes, and one way to correct

- **Status:** accepted (Q-56, Q-58)
- **Context:** The timer, R, setting a part and picking a lesson all change the drill, and pausing or a new up next changes events already sent. The old app's race bug came from several paths doing this differently.
- **Options:** handle each input and correction on its own; route all of them through one mechanism.
- **Decision:** Every change makes a **waiting drill**, which starts at the next **boundary** (the next bar line, or the end of the progression for the timer when chords play). Every correction is **cancel, then send again**, with the cancel naming the span types it cuts. See Section 6.
- **Consequences:** One place to test drill changes, and one pattern for modules to handle. Up next is its own `next` span.

### D-10: The ticker runs in a Web Worker

- **Status:** accepted (Section 6.5)
- **Context:** Browsers slow down timers on background pages, which would leave gaps much longer than the 100 ms lookahead (R-2).
- **Options:** a timer on the page; a timer in a Web Worker; a much longer lookahead.
- **Decision:** A Web Worker, hidden inside `platform`'s `Ticker`.
- **Consequences:** Nothing else knows. A longer lookahead stays available as a fallback, at the cost of slower responses to pausing.

### D-11: One versioned saved record, with each plug-in migrating its own settings

- **Status:** accepted (Section 7)
- **Context:** Settings must survive app updates (QR-10), and plug-ins come and go.
- **Options:** one record with central migrations for everything; one record where each plug-in owns its settings' version and migration; separate storage keys per plug-in.
- **Decision:** One record under one key. The shell migrates the record's own shape, and each plug-in migrates its own settings.
- **Consequences:** A plug-in's settings failing to migrate resets only that plug-in. Adding a plug-in needs no change to the shell's migrations.

### D-12: System fonts

- **Status:** accepted (Q-62)
- **Context:** The privacy requirement (QR-11) and offline use (QR-12) both favour no outside requests.
- **Options:** fonts shipped with the app; Google Fonts; each device's system fonts.
- **Decision:** System fonts.
- **Consequences:** No font files and no requests. The app looks slightly different on each platform.

### D-13: Branches, with all three browsers tested before publishing

- **Status:** accepted (Q-64). Refines D-6: the site is published on merges into `main`.
- **Context:** End-to-end tests in three browsers take minutes, and `main` is published automatically.
- **Options:** all three browsers on every push; Chromium on branch pushes and all three before publishing; by hand only.
- **Decision:** Changes are made on branches. Branch pushes run the quick checks and Chromium. Merging into `main` runs all three browsers before publishing.
- **Consequences:** Fast feedback while working, and nothing goes live untested in all three.

### D-14: Vite, Vitest and Playwright

- **Status:** accepted (Q-65)
- **Context:** The app needs a build step for TypeScript and Svelte (D-2, D-3), fast tests in Node (QR-8), and tests in real browsers (QR-7).
- **Options:**
  - Build: Vite (the standard for Svelte); Rollup or esbuild directly.
  - Unit tests: Vitest (shares Vite's setup); Jest.
  - Browser tests: Playwright (Chromium, Firefox and WebKit); Cypress (no WebKit).
- **Decision:** Vite, Vitest and Playwright. The build is ordinary static files, not a single file (see Q-65).
- **Consequences:** One configuration serves the build and the unit tests. Playwright covers all three browser engines.

### D-15: One repository, two apps and shared packages

- **Status:** accepted
- **Context:** A second app, a game that teaches sheet reading on a MIDI guitar, had grown in its own folder. The drills may want to hear the guitar too.
- **Options:**
  - Two apps and shared packages, tied together with npm workspaces.
  - The game in a folder beside the drills, sharing one project.
  - The game in a folder with its own separate project.
  - The game as a screen inside the drills app.
- **Decision:** Two apps and shared packages: `apps/drills`, `apps/game` and `packages/guitar-midi`. Tools used by all of them are set up once, at the top.
- **Consequences:** One install, and one set of checks for everything. Either app can use the MIDI code. Only the drills are published for now.

</details>

---

## 10. Risks and open questions

Six risks, each mitigated or accepted. Every question is resolved except Q-57 (pins when you pick a new lesson), deferred to user testing.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

Six risks, each with a mitigation or an explicit acceptance. Every question raised in the design is listed below with where it was settled; Q-57 is deferred to user testing; all others are resolved.

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-1 | Full modularity ("Every output is a module", G-7), especially draggable panels and independent sound parts, takes more time to build than it saves | Medium | Delays the first usable version | Build the controller and module interface first. Add drag-and-drop last, behind a fixed-layout fallback. Record any compromise as a decision (Section 9) |
| R-2 | Browsers slow down timers in background tabs, so the music could stutter while you read from another tab | Medium | Gaps in the backing | The ticker runs in a Web Worker (Section 6.5), and late spans are skipped rather than played late. Test in all three browsers with the tab hidden |
| R-3 | Synthesised drums, chords and bass sound unconvincing, so the backing isn't worth practising with | Medium | People reach for other tools, and "Musical context" (G-8) fails | Port the old app's sounds first, since they're known to work. Use the manual listening check before each release. A sample-based sound can come later as just another module |
| R-4 | Entering the jazz and neo-soul lessons and tunes' chord changes by hand takes long, and has mistakes | High | Wrong changes, or tracks that arrive late | The lesson contract test (Section 8.1) catches broken lessons. Ship the curricula one at a time, starting with *The Advancing Guitarist* |
| R-5 | Some browsers misreport the output latency (especially over Bluetooth), so displays and sound drift apart | Medium | The fretboard changes slightly before or after you hear it | The diagnostics module (FR-39) shows the reported latency. Accepted for now: a manual offset can be added to that module if it proves a problem |
| R-6 | The design is large for one person, so nothing usable ships for a long time | Medium | Motivation and feedback dry up | Every milestone in Section 11 leaves a working app, and the old app stays live until the new one matches it (Q-66) |

| ID | Open question | Blocks | Owner |
|---|---|---|---|
| ~~Q-1~~ | ~~Are teachers, or students with a teacher, an audience?~~ Resolved: no, fully self-directed for now. | — | Adithya |
| ~~Q-2~~ | ~~Fully offline or installable?~~ Resolved: welcome, not core (a *Could* in Section 2). | — | Adithya |
| ~~Q-3~~ | ~~Keep the name "Guitar Drills", or choose an instrument-neutral name?~~ Resolved: keep "Guitar Drills" for now. | — | Adithya |
| ~~Q-4~~ | ~~Practice history in this version?~~ Resolved: not needed. | — | Adithya |
| ~~Q-5~~ | ~~Readable-from distance for G-4~~ Resolved: the app scales up and down easily. | — | Adithya |
| ~~Q-6~~ | ~~Listening to the player~~ Resolved: never. | — | Adithya |
| ~~Q-7~~ | ~~Data files enough for lessons?~~ Resolved: yes. | — | Adithya |
| ~~Q-8~~ | ~~Groove: drums setting or controller input?~~ Resolved: the controller outputs a genre, and modules interpret it. | — | Adithya |
| ~~Q-9~~ | ~~Is the first module list right?~~ Resolved: Yes. | — | Adithya |
| ~~Q-10~~ | ~~Bass: own module, or part of drone and chords?~~ Resolved: Own module. | — | Adithya |
| ~~Q-11~~ | ~~Can a lesson set defaults for musical time and modules?~~ Resolved: Yes (FR-33). | — | Adithya |
| ~~Q-12~~ | ~~Are the timing, size and scaling numbers right?~~ Resolved: Yes. | — | Adithya |
| ~~Q-13~~ | ~~Is the browser support target enough?~~ Resolved: Firefox, Chromium, Safari. | — | Adithya |
| ~~Q-14~~ | ~~Is the new goal G-8 Musical context right, and the split of requirements between goals?~~ Resolved: Yes. | — | Adithya |
| ~~Q-15~~ | ~~Control surface panels arrangeable?~~ Resolved: yes. | — | Adithya |
| ~~Q-16~~ | ~~Keep the drill display module too?~~ Resolved: yes. | — | Adithya |
| ~~Q-17~~ | ~~Which control surface presentations?~~ Resolved: compact, expanded and stage. | — | Adithya |
| ~~Q-18~~ | ~~Chords lasting more or less than a bar?~~ Resolved: Yes, everything in beats. | — | Adithya |
| ~~Q-19~~ | ~~Is the key the tonic or the parent major key?~~ Resolved: The tonic. | — | Adithya |
| ~~Q-20~~ | ~~Fixed genre vocabulary, or can curricula add genres?~~ Resolved: Fixed; unknown genres ignored, with a warning. | — | Adithya |
| ~~Q-21~~ | ~~Guitar limits: 6 strings, standard tuning, frets 0 to 15?~~ Resolved: Yes. | — | Adithya |
| ~~Q-22~~ | ~~Can a drill's subject be a chord or a progression, not just a scale?~~ Resolved: Yes. | — | Adithya |
| ~~Q-23~~ | ~~Can each chord carry its own scale?~~ Resolved: Yes, no fallback unless the lesson says so. | — | Adithya |
| ~~Q-24~~ | ~~Can a pool deal in order (cycle of 4ths)?~~ Resolved: Yes. | — | Adithya |
| ~~Q-25~~ | ~~Can a drill name target notes (3rds and 7ths)?~~ Resolved: Yes. | — | Adithya |
| ~~Q-26~~ | ~~Is the jazz curriculum's lesson list right as a first version?~~ Resolved: Not yet; J.7 added (Q-32 to Q-35). | — | Adithya |
| ~~Q-27~~ | ~~How to deal "all the modes of C diatonic": parent scale part, or fixed harmony entries?~~ Resolved: A parent scale part. | — | Adithya |
| ~~Q-28~~ | ~~Lesson 1.1: one mode per drill, or all seven in one drill?~~ Resolved: One mode per drill. | — | Adithya |
| ~~Q-29~~ | ~~Should the rhythm preset be rhythm only, with harmony moving to the drill format?~~ Resolved: Yes, rhythm and harmony are separate. | — | Adithya |
| ~~Q-30~~ | ~~Lesson 1.1: modes in order or shuffled?~~ Resolved: in order. | — | Adithya |
| ~~Q-31~~ | ~~Do 1.2 to 1.6 use C diatonic?~~ Resolved: 1.1 and 1.2 yes; variants 1.1a, 1.2a and 1.3 onwards use all keys. | — | Adithya |
| ~~Q-32~~ | ~~Should a tune be a progression with a whole form?~~ Resolved: yes. | — | Adithya |
| ~~Q-33~~ | ~~Drill length in choruses for tunes?~~ Resolved: yes. | — | Adithya |
| ~~Q-34~~ | ~~Which tunes, with changes entered by us?~~ Resolved: yes. | — | Adithya |
| ~~Q-35~~ | ~~Replace "Jazz foundations" with the research tracks?~~ Resolved: yes. | — | Adithya |
| ~~Q-36~~ | ~~Swing: 0.5–0.8, 8ths or 16ths, optionally following tempo?~~ Resolved: yes. | — | Adithya |
| ~~Q-37~~ | ~~Per-instrument timing in modules, not the rhythm parts?~~ Resolved: yes. | — | Adithya |
| ~~Q-38~~ | ~~All research concepts in the model from the start?~~ Resolved: yes. | — | Adithya |
| ~~Q-39~~ | ~~Lesson 1.2: modes of C major in order?~~ Resolved: yes. | — | Adithya |
| ~~Q-40~~ | ~~Should the parent scale become a kind of subject pool?~~ Resolved: yes. | — | Adithya |
| ~~Q-41~~ | ~~Rhythm as drill parts instead of a preset?~~ Resolved: yes. | — | Adithya |
| ~~Q-42~~ | ~~Key changes inside progressions?~~ Resolved: the key is part of the harmony, and can change partway through a progression or tune. | — | Adithya |
| ~~Q-43~~ | ~~TypeScript or JavaScript?~~ Resolved: TypeScript. | — | Adithya |
| ~~Q-44~~ | ~~Which UI library?~~ Resolved: Svelte 5. | — | Adithya |
| ~~Q-48~~ | ~~Cancel event when pausing or dealing by hand?~~ Resolved: yes. | — | Adithya |
| ~~Q-49~~ | ~~Show displays when the sound is heard (latency compensation)?~~ Resolved: yes. | — | Adithya |
| ~~Q-50~~ | ~~Sound parts keep playing when their panel is hidden?~~ Resolved: yes. | — | Adithya |
| ~~Q-51~~ | ~~Rename "Module design" to "Package design" in the skill template too?~~ Resolved: only in this doc. | — | Adithya |
| ~~Q-52~~ | ~~Build the design from three shapes (part, span, plug-in)?~~ Resolved: yes. | — | Adithya |
| ~~Q-53~~ | ~~Controls as plug-ins mirroring modules (reopens Section 4)?~~ Resolved: yes. | — | Adithya |
| ~~Q-54~~ | ~~Derive the drill timer from the drill span?~~ Resolved: yes. | — | Adithya |
| ~~Q-45~~ | ~~Instrument add-ons plug into the controller?~~ Resolved: yes. | — | Adithya |
| ~~Q-46~~ | ~~One shared audio engine for all sound modules?~~ Resolved: yes. | — | Adithya |
| ~~Q-47~~ | ~~Deploy from this repo to adithyab.in/guitar-drills?~~ Resolved: yes. | — | Adithya |
| ~~Q-55~~ | ~~Where does the music pick up after a pause?~~ Resolved: the start of the bar you paused in; ringing notes fade. | — | Adithya |
| ~~Q-56~~ | ~~Do changes by hand wait for the end of the progression?~~ Resolved: no, next bar line. FR-13 updated. | — | Adithya |
| Q-57 | What happens to pins when you pick a new lesson? Deferred to user testing. | Nothing now (user testing) | Adithya |
| ~~Q-58~~ | ~~Cancel naming span types, and up next as its own span?~~ Resolved: yes (lowest cost). Section 5.2 updated. | — | Adithya |
| ~~Q-59~~ | ~~On return, the drill you were on, or a fresh one?~~ Resolved: the drill you were on, timer full. | — | Adithya |
| ~~Q-60~~ | ~~Each presentation remembers its own arrangement?~~ Resolved: yes. | — | Adithya |
| ~~Q-61~~ | ~~Export and import settings?~~ Resolved: not now. | — | Adithya |
| ~~Q-62~~ | ~~Which fonts?~~ Resolved: system fonts. | — | Adithya |
| ~~Q-63~~ | ~~A diagnostics module for timing health?~~ Resolved: yes, off by default (FR-39). | — | Adithya |
| ~~Q-64~~ | ~~When do end-to-end tests run in all three browsers?~~ Resolved: Chromium on branch pushes, all three before publishing. | — | Adithya |
| ~~Q-65~~ | ~~Build tools, and the build's shape?~~ Resolved: Vite, Vitest, Playwright; ordinary static files. | — | Adithya |
| ~~Q-66~~ | ~~When does the new app replace the old one?~~ Resolved: retired at the end of M3. | — | Adithya |
| ~~Q-67~~ | ~~Jazz and neo-soul before layout?~~ Resolved: yes. | — | Adithya |

</details>

---

## 11. Delivery plan

Six milestones, each published: M0 an empty app, M1 the timeline, M2 guitar and harmony, M3 the backing band (the old app retires), M4 jazz and neo-soul, M5 layout.

<details>
<summary><b>✅ Agreed</b> · show section</summary>

Six milestones. Each leaves a working app that's published, and the riskiest part, the controller's timing, comes first. Each milestone has the same parts: what it proves, the tasks, and when it's done.

The current *Advancing Guitarist Drills* app stays live until the new one matches it, at the end of M3 (Q-66).

### M0: An empty app, published

- **Proves:** the pipeline works end to end, before there's anything to break.
- **Tasks:**
  - [x] Create the GitHub repo `adithya-badidey/guitar-drills` (public).
  - [x] Set up TypeScript, Svelte 5, Vite, Vitest, Playwright, ESLint and Prettier (D-14), and remove `vite-plugin-singlefile`, which the static-file build doesn't need.
  - [x] Create the folder layout of Section 4.3 and 5.5, with empty packages.
  - [x] Add the GitHub Actions checks and deploy (Section 8.6, D-13), and the size budget.
  - [x] Move the research report into `docs/research/`.
- **Done when:** a page saying "Guitar Drills" is live at adithyab.in/guitar-drills, published by a merge into `main` with every check passing.

### M1: The timeline

- **Proves:** the controller, the event stream and the audio engine keep time (QR-1, QR-2), including in a background tab (R-2).
- **Tasks:**
  - [x] `theory`: notes, spelling, keys, scales and modes.
  - [x] `model`: part, pool, lesson and drill, with validators.
  - [x] `events`: spans, cancel and the event stream.
  - [x] `controller`: dealing, pins and pools, the transport, the waiting drill and boundaries, cancel, late ticks. Tested with a fake clock.
  - [x] `platform`: audio engine, clock, ticker in a Web Worker.
  - [x] Modules: click, beat lights, timer display, drill display, cues, diagnostics.
  - [x] Controls: transport, lesson picker, drill length.
  - [x] Lessons 1.1 and 1.1a, with a fixed tempo.
- **Done when:** you can practise the modes of C to a click with a drill timer, and the timing tests pass in all three browsers.

### M2: Guitar and harmony

- **Proves:** the instrument add-on shape (D-4) and the harmony model.
- **Tasks:**
  - [x] The guitar add-on: strings and frets parts, dealing, its controls, and the fretboard module.
  - [x] Controls for every pool and pin, and scale editing (FR-5).
  - [x] Drone and scale naming modules.
  - [x] All of *The Advancing Guitarist* 1.1 to 1.6, including the "a" variants and 1.6's rotation.
  - [x] The saved record and its first migration test (Section 7).
- **Done when:** the whole *Advancing Guitarist* curriculum can be practised over a drone, and settings survive a reload.

### M3: The backing band

- **Proves:** musical context (G-8), and parity with the old app.
- **Tasks:**
  - [x] Rhythm parts: tempo, meter, genre and swing pools.
  - [x] Drums, chords and bass modules, porting the old app's grooves and comping.
  - [x] Progressions from the drill's scale, the progression display, and drill changes at the end of the progression.
  - [ ] Manual listening check in every genre (Section 8.1).
- **Done when:** everything the old app does, the new one does, and the old app can be retired.

### M4: Jazz and neo-soul

- **Proves:** the model holds for a second and third curriculum (Section 3.6).
- **Tasks:**
  - [x] Chord functions, keys that change partway, chords with their own scales, target notes, approaches, voicings and texture.
  - [x] Tunes with forms, and drill length in choruses.
  - [x] The jazz and neo-soul curricula from the research, one track at a time (R-4).
- **Done when:** both tracks can be practised end to end, over the right feel.

### M5: Layout

- **Proves:** every panel is arrangeable (FR-18, FR-19, FR-35). This comes last because of R-1.
- **Tasks:**
  - [x] Show, hide and reorder panels, with keyboard controls.
  - [x] Compact, expanded and stage presentations, each with its own arrangement.
  - [x] User scale and themes.
  - [x] Drag and drop.
- **Done when:** all three presentations work and survive a reload, and dragging works in all three browsers.

### As built

Where the code differs from Sections 4 and 5, and why. Each is small, and each follows the three shapes.

- **One parts control for every part.** Instead of each instrument shipping its own pool controls, one control (`controls/parts`) edits any part, and the shell gives each instrument a panel of it. This is the payoff of the Part shape (D-7). `Instrument.controls` stays for anything instrument-specific.
- **More parts.** Besides the parts in Section 5.1: `backing` (what the backing plays), `harmony.progression` (the template for a scale's chords), `harmony.pace` (harmonic rhythm, K7), `targets` (K4, K5) and `voicing` (K9, K12, as a prompt for now).
- **A part definition describes its options.** `PartDefinition` gained `options` (everything a pool can be widened to), `range` (for numbers) and `accepts` (values settable by hand outside the pool, such as an edited scale).
- **The drill span says whether the timer is counting.** Its data carries `running` and `elapsed`, so a display can freeze the timer while paused or count up with no limit.
- **The audio engine offers voices, not nodes.** Modules ask for a `tone` or `noise` with an envelope and filter, which lets the fake engine record every sound for timing tests.
- **A lesson can have a length.** `Lesson.drills` says how many drills it lasts; without it, drills keep coming as before. Each new drill (dealt by the timer or by hand once you have started) is a step; changing a part of the current drill is not. After the last drill's time is up, the lesson ends at a bar line, after a whole pass through the progression. The transport goes back to ready and says the lesson is complete, and the lesson's first drill is dealt again, so Start goes through it once more. The drill span carries `step` and `steps` for "Drill 4 of 6", and the state carries `progress`. J4 uses it: six drills, each key once with the long vamp and once with the short one.
- **A count-in, as an option.** The Practice panel's Count-in (none, 1 bar or 2 bars) sends `count` spans before bar 1, at the drill's tempo and meter, when you press Start, or Reset while playing. Unless you switch off 'Count in between drills too', it also comes before each new drill that starts while the music plays: the band stops at the drill's boundary, the click counts in, and the new drill starts at bar 1 with its full time. The click module always plays them, whatever its own settings; nothing else does. The drill timer starts at bar 1. Pausing during the count-in cancels the rest of it. There is no count-in when musical time is off, or when the music is already running (musical time "always").
- **The band can stop.** A new part, `rhythm.gap` ("Band stops" in the Rhythm panel), says how many bars the band plays and how many it then rests, counted from each drill's bar 1. It is the first piece of the pass plan. The controller still sends every bar and beat, and marks the silent bars with `resting`; every sound module (the click included) keeps quiet in them, and the beat lights go dark, so nothing keeps time for you. J1 uses three bars on, one off.
- **Playing outside.** Three lessons after the 28 from the research: J29 sidestepping, J30 implying the V, J31 symmetrical and altered colours. Each is eight bars on one minor chord, with its scale at home for four bars, outside for two, and home for two. For this, a progression step's scale can start on another degree above the chord's root (`altered@5`), and a step can be marked `outside`, which drops its target notes. The Progression panel names each chord's own scale, and says Outside or Home when a progression goes outside. A `watch` link can point to one particular video.
- **Q-57 (pins on a lesson change), provisionally:** pins are kept where their value fits the new lesson's pools. It lives in one function, `carryPins`, for user testing to settle.
- **Not done yet:** the manual listening check in M3 needs ears.

### Later (Could)

- [ ] Notation module (FR-38).
- [ ] Offline use and installing the app (QR-12).

### 11.1 Open questions

All resolved.

| ID | Question | Options | Recommendation |
|---|---|---|---|
| ~~Q-65~~ | ~~Build and test tools, and the build's shape~~ | Resolved: Vite, Vitest and Playwright, building ordinary static files (D-14) | |
| ~~Q-66~~ | ~~When does the new app replace the old *Advancing Guitarist Drills*?~~ | Resolved: both stay live, and the old one is retired at the end of M3 | |
| ~~Q-67~~ | ~~Jazz and neo-soul (M4) before layout (M5)?~~ | Resolved: yes | |

</details>

---

## 12. Review

> [!NOTE]
> Not yet written.

<!-- Review mode only. Delete in design mode until the first review. -->

**Reviewed:** `<commit / branch / PR>` against `<this doc vX | spec | principles only>` on YYYY-MM-DD.

### 12.1 Traceability

| Requirement | Implemented in | Tested by | Status |
|---|---|---|---|
| FR-1 | `path/to/file:line` | `tests/...` | ✅ met / ⚠️ partial / ❌ missing |

### 12.2 Findings

| # | Severity | Location | Finding | Breaks | Fix |
|---|---|---|---|---|---|
| 1 | blocker / major / minor / nit | `path:line` | | FR-x / principle | |

### 12.3 Verdict

<!-- One paragraph: ready / ready with fixes / needs redesign, and the three things that matter most. -->

---

## 13. Glossary and references

> [!NOTE]
> Not yet written.

| Term | Meaning |
|---|---|
| Controller | The single core. It reads the lesson, deals drills, keeps practice and musical time, and transmits events (D-1) |
| Module | A self-contained output that listens to the controller's events. It has a UI panel, and optionally a sound part. It never changes the drill or the timeline |
| Rhythm | The rhythm parts of a drill: tempo, meter, genre and swing, each dealt from a pool or pinned |
| Control surface | The controller's own inputs: lesson, drill options, pins, tempo, meter, transport, note edits. Not modules |
| Event | A message from the controller, such as a drill change, chord change, bar or beat, carrying the time it takes effect |

### References

- Research report: [Jazz and neo soul curriculum](research/jazz-and-neo-soul-curriculum.md). It covers teaching order, the full Jazz and Neo-soul tracks, the concepts K1 to K22, the backing engine and the reading track, with sources.
