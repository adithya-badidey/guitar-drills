import { Band, COUNT_IN } from './audio/band';
import { Synth } from './audio/synth';
import { buildChart, type Chart } from './game/chart';
import { LevelView } from './game/level';
import { Run } from './game/run';
import { drawText } from './gfx/font';
import { drawHero } from './gfx/sprites';
import { drawIsland, drawScenery, drawValley, H, W } from './gfx/scenery';
import { Guitar, keyNote, type NoteIn } from './input/input';

const canvas = document.querySelector<HTMLCanvasElement>('#screen')!;
const g = canvas.getContext('2d')!;
g.imageSmoothingEnabled = false;
/** Whole steps only, so every pixel stays square. */
function fit(): void {
  const scale = Math.max(1, Math.floor(Math.min(innerWidth / W, innerHeight / H)));
  canvas.style.width = `${W * scale}px`;
  canvas.style.height = `${H * scale}px`;
}
addEventListener('resize', fit);
fit();

// --- Settings -------------------------------------------------------------
const KEYS = ['C', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'B', 'E', 'A', 'D', 'G'];
const TEMPOS = [60, 72, 84, 96, 112, 130];
const settings = {
  key: 'C',
  tempo: 72,
  /** play your guitar's notes through the game's synth too */
  guitarSound: false,
  /** how late the guitar's notes arrive, in seconds, from the timing check */
  delay: 0.03,
  best: {} as Record<string, number>,
};
try {
  const saved = JSON.parse(localStorage.getItem('chord-runner') ?? '{}') as Partial<
    typeof settings
  >;
  Object.assign(settings, saved);
  if (!KEYS.includes(settings.key)) settings.key = 'C';
  if (!TEMPOS.includes(settings.tempo)) settings.tempo = 72;
} catch {
  // Unreadable settings: keep the defaults.
}
const save = () => {
  try {
    localStorage.setItem('chord-runner', JSON.stringify(settings));
  } catch {
    // Private windows may refuse; the game still works.
  }
};
const cycle = <T>(list: readonly T[], value: T, by: number): T =>
  list[(list.indexOf(value) + by + list.length) % list.length]!;
const keyName = (k: string) => k.replace(/b$/, '♭');
const bestKey = () => `${settings.key}-${settings.tempo}`;

// --- Sound and guitar -----------------------------------------------------
let synth: Synth | null = null;
const guitar = new Guitar(onNote);
/** Browsers allow sound only after a click or key press. */
function wake(): Synth {
  synth ??= new Synth();
  if (synth.ctx.state !== 'running' && !(screen.name === 'play' && screen.paused))
    void synth.ctx.resume();
  void guitar.connect();
  return synth;
}
/** The audio time at which a note was struck, as you heard the band at that moment. */
function heardAt(n: NoteIn): number {
  const s = synth!;
  const ago = Math.max(0, (performance.now() - n.time) / 1000);
  return s.ctx.currentTime - ago - s.latency - (n.from === 'guitar' ? settings.delay : 0);
}

// --- Screens --------------------------------------------------------------
type Summary = ReturnType<Run['summary']>;
type Screen =
  | { name: 'title'; row: number }
  | { name: 'check'; last: NoteIn | null }
  | { name: 'timing'; zero: number; sent: number; offs: number[]; result: number | null }
  | {
      name: 'play';
      chart: Chart;
      run: Run;
      view: LevelView;
      band: Band;
      paused: boolean;
      demo: boolean;
      demoAt: number;
    }
  | {
      name: 'results';
      summary: Summary;
      score: number;
      coins: number;
      record: boolean;
    };
let screen: Screen = { name: 'title', row: 0 };
let frame = 0;

/** ?laps=2 makes a short level, for trying things out. */
const LAPS = Math.max(1, Number(new URLSearchParams(location.search).get('laps')) || 8);

