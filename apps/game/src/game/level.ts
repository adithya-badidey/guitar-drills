/** Draws a run: the world scrolls with the music, so the edge of every island is a beat. */
import { drawText, textWidth } from '../gfx/font';
import { drawHero, drawSlime } from '../gfx/sprites';
import { drawIsland, drawScenery, drawValley, H, W } from '../gfx/scenery';
import { segmentAt, type Chart, type Segment } from './chart';
import type { Technique } from '../input/strings';
import type { Landing, Route, Run, Tone } from './run';

const PX = 44;
const HERO_X = 62;
const ROUTE_Y: Record<Route, number> = { high: 92, mid: 140, low: 192 };
/** beats a jump lasts */
const AIR = 0.75;
const GOLD = '#f8d848';
const TONE_COLOR: Record<Tone, string> = {
  guide: GOLD,
  chord: '#f8f8f0',
  scale: '#78c8f0',
  outside: '#907898',
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}
interface Popup {
  text: string;
  x: number;
  y: number;
  life: number;
  color: string;
}
interface Star {
  beat: number;
  y: number;
  tone: Tone;
  name: string;
  id: number;
  technique: Technique | null;
  /** where a slide or bend has been, ending where it is now */
  path: { beat: number; y: number }[];
  start: { beat: number; y: number; tone: Tone; name: string };
}

export class LevelView {
  private routes: Route[] = [];
  private lift: number = ROUTE_Y.mid;
  private particles: Particle[] = [];
  private popups: Popup[] = [];
  private stars: Star[] = [];
  private ghosts: { beat: number; y: number; name: string }[] = [];
  private frame = 0;
  private shake = 0;

  constructor(
    private readonly chart: Chart,
    private readonly run: Run,
  ) {}

  /** A note was played: hang it in the sky, so your solo draws a line. */
  note(id: number, beat: number, midi: number, tone: Tone, coin: boolean): void {
    const y = this.height(midi);
    const name = this.nameOf(midi);
    const start = { beat, y, tone, name };
    this.stars.push({ ...start, id, technique: null, path: [{ beat, y }], start });
    this.burst(HERO_X, y, TONE_COLOR[tone], coin ? 6 : 2);
  }

  /** A note the pickup reported but the game doesn't count: shown, faintly. */
  ghost(beat: number, midi: number): void {
    this.ghosts.push({ beat, y: this.height(midi), name: this.nameOf(midi) });
  }

  /** The note is sliding or bending: draw it on from where it was. */
  glide(id: number, beat: number, midi: number, tone: Tone, technique: Technique): void {
    const star = this.stars.findLast((s) => s.id === id);
    if (!star) return;
    const y = this.height(midi);
    star.path.push({ beat, y });
    Object.assign(star, { beat, y, tone, technique, name: this.nameOf(midi) });
  }

  private height(midi: number): number {
    return Math.max(44, Math.min(178, 178 - (midi - 40) * 2.6));
  }
  private nameOf(midi: number): string {
    return this.chart.names[((Math.round(midi) % 12) + 12) % 12]!;
  }

  landed(l: Landing): void {
    this.routes[l.segment.index] = l.route;
    const y = ROUTE_Y[l.route];
    if (l.route === 'low') {
      this.shake = 8;
      this.popup(l.off === null && !l.points ? 'MISS' : 'LOW', y - 40, '#f07868');
      this.burst(HERO_X, y, '#a8d8e8', 14);
      return;
    }
    const ms = Math.round(l.off! * 1000);
    const word = l.grade === 'perfect' ? 'PERFECT!' : ms < 0 ? `${-ms} EARLY` : `${ms} LATE`;
    this.popup(word, y - 44, l.route === 'high' ? GOLD : '#f8f8f0');
    this.popup(`+${l.points}`, y - 34, '#f8f8f0');
    this.burst(HERO_X, y, l.route === 'high' ? GOLD : '#90d860', l.route === 'high' ? 22 : 10);
  }

