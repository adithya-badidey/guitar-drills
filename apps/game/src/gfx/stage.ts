/**
 * The play screen: two rows of sheet music on top, and below them the same row as a
 * battle. Every note is an enemy straight under its place on the page, as high as it is
 * written, and as big as it is long. It also sends a bullet, high or low like the note,
 * which reaches the hero on its beat: read the note and they dodge it in style.
 */
import type { Level } from '../score/levels';
import type { Note, Score } from '../score/notation';
import type { Reader } from '../score/reader';
import { drawText, textWidth } from './font';
import { beatX, drawRow, PAPER, ROW_BASE, ROW_H, rowBeats, rowsOf, STEP } from './sheet';
import { drawFoe, drawHero, foeFor } from './sprites';
import { drawWorld, FLOOR, H, THEMES, W, WORLD_H } from './world';

const TOP = H - WORLD_H;
const SHEET = 10;
/** The hero runs this far behind the beat, so enemies stay in front. */
const BEHIND = 15;
/** The last part of a row, in beats, when the next one slides in. */
const TURN = 0.4;
const NATURAL = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const FLATS = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];

interface Blast {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  /** the row it belongs to, and when it starts, in frames */
  readonly row: number;
  readonly at: number;
}
type Stunt = 'flip' | 'slide' | 'lean' | 'swing' | 'roll' | 'dash' | 'spin' | 'stomp';
/** How many frames a stunt takes. */
const LASTS: Record<Stunt, number> = {
  flip: 26,
  slide: 22,
  lean: 24,
  swing: 18,
  roll: 16,
  dash: 14,
  spin: 22,
  stomp: 14,
};
/** Bullets: how far ahead of the hero they meet, and pixels to a beat. */
const MEET = 11;
const SPEED = 64;
export interface StageText {
  /** a big word over the battle */
  readonly shout?: string;
  /** a line of help at the bottom */
  readonly line?: string;
}

export class Stage {
  private frame = 0;
  private heroX = 0;
  private heroY = FLOOR;
  private stunt: { kind: Stunt; at: number; note: Note } | null = null;
  /** tanks already finished off */
  private readonly wrecked = new Set<number>();
  private readonly range: readonly [low: number, high: number];
  private blasts: Blast[] = [];
  private shots: { x: number; y: number; at: number; power: number }[] = [];
  private color = 0;
  private shake = 0;
  private cheerAt = -99;
  private cheerText = '';
  private hurtAt = -99;

  constructor(
    readonly level: Level,
    readonly score: Score,
    readonly reader: Reader,
  ) {
    const steps = score.notes.flatMap((n) => n.pitches.map((p) => p.step));
    this.range = [Math.min(...steps), Math.max(...steps)];
  }

  /** 0 low, 1 middle or 2 high, within this page's own range. */
  private tier(n: Note): number {
    const [low, high] = this.range;
    const step = Math.max(...n.pitches.map((p) => p.step));
    return Math.min(2, Math.floor(((step - low) / (high - low + 1)) * 3));
  }
  /** The move that suits a note: over low bullets, under high ones, and quick for quick notes. */
  private stuntFor(n: Note): Stunt {
    if (n.beats >= 3) return 'stomp';
    if (n.pitches.length > 1) return 'spin';
    const turn = n.index % 2;
    const tier = this.tier(n);
    if (n.beats < 1) return (['roll', 'dash'] as const)[turn]!;
    if (tier === 0) return 'flip';
    if (tier === 2) return 'slide';
    return n.beats >= 2 || turn ? 'swing' : 'lean';
  }

  private rowAt(beat: number): number {
    return Math.max(
      0,
      Math.min(rowsOf(this.score) - 1, Math.floor(beat / rowBeats(this.score) + 1e-6)),
    );
  }
  /** A ledge is as high in the world as its note is on the page. */
  private ledgeY(n: Note): number {
    return 78 - (Math.max(...n.pitches.map((p) => p.step)) + 7) * STEP;
  }