function play(demo = false): void {
  const s = wake();
  const chart = buildChart(settings.key, settings.tempo, LAPS);
  const run = new Run(chart);
  const zero = s.ctx.currentTime + 0.25 + (COUNT_IN * 60) / chart.tempo;
  screen = {
    name: 'play',
    chart,
    run,
    view: new LevelView(chart, run),
    band: new Band(s, chart, zero),
    paused: false,
    demo,
    demoAt: 0,
  };
}
function timing(): void {
  const s = wake();
  screen = { name: 'timing', zero: s.ctx.currentTime + 0.6, sent: 0, offs: [], result: null };
}
function toTitle(): void {
  if (screen.name === 'play' && synth) {
    // Drop anything still scheduled by starting again with a fresh sound engine.
    void synth.ctx.close();
    synth = null;
  }
  screen = { name: 'title', row: 0 };
}
function pause(on: boolean): void {
  if (screen.name !== 'play' || !synth) return;
  screen.paused = on;
  // The whole game follows the audio clock, so stopping it stops everything.
  void (on ? synth.ctx.suspend() : synth.ctx.resume());
}

const GRID = 0.6;
const TAPS = 12;
const rows: { label: () => string; go: () => void; turn?: (by: number) => void }[] = [
  { label: () => 'Start', go: () => play() },
  {
    label: () => `Key      < ${keyName(settings.key)} >`,
    go: () => rows[1]!.turn!(1),
    turn: (by) => void (settings.key = cycle(KEYS, settings.key, by)),
  },
  {
    label: () => `Tempo    < ${settings.tempo} >`,
    go: () => rows[2]!.turn!(1),
    turn: (by) => void (settings.tempo = cycle(TEMPOS, settings.tempo, by)),
  },
  {
    label: () => `Guitar sound  ${settings.guitarSound ? 'on' : 'off'}`,
    go: () => rows[3]!.turn!(1),
    turn: () => void (settings.guitarSound = !settings.guitarSound),
  },
  { label: () => 'Check my guitar', go: () => void (screen = { name: 'check', last: null }) },
  { label: () => 'Set my timing', go: timing },
  { label: () => 'Watch a demo', go: () => play(true) },
];
const ROW_Y = 104;
const ROW_H = 12;

// --- Input ----------------------------------------------------------------
function onNote(n: NoteIn): void {
  if (!synth || synth.ctx.state !== 'running') return;
  const now = synth.ctx.currentTime;
  if (n.from === 'keys' || settings.guitarSound) synth.lead(now, n.midi, n.velocity);
  if (screen.name === 'check') screen.last = n;
  else if (screen.name === 'timing') {
    if (screen.result !== null || n.velocity < 25) return;
    // Measured with no correction, against the nearest click.
    const t = heardAt(n) + (n.from === 'guitar' ? settings.delay : 0) - screen.zero;
    const click = Math.round(t / GRID);
    if (click >= 4 && click < TAPS) screen.offs.push(t - click * GRID);
  } else if (screen.name === 'play' && !screen.demo) take(screen, n.midi, n.velocity, heardAt(n));
}
function take(
  s: Extract<Screen, { name: 'play' }>,
  midi: number,
  velocity: number,
  heard: number,
): void {
  const beat = (heard - s.band.zero) / s.band.spb;
  const before = s.run.landings.length;
  const result = s.run.play({ midi, velocity, beat });
  if (!result || beat < -0.4) return;
  s.view.note(beat, midi, result.tone, result.coin);
  const now = synth!.ctx.currentTime;
  const waiting = result.landing && result.landing.index >= before;
  if (waiting && result.tone === 'guide') synth!.high(now, midi, s.run.combo);
  else if (waiting && result.tone === 'chord') synth!.mid(now);
  else if (result.coin) synth!.coin(now);
}

addEventListener('keydown', (e) => {
  const first = !synth;
  const s = wake();
  if (e.key === 'Escape') return toTitle();
  if (screen.name === 'title') {
    const row = rows[screen.row]!;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      screen.row = (screen.row + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      s.blip();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      row.turn?.(e.key === 'ArrowRight' ? 1 : -1);
      save();
      s.blip();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      s.blip();
      row.go();
      save();
    }
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    if (e.repeat) return;
    if (screen.name === 'play') pause(!screen.paused);
    else if (screen.name === 'results') play();
    else toTitle();
    return;
  }
  const n = keyNote(e);
  if (n && !first) onNote(n);
});
canvas.addEventListener('pointerdown', (e) => {
  const s = wake();
  if (screen.name === 'title') {
    const r = canvas.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * H;
    const i = Math.floor((y - ROW_Y + 2) / ROW_H);
    if (rows[i]) {
      screen.row = i;
      s.blip();
      rows[i]!.go();
      save();
    }
  } else if (screen.name === 'play') pause(!screen.paused);
  else if (screen.name === 'results') play();
  else toTitle();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause(true);
});