  private popup(text: string, y: number, color: string): void {
    this.popups.push({ text, x: HERO_X, y, life: 55, color });
  }
  private burst(x: number, y: number, color: string, n: number): void {
    for (let i = 0; i < n; i++)
      this.particles.push({
        x,
        y,
        vx: (Math.random() - 0.6) * 3,
        vy: -Math.random() * 2.6,
        life: 16 + Math.random() * 16,
        color,
      });
  }

  private routeOf(s: Segment | undefined): Route {
    if (!s) return 'mid';
    const settled = this.routes[s.index];
    if (settled) return settled;
    // Not settled yet: follow the notes so far, or hover in the middle.
    const now = this.run.judge(s);
    return now.off === null ? 'mid' : now.route;
  }

  /** `beat` is the beat you hear now; it is negative during the count-in. */
  draw(g: CanvasRenderingContext2D, beat: number): void {
    this.frame++;
    const camera = beat * PX - HERO_X;
    const sx = (b: number) => Math.round(b * PX - camera);
    const done = beat / this.chart.beats;
    drawScenery(g, camera, Math.max(0, Math.min(2, done * 2.6 - 0.3)));

    const jolt = this.shake > 0 ? (this.shake-- % 2 ? 2 : -1) : 0;
    g.save();
    g.translate(0, jolt);
    drawValley(g, camera, ROUTE_Y.low, this.frame);
    this.drawIslands(g, sx, beat);
    this.drawConstellation(g, sx);

    const s = segmentAt(this.chart, beat);
    const since = beat - s.beat;
    const from = ROUTE_Y[beat < 0 ? 'mid' : this.routeOf(this.chart.segments[s.index - 1])];
    const to = ROUTE_Y[beat < 0 ? 'mid' : this.routeOf(s)];
    const p = since / AIR;
    let y: number;
    let pose: string;
    if (beat >= 0 && beat < this.chart.beats && p < 1) {
      this.lift += (to - this.lift) * 0.22;
      const ease = p * p * (3 - 2 * p);
      y = from + (this.lift - from) * ease - 24 * 4 * p * (1 - p);
      pose = 'jump';
    } else {
      this.lift += (to - this.lift) * 0.4;
      y = Math.abs(to - this.lift) < 1 ? to : this.lift;
      pose = beat >= this.chart.beats ? 'idle' : `run${((Math.floor(beat * 4) % 4) + 4) % 4}`;
    }
    // A small bob on every beat, to feel the time in the corner of your eye.
    const bob = pose === 'jump' ? 0 : ((beat % 1) + 1) % 1 < 0.2 ? 1 : 0;
    drawHero(g, pose, HERO_X, y + bob);
    // The newest note, large and always in the same place, so a glance is enough.
    const newest = this.stars.at(-1);
    if (newest && beat - newest.beat < 0.6) {
      this.label(g, newest, HERO_X - 12 - (textWidth(newest.name, 2) + 4) / 2, y - 10, 2);
      if (newest.technique === 'slide' || newest.technique === 'bend')
        drawText(g, newest.technique, HERO_X - 14, Math.round(y) - 28, { align: 'right' });
    }
    this.drawParticles(g);
    g.restore();
    this.drawHud(g, beat);
  }

  private drawIslands(g: CanvasRenderingContext2D, sx: (b: number) => number, beat: number): void {
    for (const s of this.chart.segments) {
      const x0 = sx(s.beat === 0 ? 0 : s.beat + AIR - 0.3);
      const x1 = sx(s.beat + s.beats) - 1;
      if (x1 < 0 || x0 > W) continue;
      drawIsland(g, x0, x1, ROUTE_Y.high, true);
      drawIsland(g, x0, x1, ROUTE_Y.mid, false);
      this.sign(g, x0 + 34, ROUTE_Y.high, s.guideNames, GOLD);
      this.sign(g, x0 + 34, ROUTE_Y.mid, s.plainNames, '#f8f8f0');
      if (this.routes[s.index] !== 'low' || beat < s.beat)
        drawSlime(g, this.frame >> 4, x0 + 90 + ((s.index * 37) % 50), ROUTE_Y.low + 2);
      const last = s.index === this.chart.segments.length - 1;
      if (last) this.flag(g, x1 - 10);
    }
    if (beat < 0.5) {
      const x1 = sx(0) - 1;
      drawIsland(g, sx(-9), x1 + 2, ROUTE_Y.mid, false);
    }
    // Solid ground to stop on after the last chord.
    drawIsland(g, sx(this.chart.beats), sx(this.chart.beats + 8), ROUTE_Y.high, true);
    drawIsland(g, sx(this.chart.beats), sx(this.chart.beats + 8), ROUTE_Y.mid, false);
  }