  hit(n: Note, perfect: boolean, power: number): void {
    const row = this.rowAt(n.beat);
    const x = beatX(this.score, n.beat, row);
    const size = { flier: 5, grunt: 8, shield: 11, tank: 16 }[foeFor(n.beats)] + power * 2;
    n.pitches.forEach((p, i) => {
      const y = 78 - (p.step + 7) * STEP - 6;
      this.shots.push({ x, y, at: this.frame, power });
      this.blasts.push({ x, y, size, row, at: this.frame + i * 3 });
      // Long notes go off again and again, for as long as they last.
      for (let k = 1; k < n.beats * 2 && n.beats >= 2 && n.beats < 3; k++)
        this.blasts.push({
          x: x + ((k * 7) % 15) - 7,
          y: y - ((k * 5) % 11) + 3,
          size: size * 0.6,
          row,
          at: this.frame + k * 11,
        });
    });
    if (n.beats >= 2) this.shake = Math.min(6, 2 + n.beats);
    this.stunt = { kind: this.stuntFor(n), at: this.frame, note: n };
    const { streak } = this.reader;
    if (streak > 0 && streak % 8 === 0 && streak <= 24)
      this.cheer(['Double shot!', 'Triple shot!', 'Full power!'][streak / 8 - 1]!);
    else if (perfect && this.frame - this.cheerAt > 40) this.cheer('Perfect');
  }
  private cheer(text: string): void {
    this.cheerText = text;
    this.cheerAt = this.frame;
  }
  miss(): void {
    this.stunt = null;
    this.hurtAt = this.frame;
  }

  draw(g: CanvasRenderingContext2D, beat: number, text: StageText): void {
    this.frame++;
    const { score, reader } = this;
    const row = this.rowAt(beat);
    const per = rowBeats(score);
    this.color += ((reader.percent / 100) ** 0.7 - this.color) * 0.08;

    this.page(g, beat, row);

    // --- The world: this row, sliding to the next one just before it starts ---
    g.save();
    g.beginPath();
    g.rect(0, TOP, W, WORLD_H);
    g.clip();
    const jolt = this.shake > 0.5 ? (this.frame % 2 ? 1 : -1) * Math.round(this.shake / 2) : 0;
    this.shake *= 0.85;
    g.translate(0, TOP + jolt);
    const left = (row + 1) * per - beat;
    const more = row + 1 < rowsOf(score);
    const turn = more && left < TURN ? 1 - left / TURN : 0;
    const camera = Math.max(0, beat) * 26;
    drawWorld(g, this.level.theme, 0, camera, this.color, this.frame);
    const pulse = score.meter.pulse;
    const phase = (((beat / pulse) % 1) + 1) % 1;
    const bounce = phase < 0.15 ? 2 : phase < 0.3 ? 1 : 0;
    const odd = Math.floor(beat / pulse) % 2 !== 0;
    this.battle(g, row, -turn * W, beat, bounce, odd);
    if (turn) this.battle(g, row + 1, (1 - turn) * W, beat, bounce, odd);

    const run = beatX(score, Math.min(beat, score.beats), row) - BEHIND;
    const x = turn ? run + (beatX(score, (row + 1) * per, row + 1) - BEHIND - run) * turn : run;
    this.heroX = Math.max(14, x);
    this.bullets(g, row, turn, beat);
    this.hero(g, row, turn, beat);
    this.fire(g, row, turn);
    g.restore();

    this.hud(g, bounce);
    if (this.frame - this.cheerAt < 32 && !text.shout) {
      const rise = Math.min(6, this.frame - this.cheerAt);
      drawText(g, this.cheerText, W / 2, TOP + 12 - rise, {
        align: 'center',
        color: this.cheerText === 'Perfect' ? '#f8f8f0' : '#f8d848',
        scale: this.cheerText === 'Perfect' ? 1 : 2,
      });
    }
    if (text.shout)
      drawText(g, text.shout, W / 2, TOP + 5, {
        align: 'center',
        color: '#f8d848',
        scale: text.shout.length < 8 ? 3 : 2,
      });
    if (text.line) {
      const w = textWidth(text.line) + 10;
      g.fillStyle = '#181028';
      g.fillRect(Math.round((W - w) / 2), H - 13, w, 12);
      drawText(g, text.line, W / 2, H - 10, { align: 'center', shadow: null });
    }
  }