// --- Sound is scheduled off the drawing loop, so a slow frame can't upset the band ---
setInterval(() => {
  if (!synth || synth.ctx.state !== 'running') return;
  if (screen.name === 'play') screen.band.tick();
  if (screen.name === 'timing' && screen.result === null) {
    while (screen.sent < TAPS && screen.zero + screen.sent * GRID < synth.ctx.currentTime + 0.2) {
      synth.stick(screen.zero + screen.sent * GRID, screen.sent % 4 === 0);
      screen.sent++;
    }
  }
}, 25);

// --- Drawing --------------------------------------------------------------
function drawTitle(row: number): void {
  drawScenery(g, frame * 0.6, 0);
  drawValley(g, frame * 0.6, 200, frame);
  drawText(g, 'Chord', W / 2, 26, { scale: 4, align: 'center', color: '#f8d848' });
  drawText(g, 'Runner', W / 2, 58, { scale: 4, align: 'center', color: '#f08050' });
  g.fillStyle = '#181028';
  g.fillRect(56, ROW_Y - 7, 144, rows.length * ROW_H + 10);
  g.strokeStyle = '#e8b030';
  g.strokeRect(57.5, ROW_Y - 5.5, 141, rows.length * ROW_H + 7);
  rows.forEach((r, i) => {
    const on = i === row;
    if (on && frame % 40 < 28)
      drawText(g, '▶', 62, ROW_Y + i * ROW_H, { color: '#f8d848', shadow: null });
    drawText(g, r.label(), 72, ROW_Y + i * ROW_H, {
      color: on ? '#f8d848' : '#c8c0d8',
      shadow: null,
      chord: false,
    });
  });
  drawHero(g, `run${(frame >> 3) % 4}`, 28, 202);
  drawText(g, guitarLine(), W / 2, 207, { align: 'center' });
  const best = settings.best[bestKey()];
  if (best) drawText(g, `Best ${best}`, W / 2, 90, { align: 'center', color: '#f8f8f0' });
}
function guitarLine(): string {
  switch (guitar.state.kind) {
    case 'connected':
      return `${guitar.state.name.replace(/ TP Guitar$/i, '')} ready`;
    case 'waiting':
      return 'Press any key to begin';
    case 'none':
      return 'No guitar found: use keys A to K';
    case 'blocked':
      return 'Allow MIDI in the browser';
    case 'unsupported':
      return 'No MIDI here: try Chrome or Firefox';
  }
}
function panel(title: string): void {
  drawScenery(g, frame * 0.3, 1);
  g.fillStyle = '#181028';
  g.fillRect(16, 16, W - 32, H - 32);
  g.strokeStyle = '#e8b030';
  g.strokeRect(17.5, 17.5, W - 35, H - 35);
  drawText(g, title, W / 2, 26, { scale: 2, align: 'center', color: '#f8d848', shadow: null });
}
const NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
function drawCheck(last: NoteIn | null): void {
  panel('Check');
  drawText(g, guitarLine(), W / 2, 50, { align: 'center', shadow: null });
  drawText(g, last ? NAMES[last.midi % 12]! : '?', W / 2, 68, {
    scale: 5,
    align: 'center',
    color: '#f08050',
    shadow: null,
    chord: true,
  });
  if (last)
    drawText(
      g,
      last.string ? `String ${last.string}  fret ${last.fret}` : 'Computer keyboard',
      W / 2,
      112,
      { align: 'center', shadow: null },
    );
  // A little neck: string 1 on top, as you see it in tab.
  for (let s = 0; s < 6; s++) {
    g.fillStyle = last?.string === s + 1 ? '#f8d848' : '#685878';
    g.fillRect(36, 134 + s * 8, 184, 1);
  }
  for (let f = 0; f <= 22; f++) {
    g.fillStyle = f === 0 ? '#f8f8f0' : '#483c58';
    g.fillRect(36 + f * 8, 134, 1, 41);
    if ([3, 5, 7, 9, 12, 15, 17, 19, 21].includes(f)) {
      g.fillStyle = '#c8c0d8';
      g.fillRect(36 + f * 8 - 5, 180, 2, 2);
    }
  }
  if (last?.string && last.fret !== null) {
    g.fillStyle = '#f08050';
    g.fillRect(36 + last.fret * 8 - (last.fret ? 7 : 3), 131 + (last.string - 1) * 8, 6, 6);
  }
  drawText(g, 'Enter to go back', W / 2, 192, { align: 'center', color: '#9890b8', shadow: null });
}
const median = (list: readonly number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!;
function drawTiming(s: Extract<Screen, { name: 'timing' }>): void {
  panel('Timing');
  const lines = ['Play one note on every click.', 'The first four are just to listen.'];
  lines.forEach((l, i) => drawText(g, l, W / 2, 56 + i * 12, { align: 'center', shadow: null }));
  const t = synth ? synth.ctx.currentTime - synth.latency - s.zero : 0;
  const n = Math.floor(t / GRID);
  for (let i = 0; i < TAPS; i++) {
    g.fillStyle = i === n ? '#f8f8f0' : i < n ? '#e8b030' : i < 4 ? '#383050' : '#584c70';
    g.fillRect(44 + i * 14, 96, 10, 10);
  }
  if (s.result === null && t > TAPS * GRID + 0.2) {
    if (s.offs.length >= 5) {
      s.result = median(s.offs);
      settings.delay = Math.max(-0.05, Math.min(0.2, s.result));
      save();
    } else s.result = NaN;
  }
  if (s.result !== null) {
    const ms = Math.round(s.result * 1000);
    drawText(
      g,
      Number.isNaN(s.result)
        ? 'Not enough notes'
        : `${Math.abs(ms)} ms ${ms < 0 ? 'early' : 'late'}`,
      W / 2,
      124,
      { scale: Number.isNaN(s.result) ? 1 : 2, align: 'center', color: '#f08050', shadow: null },
    );
    drawText(
      g,
      Number.isNaN(s.result) ? 'Go back and try again.' : 'Saved. The game allows for it.',
      W / 2,
      150,
      { align: 'center', shadow: null },
    );
  }
  drawText(g, 'Enter to go back', W / 2, 192, { align: 'center', color: '#9890b8', shadow: null });
}
function drawResults(s: Extract<Screen, { name: 'results' }>): void {
  panel('Level clear');
  const m = s.summary;
  const line = (label: string, value: string, y: number, color = '#f8f8f0') => {
    drawText(g, label, 30, y, { color: '#9890b8', shadow: null });
    drawText(g, value, 156, y, { color, shadow: null, chord: true, align: 'right' });
  };
  line('Score', String(s.score), 52);
  line('High roads', `${m.high}/${m.total}`, 64);
  line('Coins', String(s.coins), 76);
  const ms = m.average === null ? null : Math.round(m.average);
  line(
    'Timing',
    ms === null ? '-' : ms === 0 ? 'SPOT ON' : `${Math.abs(ms)} MS ${ms < 0 ? 'EARLY' : 'LATE'}`,
    88,
  );
  drawText(g, m.rank, 200, 52, { scale: 6, align: 'center', color: '#f8d848', shadow: '#704028' });
  drawText(g, 'Your landings by chord', 30, 108, { color: '#9890b8', shadow: null });
  m.chords.forEach((c, i) => {
    const y = 122 + i * 14;
    drawText(g, c.symbol, 30, y, { chord: true, shadow: null });
    for (let k = 0; k < c.of; k++) {
      g.fillStyle = k < c.high ? '#e8b030' : '#403858';
      g.fillRect(84 + k * 11, y, 9, 7);
    }
    drawText(g, c.guideNames.join(' '), 226, y, {
      align: 'right',
      chord: true,
      color: '#f8d848',
      shadow: null,
    });
  });
  const tip =
    m.high === m.total
      ? 'Every landing! Try it faster.'
      : `Next: find ${m.weakest.guideNames.join(' or ')}`;
  drawText(g, s.record ? 'New best score!' : tip, W / 2, 170, {
    align: 'center',
    color: '#f08050',
    shadow: null,
  });
  drawText(g, 'Enter: again   Esc: menu', W / 2, 192, {
    align: 'center',
    color: '#9890b8',
    shadow: null,
  });
}

/** Plays itself, well but not perfectly, to show how it works. */
function demoNotes(s: Extract<Screen, { name: 'play' }>, beat: number): void {
  while (s.demoAt <= beat && s.demoAt < s.chart.beats) {
    const seg = s.chart.segments.findLast((x) => x.beat <= s.demoAt + 0.01)!;
    const step = Math.round((s.demoAt - seg.beat) * 2);
    const slip = seg.index % 7 === 4;
    const pcs = [...seg.guide, ...seg.plain];
    const pc =
      step === 0
        ? slip
          ? seg.plain[0]!
          : seg.guide[seg.index % 2]!
        : pcs[(step * 3 + seg.index) % 4]!;
    const midi = 60 + (pc % 12) + (step % 3 === 2 ? 12 : 0);
    if (seg.index % 11 !== 7 || step > 0) {
      synth!.lead(synth!.ctx.currentTime, midi, 70);
      take(s, midi, 90, s.band.zero + s.demoAt * s.band.spb + 0.02);
    }
    s.demoAt += step === 0 ? 1 : [0.5, 0.5, 1, 1.5][(step + seg.index) % 4]!;
    const next = s.chart.segments[seg.index + 1];
    if (next && s.demoAt > next.beat - 0.5) s.demoAt = next.beat;
  }
}

let stillShown = false;
function draw(): void {
  // Paused: leave the last picture up, with nothing moving.
  const still = screen.name === 'play' && screen.paused && synth?.ctx.state === 'suspended';
  if (still && stillShown) return void requestAnimationFrame(draw);
  stillShown = still;
  frame++;
  g.clearRect(0, 0, W, H);
  switch (screen.name) {
    case 'title':
      drawTitle(screen.row);
      break;
    case 'check':
      drawCheck(screen.last);
      break;
    case 'timing':
      drawTiming(screen);
      break;
    case 'results':
      drawResults(screen);
      break;
    case 'play': {
      const s = screen;
      const beat = (synth!.ctx.currentTime - synth!.latency - s.band.zero) / s.band.spb;
      if (s.demo) demoNotes(s, beat);
      for (const l of s.run.advance(beat)) {
        s.view.landed(l);
        if (l.route === 'low') synth!.miss(synth!.ctx.currentTime);
      }
      s.view.draw(g, beat);
      if (s.demo && frame % 60 < 40) drawText(g, 'Demo', W - 5, 38, { align: 'right' });
      if (s.paused) {
        g.fillStyle = '#181028';
        g.fillRect(48, 92, 160, 40);
        drawText(g, 'Paused', W / 2, 98, {
          scale: 2,
          align: 'center',
          color: '#f8d848',
          shadow: null,
        });
        drawText(g, 'Enter: go on   Esc: quit', W / 2, 119, { align: 'center', shadow: null });
      }
      if (beat > s.chart.beats + 3) {
        if (s.demo) toTitle();
        else {
          const old = settings.best[bestKey()] ?? 0;
          const record = s.run.score > old;
          if (record) settings.best[bestKey()] = s.run.score;
          save();
          screen = {
            name: 'results',
            summary: s.run.summary(),
            score: s.run.score,
            coins: s.run.coins,
            record: record && old > 0,
          };
        }
      }
    }
  }
  requestAnimationFrame(draw);
}
// The guitar may already be allowed: then it's ready before the first key press.
void navigator.permissions
  ?.query({ name: 'midi' as PermissionName })
  .then((p) => (p.state === 'granted' ? guitar.connect() : undefined))
  .catch(() => undefined);
draw();