  private sign(
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    names: readonly string[],
    color: string,
  ): void {
    const text = names.join(' ');
    const w = textWidth(text) + 6;
    if (x + w < 0 || x > W) return;
    g.fillStyle = '#20142c';
    g.fillRect(x + Math.floor(w / 2) - 1, y - 6, 3, 6);
    g.fillRect(x, y - 17, w, 12);
    g.fillStyle = '#6c4028';
    g.fillRect(x + 1, y - 16, w - 2, 10);
    drawText(g, text, x + 3, y - 14, { color, shadow: null, chord: true });
  }

  private flag(g: CanvasRenderingContext2D, x: number): void {
    for (const y of [ROUTE_Y.high, ROUTE_Y.mid]) {
      g.fillStyle = '#20142c';
      g.fillRect(x, y - 30, 2, 30);
      for (let i = 0; i < 24; i++) {
        g.fillStyle = (Math.floor(i / 4) + Math.floor((i % 4) / 2)) % 2 ? '#f8f8f0' : '#e0503c';
        g.fillRect(
          x - 16 + (i % 4) * 4,
          y - 30 + Math.floor(i / 4) * 2 + ((this.frame >> 4) % 2),
          4,
          2,
        );
      }
    }
  }

  private drawConstellation(g: CanvasRenderingContext2D, sx: (b: number) => number): void {
    this.stars = this.stars.filter((s) => sx(s.beat) > -60);
    this.ghosts = this.ghosts.filter((s) => sx(s.beat) > -60);
    for (const s of this.ghosts) {
      const x = sx(s.beat);
      const y = Math.round(s.y);
      const w = textWidth(s.name) + 6;
      const left = Math.round(x - w / 2);
      // A dotted outline with nothing behind it.
      g.fillStyle = '#e8e0f0';
      for (let i = 0; i < w; i += 2) {
        g.fillRect(left + i, y - 6, 1, 1);
        g.fillRect(left + i, y + 6, 1, 1);
      }
      for (let i = 0; i <= 12; i += 2) {
        g.fillRect(left, y - 6 + i, 1, 1);
        g.fillRect(left + w - 1, y - 6 + i, 1, 1);
      }
      drawText(g, s.name, left + 3, y - 3, { color: '#e8e0f0', chord: true });
    }
    let previous: Star | null = null;
    for (const s of this.stars) {
      const x = sx(s.start.beat);
      if (previous && s.start.beat - previous.beat < 1.6) {
        const x0 = sx(previous.beat);
        const steps = Math.max(1, Math.ceil((x - x0) / 5));
        g.fillStyle = '#f8f8f0';
        for (let i = 1; i < steps; i++)
          g.fillRect(
            Math.round(x0 + ((x - x0) * i) / steps),
            Math.round(previous.y + ((s.start.y - previous.y) * i) / steps),
            1,
            1,
          );
      }
      previous = s;
    }
    for (const s of this.stars) {
      s.path.forEach((to, i) => {
        const from = s.path[i - 1];
        if (from) this.streak(g, sx(from.beat), from.y, sx(to.beat), to.y, TONE_COLOR[s.tone]);
      });
      if (s.technique) this.label(g, s.start, sx(s.start.beat), s.start.y, 1);
      // Far enough from the start of the slide to read them both.
      this.label(g, s, sx(s.beat) + (s.technique ? 8 : 0), s.y, 1);
    }
  }