  private page(g: CanvasRenderingContext2D, beat: number, row: number): void {
    const { score, reader } = this;
    const per = rowBeats(score);
    // The other half of the page always holds what comes next, like a turned page.
    const settled = beat > row * per + 0.6 || row === 0;
    const other = settled ? (row + 1 < rowsOf(score) ? row + 1 : row - 1) : row - 1;
    for (const r of [row, other]) {
      if (r < 0) continue;
      const top = SHEET + (r % 2) * ROW_H;
      g.fillStyle = r === row ? PAPER : '#dccfb4';
      g.fillRect(0, top, W, ROW_H);
      if (r === row && beat > -0.5) {
        const x = beatX(score, Math.min(beat, score.beats), r);
        g.fillStyle = '#f8c848';
        g.fillRect(x - 6, top, 13, ROW_H);
        g.fillStyle = '#e07830';
        g.fillRect(x - 3, top, 7, 1);
        g.fillRect(x - 2, top + 1, 5, 1);
        g.fillRect(x - 1, top + 2, 3, 1);
      }
      drawRow(g, score, r, top, (i) => {
        const t = reader.tries[i]!;
        return t.state === 'miss'
          ? '#d83838'
          : t.state === 'open'
            ? '#2a1c3c'
            : t.clean
              ? '#288848'
              : '#a87818';
      });
      // What you played instead: small crosses where those notes would be written.
      g.fillStyle = '#d83838';
      for (const s of reader.strays) {
        if (this.rowAt(s.beat) !== r) continue;
        const letter = (score.sharps < 0 ? FLATS : NATURAL)[s.midi % 12]!;
        const step = Math.floor(s.midi / 12) * 7 + letter - 30;
        if (step < -9 || step > 12) continue;
        const x = beatX(score, s.beat, r);
        const y = top + ROW_BASE - step * STEP;
        for (let k = -2; k <= 2; k++) {
          g.fillRect(x + k, y + k, 1, 1);
          g.fillRect(x + k, y - k, 1, 1);
        }
      }
    }
    g.fillStyle = '#2a1c3c';
    g.fillRect(0, SHEET + ROW_H * 2, W, 1);
  }

  private battle(
    g: CanvasRenderingContext2D,
    row: number,
    shift: number,
    beat: number,
    bounce: number,
    odd: boolean,
  ): void {
    const { score, reader } = this;
    const per = rowBeats(score);
    const [top, light, body, dark] = THEMES[this.level.theme].ledge;
    g.save();
    g.translate(Math.round(shift), 0);
    for (const n of score.notes) {
      if (n.beat < row * per || n.beat >= (row + 1) * per) continue;
      const t = reader.tries[n.index]!;
      const x = beatX(score, n.beat, row);
      const x0 = x - 10;
      const x1 = beatX(score, n.beat + n.beats, row) - 12;
      const y = this.ledgeY(n);
      const lit = t.state === 'hit';
      const width = Math.max(8, x1 - x0);
      if (t.state !== 'miss') {
        g.fillStyle = '#181028';
        g.fillRect(x0 - 1, y - 1, width + 2, 8);
        g.fillStyle = lit ? body : '#4c445c';
        g.fillRect(x0, y, width, 6);
        g.fillStyle = lit ? dark : '#342c44';
        for (let i = 3; i < width; i += 6) g.fillRect(x0 + i, y + 3, 2, 2);
        // Tiles flash on the beat, like a dance floor.
        for (let i = 0; i < width; i += 6) {
          const flash = lit && ((i / 6) % 2 === 1) === odd;
          g.fillStyle = lit ? (flash ? light : top) : '#8078a0';
          g.fillRect(x0 + i, y, Math.min(6, width - i), 2);
        }
      }
      // A tank holds out while the hero stomps on it, for as long as the note lasts.
      const tank = lit && n.beats >= 3 && !this.wrecked.has(n.index);
      if (tank && beat >= n.beat + n.beats - 0.5) this.wreck(n, x, y, row);
      if (!lit || tank) {
        for (const p of n.pitches) {
          const foe = foeFor(n.beats);
          const fy = 78 - (p.step + 7) * STEP - (foe === 'flier' ? 3 : 1) - bounce;
          drawFoe(g, foe, x, fy, odd ? 1 : 0);
        }
      }
      // The name comes after you've read it, never before.
      if (t.state !== 'open') {
        const name = n.pitches.map((p) => p.name).join(' ');
        const w = textWidth(name);
        const ny = lit ? y + 9 : y - 22;
        g.fillStyle = '#181028';
        g.fillRect(x - (w >> 1) - 2, ny - 1, w + 4, 10);
        drawText(g, name, x, ny, {
          align: 'center',
          chord: true,
          shadow: null,
          color: lit ? (t.perfect ? '#f8d848' : '#f8f8f0') : '#f07060',
        });
      }
    }
    g.restore();
  }