  private streak(
    g: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: string,
  ): void {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (const [size, fill] of [
      [4, '#20142c'],
      [2, color],
    ] as const) {
      g.fillStyle = fill;
      for (let i = 0; i <= steps; i++)
        g.fillRect(
          Math.round(x0 + ((x1 - x0) * i) / steps - size / 2),
          Math.round(y0 + ((y1 - y0) * i) / steps - size / 2),
          size,
          size,
        );
    }
  }

  /** A note's name on a dark tile, centred on x and y. */
  private label(
    g: CanvasRenderingContext2D,
    s: { name: string; tone: Tone },
    x: number,
    y: number,
    scale: number,
  ): void {
    const w = textWidth(s.name, scale) + 4;
    const h = 7 * scale + 4;
    const left = Math.round(x - w / 2);
    const top = Math.round(y - h / 2);
    g.fillStyle = '#20142c';
    g.fillRect(left, top, w, h);
    drawText(g, s.name, left + 2, top + 2, {
      color: TONE_COLOR[s.tone],
      scale,
      shadow: null,
      chord: true,
    });
  }

  private drawParticles(g: CanvasRenderingContext2D): void {
    this.particles = this.particles.filter((p) => --p.life > 0);
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      g.fillStyle = p.color;
      g.fillRect(Math.round(p.x), Math.round(p.y), p.life > 14 ? 2 : 1, p.life > 14 ? 2 : 1);
    }
    this.popups = this.popups.filter((p) => --p.life > 0);
    for (const p of this.popups) {
      p.y -= 0.25;
      drawText(g, p.text, p.x, Math.round(p.y), { align: 'center', color: p.color });
    }
  }

  private drawHud(g: CanvasRenderingContext2D, beat: number): void {
    const now = segmentAt(this.chart, beat);
    const next = beat < 0 ? now : this.chart.segments[now.index + 1];
    g.fillStyle = '#181028';
    g.fillRect(0, 0, W, 31);
    g.fillStyle = '#e8b030';
    g.fillRect(0, 31, W, 1);
    drawText(g, beat < 0 ? 'Get ready' : 'Now', 5, 3, { color: '#9890b8', shadow: null });
    if (beat >= 0) drawText(g, now.symbol, 5, 13, { scale: 2, chord: true, shadow: null });
    else drawText(g, String(Math.max(1, Math.ceil(-beat))), 5, 13, { scale: 2, shadow: null });
    if (next && beat < this.chart.beats) {
      drawText(g, 'Next', 92, 3, { color: '#9890b8', shadow: null });
      drawText(g, next.symbol, 92, 13, { scale: 2, chord: true, shadow: null, color: '#f0a060' });
      drawText(g, 'Land on', 178, 3, { color: '#9890b8', shadow: null });
      drawText(g, next.guideNames.join(' '), 178, 13, {
        scale: 2,
        chord: true,
        shadow: null,
        color: GOLD,
      });
      // The last four beats before the landing.
      const left = next.beat - beat;
      for (let i = 0; i < 4; i++) {
        g.fillStyle = left <= 4 - i ? (i === 3 ? '#e0503c' : GOLD) : '#403858';
        g.fillRect(228 + i * 6, 4, 4, 4);
      }
    }
    const y = H - 11;
    drawText(g, `Score ${String(this.run.score).padStart(6, '0')}`, 5, y);
    if (this.run.multiplier > 1)
      drawText(g, `x${this.run.multiplier}`.toUpperCase(), 100, y, { color: '#f07868' });
    // Progress through the level.
    g.fillStyle = '#181028';
    g.fillRect(150, y + 1, 100, 5);
    g.fillStyle = GOLD;
    g.fillRect(151, y + 2, Math.round(98 * Math.max(0, Math.min(1, beat / this.chart.beats))), 3);
  }
}