  private wreck(n: Note, x: number, y: number, row: number): void {
    this.wrecked.add(n.index);
    this.shake = 6;
    for (let k = 0; k < 5; k++)
      this.blasts.push({
        x: x + k * 6 - 12,
        y: y - 5 - (k % 2) * 6,
        size: 13,
        row,
        at: this.frame + k * 3,
      });
  }

  private bullets(g: CanvasRenderingContext2D, row: number, turn: number, beat: number): void {
    const { score, reader } = this;
    const shell = (x: number, y: number, size: number) => {
      const l = Math.round(x);
      const t = Math.round(y);
      g.fillStyle = '#181028';
      g.fillRect(l - 1, t - 1, size + 4, size + 2);
      g.fillStyle = '#f08050';
      g.fillRect(l, t, size + 2, size);
      g.fillStyle = '#f8f8d0';
      g.fillRect(l, t, 2, size);
      // A trail behind it.
      g.fillStyle = '#a85838';
      g.fillRect(l + size + 4, t + (size >> 1), 4, 1);
    };
    for (const n of score.notes) {
      const away = n.beat - beat;
      if (away > 2.2 || away < -1.6) continue;
      const t = reader.tries[n.index]!;
      if (t.state === 'miss') continue;
      // A guitar swing sends it straight back.
      if (t.state === 'hit' && this.stuntFor(n) === 'swing') continue;
      // Not read yet: it hangs in the air, just short of the hero.
      const ahead = t.state === 'open' ? Math.max(0, away) * SPEED : away * SPEED * 1.6;
      const x = this.heroX + MEET + ahead;
      const y = FLOOR - [6, 13, 19][this.tier(n)]!;
      shell(x, y + (t.state === 'open' && away <= 0 ? this.frame % 2 : 0), n.beats >= 2 ? 4 : 3);
    }
    // A rest brings a volley overhead: stay down.
    for (const m of score.marks) {
      if (m.note !== null || turn || this.rowAt(m.beat) !== row) continue;
      const p = beat - m.beat;
      if (p < -0.6 || p > m.beats) continue;
      for (let k = 0; k < 4; k++)
        shell(this.heroX + 70 - p * 110 + k * 22, FLOOR - 21 - (k % 2) * 4, 3);
    }
  }

  private hero(g: CanvasRenderingContext2D, row: number, turn: number, beat: number): void {
    const { score, reader } = this;
    const x = this.heroX;
    this.heroY = FLOOR;
    const hurt = this.frame - this.hurtAt;
    if (hurt < 26) {
      // Knocked flat, then back up.
      if (hurt % 4 < 3)
        drawHero(
          g,
          'jump',
          x - Math.min(6, hurt),
          FLOOR - Math.max(0, 6 - Math.abs(hurt - 6)) + (hurt > 8 ? 5 : 0),
          { turn: 3 },
        );
      return;
    }
    const s = this.stunt;
    if (s?.kind === 'stomp' && this.stomp(g, s.note, s.at, row, turn, beat)) return;
    const age = s ? this.frame - s.at : 99;
    if (s && s.kind !== 'stomp' && age < LASTS[s.kind]) {
      const u = age / LASTS[s.kind];
      const arc = 4 * u * (1 - u);
      const dust = () => {
        g.fillStyle = '#d8d0e0';
        for (let k = 0; k < 4; k++)
          g.fillRect(Math.round(x - 10 - k * 4 - age / 2), FLOOR - 2 - ((k * 3 + age) % 5), 2, 2);
      };
      switch (s.kind) {
        case 'flip':
          this.heroY = FLOOR - Math.round(30 * arc);
          drawHero(g, 'jump', x, this.heroY, { turn: Math.floor(u * 4) });
          return;
        case 'slide':
          dust();
          // On their back, feet first, under the bullet.
          drawHero(g, 'jump', x + Math.round(8 * arc), FLOOR + 4, { turn: 3 });
          return;
        case 'lean':
          drawHero(g, 'idle', x, FLOOR, { lean: Math.round(13 * Math.min(1, arc * 1.4)) });
          return;
        case 'roll':
          dust();
          drawHero(g, 'duck', x, FLOOR + (Math.floor(u * 4) % 2 ? 3 : 0), {
            turn: Math.floor(u * 4),
          });
          return;
        case 'dash':
          for (let k = 3; k > 0; k--) {
            g.globalAlpha = 0.2 * (4 - k);
            drawHero(g, 'run0', x + 12 * arc - k * 7, FLOOR);
          }
          g.globalAlpha = 1;
          drawHero(g, 'run0', x + 12 * arc, FLOOR);
          return;
        case 'spin':
          this.heroY = FLOOR - Math.round(20 * arc);
          drawHero(g, 'jump', x, this.heroY, { turn: Math.floor(u * 8) });
          g.fillStyle = '#f8d848';
          for (let k = 0; k < 8; k++) {
            const a = k * 0.785 + age / 3;
            g.fillRect(
              Math.round(x + Math.cos(a) * (8 + age)),
              Math.round(this.heroY - 10 + Math.sin(a) * (8 + age)),
              2,
              2,
            );
          }
          return;
        case 'swing':
          drawHero(g, u < 0.3 ? 'idle' : 'run0', x + (u < 0.3 ? -2 : 3), FLOOR, {
            lean: u < 0.3 ? 4 : -4,
          });
          // The sweep of the guitar.
          g.fillStyle = age % 2 ? '#ffffff' : '#f8d848';
          for (let k = 0; k < 14; k++) {
            const a = -1.9 + 2.9 * Math.min(1, u * 1.6) - k * 0.09;
            for (const reach of [15, 17])
              g.fillRect(
                Math.round(x + 2 + Math.cos(a) * reach),
                Math.round(FLOOR - 10 + Math.sin(a) * reach),
                2,
                2,
              );
          }
      }
      return;
    }
    const next = score.notes.find((n) => reader.tries[n.index]!.state === 'open');
    const resting = score.marks.some(
      (m) => m.note === null && beat >= m.beat && beat < m.beat + m.beats,
    );
    const still = beat < 0 || (reader.walk && !!next && next.beat - beat < 0.02);
    const pose = resting ? 'duck' : still ? 'idle' : `run${(this.frame >> 2) % 4}`;
    drawHero(g, pose, x, FLOOR);
  }

  /** Up onto a tank for as long as the note lasts, then off again. False once it's over. */
  private stomp(
    g: CanvasRenderingContext2D,
    n: Note,
    at: number,
    row: number,
    turn: number,
    beat: number,
  ): boolean {
    const end = n.beat + n.beats;
    if (beat >= end || this.rowAt(n.beat) !== row) return false;
    const tank = beatX(this.score, n.beat, row) - turn * W;
    const top = this.ledgeY(n) - 14;
    const age = this.frame - at;
    const up = Math.min(1, age / LASTS.stomp);
    const off = Math.max(0, (beat - (end - 0.5)) / 0.5);
    const hop = Math.abs(Math.sin(age / 5)) * 7;
    let x = tank;
    let y = top - hop;
    let pose = 'jump';
    let spin = 0;
    if (up < 1) {
      x = this.heroX + (tank - this.heroX) * up;
      y = FLOOR + (top - FLOOR) * up - 60 * up * (1 - up);
      spin = Math.floor(up * 4);
    } else if (off > 0) {
      x = tank + (this.heroX - tank) * off;
      y = top + (FLOOR - top) * off * off - 40 * off * (1 - off);
      spin = Math.floor(off * 4);
    } else {
      if (hop < 1.5) {
        pose = 'idle';
        this.shake = Math.max(this.shake, 2);
      }
      g.fillStyle = '#f8d848';
      for (let k = 0; k < 6; k++)
        g.fillRect(
          Math.round(tank + Math.cos(k + age) * (6 + (age % 10))),
          Math.round(top + 2 - (age % 10) + (k % 3) * 2),
          2,
          2,
        );
    }
    // Never off the top of the screen.
    y = Math.max(23, y);
    this.heroY = y;
    drawHero(g, pose, x, y, { turn: spin });
    return true;
  }

  private fire(g: CanvasRenderingContext2D, row: number, turn: number): void {
    const mx = this.heroX + 8;
    const my = this.heroY - 8;
    this.shots = this.shots.filter((s) => this.frame - s.at < 7);
    for (const s of this.shots) {
      const age = this.frame - s.at;
      for (let k = 0; k < s.power; k++) {
        const spread = (k - (s.power - 1) / 2) * 3;
        const steps = 14;
        for (let i = 0; i < steps; i++) {
          const u = i / steps;
          if (Math.abs(u - age / 5) > 0.35) continue;
          g.fillStyle = i % 3 ? '#f8d848' : '#ffffff';
          g.fillRect(
            Math.round(mx + (s.x - mx) * u),
            Math.round(my + (s.y + spread - my) * u),
            3,
            2,
          );
        }
      }
      if (age < 3) {
        g.fillStyle = '#ffffff';
        g.fillRect(Math.round(mx), Math.round(my - 3), 6, 6);
        g.fillStyle = '#f8d848';
        g.fillRect(Math.round(mx + 6), Math.round(my - 1), 5, 3);
      }
    }
    this.blasts = this.blasts.filter((b) => this.frame - b.at < 26);
    for (const b of this.blasts) {
      const age = this.frame - b.at;
      if (age < 0 || b.row !== row) continue;
      const x = b.x - turn * W;
      const puff = (dx: number, dy: number, r: number, color: string) => {
        g.fillStyle = color;
        for (let y = -r; y <= r; y++) {
          const half = Math.floor(Math.sqrt(r * r - y * y));
          g.fillRect(Math.round(x + dx - half), Math.round(b.y + dy + y), half * 2 + 1, 1);
        }
      };
      const grow = Math.min(1, (age + 2) / 7);
      if (age < 18) {
        const r = Math.round(b.size * grow * (age > 10 ? 1 - (age - 10) / 9 : 1));
        for (let k = 0; k < 5; k++) {
          const a = k * 1.26 + b.at;
          puff(
            Math.cos(a) * b.size * 0.6 * grow,
            Math.sin(a) * b.size * 0.5 * grow - age * 0.3,
            Math.max(1, r >> 1),
            age < 9 ? '#f08030' : '#70506c',
          );
        }
        puff(
          0,
          -age * 0.2,
          Math.max(1, Math.round(r * 0.75)),
          age < 3 ? '#ffffff' : age < 10 ? '#f8d848' : '#a85838',
        );
      }
      // Ink flies, and drops.
      g.fillStyle = '#5c3c88';
      for (let k = 0; k < 7; k++) {
        const a = k * 0.9 + b.at * 1.7;
        g.fillRect(
          Math.round(x + Math.cos(a) * age * 1.6),
          Math.round(b.y - Math.abs(Math.sin(a)) * age * 2 + age * age * 0.12),
          2,
          2,
        );
      }
    }
  }

  private hud(g: CanvasRenderingContext2D, bounce: number): void {
    const { reader } = this;
    g.fillStyle = '#181028';
    g.fillRect(0, 0, W, SHEET);
    const style = { shadow: null } as const;
    drawText(g, String(reader.score).padStart(6, '0'), 4, 1, style);
    if (reader.times > 1) drawText(g, `x${reader.times}`, 48, 1, { ...style, color: '#f8d848' });
    // A heart that beats in time.
    g.fillStyle = '#f04858';
    ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === '#') g.fillRect(124 + x, 2 + y - (bounce ? 1 : 0), 1, bounce ? 2 : 1);
      }),
    );
    if (reader.streak > 2)
      drawText(g, `Run ${reader.streak}`, 118, 1, {
        ...style,
        align: 'right',
        color: '#c8c0d8',
      });
    drawText(g, `${reader.percent}%`, 252, 1, { ...style, align: 'right' });
    g.fillStyle = '#403858';
    g.fillRect(146, 3, 76, 4);
    g.fillStyle = reader.percent >= 95 ? '#f8d848' : reader.percent >= 60 ? '#90d860' : '#48a0d0';
    g.fillRect(146, 3, Math.round(reader.percent * 0.76), 4);
    // Star marks on the bar.
    g.fillStyle = '#f8f8f0';
    for (const p of [60, 80, 95]) g.fillRect(146 + Math.round(p * 0.76), 2, 1, 6);
  }
}
