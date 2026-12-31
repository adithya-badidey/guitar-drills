/**
 * The play screen: two rows of sheet music on top, and below them the same row as a dance.
 * Every note is a dancer straight under its place on the page, as high as it is written,
 * and as many people as it is long. The Hush has turned them to stone. Read a note right
 * and they wake and dance; miss it and they sit down, and the Hush creeps closer.
 */
import type { Fx } from '../audio/synth';
import { PLAYERS, type Player } from '../score/counterpoint';
import type { Level } from '../score/levels';
import type { Note, Score } from '../score/notation';
import type { Hold, Reader } from '../score/reader';
import { tellStory, type Move, type Scene, type Story } from '../score/story';
import { drawText, textWidth } from './font';
import { beatX, drawRow, PAPER, ROW_BASE, ROW_H, rowBeats, rowsOf, STEP } from './sheet';
import { drawBig, drawDancer, drawHero, drawPlayer, type DancePose } from './sprites';
import { drawWorld, FLOOR, H, THEMES, W, WORLD_H } from './world';

const TOP = H - WORLD_H;
const SHEET = 10;
/** The hero is this far behind the beat, so the next dancers stay in front. */
const BEHIND = 15;
/** The last part of a row, in beats, when the next one slides in. */
const TURN = 0.4;
const NATURAL = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const FLATS = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
/** Where the band stands, in the order they join. */
const PLACES = [64, 104, 144, 184];
const CONFETTI = ['#f8d848', '#f06080', '#58c0e0', '#90d860', '#f8f8f0'];

/** How many frames a move takes. The long ones last as long as their note. */
const LASTS: Record<Exclude<Move, 'windmill' | 'solo'>, number> = {
  flip: 26,
  slide: 22,
  kick: 18,
  shimmy: 18,
  glide: 18,
  twirl: 24,
};
/** The guests who won't dance: one for each song of a section, in the same order. */
export const BOSS_LIST = [
  { sprite: 'duke', name: 'The grumpy duke', mouth: 11 },
  { sprite: 'baroness', name: 'The ice baroness', mouth: 9 },
  { sprite: 'clockwork', name: 'The clockwork giant', mouth: 8 },
] as const;
const NEWS: Record<Exclude<Scene, 'boss'>, string> = {
  street: 'Dance!',
  float: 'Hop on the float!',
  hush: 'The hush is near!',
};
const JOINED: Record<Player, string> = {
  drums: '',
  bass: 'The bass!',
  violin: 'The violin!',
  horn: 'The whole band!',
};
/** How fast the scenery goes by, in pixels to a beat. */
const PACE: Record<Scene, number> = { street: 26, float: 60, hush: 40, boss: 10 };
export interface StageText {
  /** a big word over the dance */
  readonly shout?: string;
  /** a line of help at the bottom */
  readonly line?: string;
}
interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  readonly color: string;
  readonly rose: boolean;
  life: number;
}

export class Stage {
  private frame = 0;
  /** lines scrolled down before the start, and as drawn */
  private peek = 0;
  private shown = 0;
  private heroX = 0;
  private move: { kind: Move; at: number; note: Note } | null = null;
  private readonly story: Story;
  private scene: Scene | null = null;
  private camera = 0;
  private lastBeat = 0;
  /** how far in the Hush has come, in pixels */
  private hush = -12;
  /** how loudly the crowd is clapping, 0 to 1 */
  private applause = 0;
  private won = false;
  private charmed = false;
  private bits: Bit[] = [];
  private color = 0;
  private cheerAt = -99;
  private cheerText = '';
  private missAt = -99;
  private joined = 1;
  private turning = false;
  private hp = 100;
  private hpText: { by: number; at: number } | null = null;

  constructor(
    readonly level: Level,
    readonly score: Score,
    readonly reader: Reader,
    /** which boss, if there is one, and the percent that wins them over or clears the page */
    private readonly boss: number | null,
    private readonly goal: number,
    /** plays a sound effect */
    private readonly fx: (name: Fx, size?: number) => void,
  ) {
    this.story = tellStory(score, rowsOf(score), boss !== null);
  }

  private rowAt(beat: number): number {
    return Math.max(
      0,
      Math.min(rowsOf(this.score) - 1, Math.floor(beat / rowBeats(this.score) + 1e-6)),
    );
  }

  hit(n: Note, perfect: boolean, times: number): void {
    const kind = this.story.moves[n.index]!;
    this.move = { kind, at: this.frame, note: n };
    this.applause = Math.min(1, this.applause + 0.25 + times * 0.08);
    this.fx(kind);
    this.fx('clap', times + (n.beats >= 2 ? 1 : 0));
    const x = beatX(this.score, n.beat, this.rowAt(n.beat));
    for (const p of n.pitches) this.confetti(x, 70 - (p.step + 7) * STEP, 4 + times * 2);
    if (perfect && n.index % 3 === 0) this.rose();
    const { streak } = this.reader;
    if (streak > 0 && streak % 12 === 0) {
      this.fx('cheer');
      this.applause = 1;
      this.cheer(['Bravo!', 'Encore!', 'Magnificent!'][(streak / 12 - 1) % 3]!);
      for (let k = 0; k < 3; k++) this.rose();
    } else if (perfect && this.frame - this.cheerAt > 40) this.cheer('Perfect');
  }
  miss(): void {
    this.fx('gasp');
    this.fx('hush');
    if (this.reader.hp > 0 && this.reader.hp <= 30) this.fx('alarm');
    this.move = null;
    this.applause = 0;
    this.missAt = this.frame;
  }
  /** Says how a long note was held. */
  held(hold: Hold, beats: number): void {
    if (hold === 'short') this.cheer('Hold it longer');
    else if (hold === 'over') this.cheer('Stop it for the rest');
    else if (beats >= 2) this.cheer('Held!');
  }
  private cheer(text: string): void {
    this.cheerText = text;
    this.cheerAt = this.frame;
  }
  private confetti(x: number, y: number, count: number): void {
    for (let k = 0; k < count; k++)
      this.bits.push({
        x,
        y,
        vx: Math.random() * 3 - 1.5,
        vy: -1 - Math.random() * 1.8,
        color: CONFETTI[k % CONFETTI.length]!,
        rose: false,
        life: 45,
      });
  }
  /** Thrown from the crowd, to land by the hero. */
  private rose(): void {
    const x = 40 + Math.random() * 180;
    this.bits.push({
      x,
      y: WORLD_H - 4,
      vx: (this.heroX + Math.random() * 24 - 6 - x) / 44,
      vy: -3.1,
      color: '#e83858',
      rose: true,
      life: 90,
    });
  }

  draw(g: CanvasRenderingContext2D, beat: number, text: StageText): void {
    this.frame++;
    const { score, reader } = this;
    const row = this.rowAt(beat);
    const per = rowBeats(score);
    this.color += ((reader.percent / 100) ** 0.7 - this.color) * 0.08;
    this.applause *= 0.985;

    const left = (row + 1) * per - beat;
    const more = row + 1 < rowsOf(score);
    const turn = more && left < TURN ? 1 - left / TURN : 0;
    this.page(g, beat, row, turn);
    if (turn > 0 && !this.turning) this.fx('page');
    this.turning = turn > 0;

    // --- The world: this row, sliding to the next one just before it starts ---
    g.save();
    g.beginPath();
    g.rect(0, TOP, W, WORLD_H);
    g.clip();
    g.translate(0, TOP);
    // The story moves on with every row.
    const scene = this.story.scenes[row]!;
    if (scene !== this.scene) {
      this.scene = scene;
      this.cheer(scene === 'boss' ? `${BOSS_LIST[this.boss ?? 0]!.name}!` : NEWS[scene]);
      if (scene !== 'street') this.fx(scene);
    }
    this.camera += Math.max(0, Math.min(1, beat - this.lastBeat)) * (beat > 0 ? PACE[scene] : 0);
    this.lastBeat = beat;
    drawWorld(g, this.level.theme, 0, this.camera, this.color, this.frame);
    const pulse = score.meter.pulse;
    const phase = (((beat / pulse) % 1) + 1) % 1;
    const bounce = phase < 0.15 ? 2 : phase < 0.3 ? 1 : 0;
    const odd = Math.floor(beat / pulse) % 2 !== 0;

    this.players(g, bounce);
    if (this.boss !== null) this.guest(g, this.boss, beat, bounce, odd);
    this.dance(g, row, -turn * W, beat, bounce, odd);
    if (turn) this.dance(g, row + 1, (1 - turn) * W, beat, bounce, odd);
    const run = beatX(score, Math.min(beat, score.beats), row) - BEHIND;
    const x = turn ? run + (beatX(score, (row + 1) * per, row + 1) - BEHIND - run) * turn : run;
    this.heroX = Math.max(14, x);
    this.hero(g, beat);
    this.crowd(g, bounce, odd);
    this.flying(g);
    if (this.boss !== null && !this.won) this.mood(g);
    this.darkness(g, scene);
    g.restore();

    this.hud(g, bounce);
    if (this.hpText && this.frame - this.hpText.at < 28) {
      const { by, at } = this.hpText;
      drawText(g, `${by > 0 ? '+' : ''}${by}`, this.heroX, H - 44 - ((this.frame - at) >> 1), {
        align: 'center',
        color: by > 0 ? '#90f070' : '#f86868',
      });
    }
    if (this.frame - this.cheerAt < 36 && !text.shout) {
      const rise = Math.min(6, this.frame - this.cheerAt);
      const big = this.cheerText.endsWith('!') && this.cheerText !== 'Held!';
      drawText(g, this.cheerText, W / 2, TOP + 12 - rise, {
        align: 'center',
        color: this.cheerText.endsWith('!') ? '#f8d848' : '#f8f8f0',
        scale: big ? 2 : 1,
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

  /** Before the start, looks further down the page, or back up. */
  look(by: number): void {
    this.peek = Math.max(0, Math.min(rowsOf(this.score) - 2, this.peek + by));
  }

  /** The line being played is on top, and the next below. A finished line scrolls away. */
  private page(g: CanvasRenderingContext2D, beat: number, row: number, turn: number): void {
    const { score, reader } = this;
    if (beat >= 0) this.peek = 0;
    this.shown += (this.peek - this.shown) * 0.25;
    if (Math.abs(this.peek - this.shown) < 0.01) this.shown = this.peek;
    const from = beat < 0 || this.shown > 0 ? this.shown : row + turn;
    g.save();
    g.beginPath();
    g.rect(0, SHEET, W, ROW_H * 2);
    g.clip();
    for (let r = Math.floor(from); r <= Math.floor(from) + 2; r++) {
      const top = SHEET + Math.round((r - from) * ROW_H);
      g.fillStyle = r === row ? PAPER : '#dccfb4';
      g.fillRect(0, top, W, ROW_H);
      if (r === rowsOf(score))
        drawText(g, 'Last line!', W / 2, top + 25, {
          align: 'center',
          color: '#a08c80',
          shadow: null,
        });
      if (r >= rowsOf(score)) continue;
      if (r === row && beat > -0.5) {
        const x = beatX(score, Math.min(beat, score.beats), r);
        // It flashes on the beat, and carries the count: 1 2 3 4.
        const { bar, pulse } = score.meter;
        const at = Math.max(0, beat);
        const phase = (at / pulse) % 1;
        const flash = !reader.waits && phase < 0.2;
        g.fillStyle = flash ? '#f89030' : '#f8d880';
        g.fillRect(x - 6, top, 13, ROW_H);
        if (!reader.waits) {
          const count = Math.floor((at % bar) / pulse + 1e-6) + 1;
          g.fillStyle = count === 1 ? '#c02838' : '#2a1c3c';
          g.fillRect(x - 6, top, 13, 9);
          drawText(g, String(count), x - 2, top + 1, { color: '#f8f8f0', shadow: null });
        }
      }
      this.tails(g, r, top, beat);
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
    g.restore();
    g.fillStyle = '#2a1c3c';
    g.fillRect(0, SHEET + ROW_H * 2, W, 1);
  }

  /** How long each note rang, over how long it's written. Shown once played, never before. */
  private tails(g: CanvasRenderingContext2D, row: number, top: number, beat: number): void {
    const { score, reader } = this;
    const last = (row + 1) * rowBeats(score) - 0.05;
    for (const n of score.notes) {
      const t = reader.tries[n.index]!;
      if (this.rowAt(n.beat) !== row || t.from === null || reader.waits || n.beats < 1) continue;
      const hold = reader.hold(n, beat);
      const x = beatX(score, n.beat, row) + 5;
      const to = (at: number) => Math.max(0, beatX(score, Math.min(at, last), row) - x);
      for (const p of n.pitches) {
        const y = top + ROW_BASE - p.step * STEP - 1;
        g.fillStyle = '#c4b494';
        g.fillRect(x, y, Math.max(0, to(n.beat + n.beats) - 6), 3);
        g.fillStyle =
          hold === 'short' ? '#e89030' : hold === 'over' ? '#d83838' : hold ? '#68b858' : '#88a8c8';
        g.fillRect(x, y, to(Math.min(t.until ?? beat, beat)), 3);
      }
    }
  }

  /** The band, behind the dance: stone until you've brought them in. */
  private players(g: CanvasRenderingContext2D, bounce: number): void {
    const { support } = this.reader;
    const here = PLAYERS.filter(([, need]) => support >= need).length;
    if (here > this.joined) this.cheer(JOINED[PLAYERS[here - 1]![0]]);
    this.joined = here;
    PLAYERS.forEach(([who], i) => {
      const on = i < here;
      drawPlayer(g, who, PLACES[i]!, FLOOR - 4 - (on ? bounce : 0), on, this.frame + i * 5);
    });
  }

  /** The dancers of one row, on their tiles. */
  private dance(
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
      const width = Math.max(8, beatX(score, n.beat + n.beats, row) - 12 - x0);
      const y = 78 - (Math.max(...n.pitches.map((p) => p.step)) + 7) * STEP;
      const lit = t.state === 'hit';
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
      for (const p of n.pitches) {
        const feet = 78 - (p.step + 7) * STEP;
        const child = n.beats < 1;
        // A short note is a child, a beat is one dancer, then a couple, then a whole line.
        const line = n.beats < 2 ? [0] : n.beats < 3 ? [-5, 6] : [-1, 11, 23];
        const since = beat - n.beat;
        const first = lit && since < Math.min(1, n.beats);
        line.forEach((dx, k) => {
          const flip = odd !== (k % 2 === 1);
          const pose: DancePose = !lit
            ? t.state === 'miss'
              ? 'sad'
              : 'stand'
            : first || (k + n.index + (odd ? 1 : 0)) % 3 === 0
              ? 'up'
              : 'kick';
          // They leap as they wake, then keep the beat.
          const leap = first ? Math.sin(Math.min(1, since / 0.6) * Math.PI) * 7 : 0;
          drawDancer(
            g,
            pose,
            lit ? n.index + k : null,
            x + dx,
            Math.max(16, feet - (lit ? bounce + leap : 0)),
            { flip, child },
          );
        });
      }
      // The name comes after you've read it, never before.
      if (t.state !== 'open') {
        const name = n.pitches.map((p) => p.name).join(' ');
        const w = textWidth(name);
        g.fillStyle = '#181028';
        g.fillRect(x - (w >> 1) - 2, y + 8, w + 4, 10);
        drawText(g, name, x, y + 9, {
          align: 'center',
          lower: true,
          shadow: null,
          color: lit ? (t.perfect ? '#f8d848' : '#f8f8f0') : '#f07060',
        });
      }
    }
    g.restore();
  }

  /** The guest who won't dance. Their bar fills to the percent that wins them over. */
  private guest(
    g: CanvasRenderingContext2D,
    boss: number,
    beat: number,
    bounce: number,
    odd: boolean,
  ): void {
    const { reader, score } = this;
    const who = BOSS_LIST[boss]!;
    const mood = Math.min(1, reader.percent / this.goal);
    if (mood === 1 && !this.charmed) {
      this.charmed = true;
      this.cheer("They can't resist!");
      this.fx('cheer');
      this.applause = 1;
    }
    const final = score.notes.at(-1)!;
    const end = final.beat + final.beats;
    const over = beat >= end - 0.5 && !reader.tries.some((t) => t.state === 'open');
    if (over && mood === 1) {
      this.applause = 1;
      if (!this.won) {
        this.won = true;
        this.fx('ovation');
        for (let k = 0; k < 8; k++) this.rose();
      }
      if (this.frame % 4 === 0) this.confetti(206 + Math.random() * 40, 34, 4);
    }
    // Not charmed, they walk out.
    const leave = over && mood < 1 ? Math.min(80, (beat - end + 0.5) * 60) : 0;
    const since = this.frame - this.missAt;
    const shake = since < 24 ? Math.round(Math.sin(since * 0.8) * 3) : 0;
    // First a tapping foot, then swaying, then really dancing.
    const sway = mood === 1 ? (odd ? 5 : -5) : mood > 0.5 ? (odd ? 2 : -2) : 0;
    const hop = mood === 1 ? bounce * 3 : mood > 0.25 ? bounce : 0;
    const x = 226 + sway + shake + leave;
    const y = FLOOR + 1 - hop;
    drawBig(g, who.sprite, x, y, 2);
    // A frown, a straight face, a smile.
    const curl = mood > 0.6 ? -2 : mood > 0.3 ? 0 : 2;
    g.fillStyle = '#20142c';
    const my = Math.round(y - 44 + who.mouth * 2);
    g.fillRect(Math.round(x) - 5, my, 10, 2);
    g.fillRect(Math.round(x) - 7, my + curl, 2, 2);
    g.fillRect(Math.round(x) + 5, my + curl, 2, 2);
  }

  /** How charmed the guest is, over the crowd's heads. */
  private mood(g: CanvasRenderingContext2D): void {
    const mood = Math.min(1, this.reader.percent / this.goal);
    g.fillStyle = '#181028';
    g.fillRect(201, WORLD_H - 8, 50, 7);
    g.fillStyle = '#483c60';
    g.fillRect(202, WORLD_H - 7, 48, 5);
    g.fillStyle = mood === 1 ? '#90f070' : '#f8d848';
    g.fillRect(202, WORLD_H - 7, Math.floor(48 * mood), 5);
  }

  /** You, with the guitar. */
  private hero(g: CanvasRenderingContext2D, beat: number): void {
    const { score, reader } = this;
    const x = this.heroX;
    const riding = this.scene === 'float';
    const ground = riding ? FLOOR - 9 : FLOOR;
    if (riding) {
      drawBig(g, 'cart', x, ground + 10);
      // Flowers all along it.
      for (let k = 0; k < 6; k++) {
        g.fillStyle = CONFETTI[k % 4]!;
        g.fillRect(Math.round(x) - 11 + k * 4, ground + (k % 2), 3, 3);
      }
    }
    if (reader.down) return drawHero(g, 'duck', x, ground);
    const since = this.frame - this.missAt;
    if (since < 26)
      // Off balance, then steady again.
      return drawHero(g, 'idle', x, ground, { lean: Math.round(Math.sin(since / 3) * 5) });
    const m = this.move;
    const sparkle = (count: number, cx: number, cy: number, r: number) => {
      for (let k = 0; k < count; k++) {
        const a = (k * 6.28) / count + this.frame / 6;
        g.fillStyle = CONFETTI[k % 5]!;
        g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 2, 2);
      }
    };
    if (
      m &&
      (m.kind === 'windmill' || m.kind === 'solo') &&
      beat < m.note.beat + m.note.beats - 0.25
    ) {
      const age = this.frame - m.at;
      if (m.kind === 'windmill') {
        // Round and round on the floor, for as long as the note.
        drawHero(g, 'jump', x, ground + 3, { turn: Math.floor(age / 5) });
        sparkle(8, x, ground - 7, 14 + (age % 6));
      } else {
        drawHero(g, 'duck', x + (age % 8 < 4 ? 1 : 0), ground);
        for (let k = 0; k < 4; k++) {
          const u = (age / 50 + k / 4) % 1;
          drawText(g, '♪', x + 12 + u * 34 + k * 3, ground - 16 - u * 34, {
            color: CONFETTI[k]!,
            shadow: null,
          });
        }
      }
      return;
    }
    if (m && m.kind !== 'windmill' && m.kind !== 'solo') {
      const age = this.frame - m.at;
      const u = age / LASTS[m.kind];
      if (u < 1) {
        const arc = 4 * u * (1 - u);
        switch (m.kind) {
          case 'flip':
            return drawHero(g, 'jump', x, ground - Math.round(28 * arc), {
              turn: Math.floor(u * 4),
            });
          case 'slide':
            // On their knees, along the floor.
            g.fillStyle = '#d8d0e0';
            for (let k = 0; k < 4; k++)
              g.fillRect(
                Math.round(x - 10 - k * 4 - age / 2),
                ground - 2 - ((k * 3 + age) % 4),
                2,
                1,
              );
            return drawHero(g, 'duck', x + Math.round(12 * arc), ground);
          case 'kick':
            return drawHero(g, 'run0', x, ground - Math.round(7 * arc), {
              lean: Math.round(5 * arc),
            });
          case 'shimmy':
            return drawHero(g, age % 6 < 3 ? 'run1' : 'run3', x + (age % 6 < 3 ? 2 : -2), ground, {
              lean: age % 6 < 3 ? 3 : -3,
            });
          case 'glide':
            // Backwards, without seeming to.
            for (let k = 2; k > 0; k--) {
              g.globalAlpha = 0.2 * (3 - k);
              drawHero(g, 'run3', x - 10 * arc + k * 6, ground);
            }
            g.globalAlpha = 1;
            return drawHero(g, age % 8 < 4 ? 'run3' : 'run1', x - 10 * arc, ground, { lean: 2 });
          case 'twirl': {
            // Thin and wide again, as things look when they turn.
            const wide = Math.abs(Math.cos(u * Math.PI * 4));
            g.save();
            g.translate(Math.round(x), 0);
            g.scale(Math.max(0.15, wide), 1);
            drawHero(g, 'idle', 0, ground - Math.round(8 * arc));
            g.restore();
            return sparkle(8, x, ground - 11 - 8 * arc, 6 + age / 2);
          }
        }
      }
    }
    const next = score.notes.find((n) => reader.tries[n.index]!.state === 'open');
    const resting = score.marks.some(
      (k) => k.note === null && beat >= k.beat && beat < k.beat + k.beats,
    );
    const still = beat < 0 || (reader.waits && !!next && next.beat - beat < 0.02);
    const pose = resting || still || riding ? 'idle' : `run${(this.frame >> 2) % 4}`;
    // A rest is a breath: they stand and nod to the beat.
    drawHero(g, pose, x, ground, { lean: resting && beat % score.meter.pulse < 0.3 ? 3 : 0 });
  }

  /** Heads along the front, and hands that go up when it's good. */
  private crowd(g: CanvasRenderingContext2D, bounce: number, odd: boolean): void {
    const joy = this.applause;
    for (let i = 0; i < 22; i++) {
      const x = i * 12 + ((i * 7) % 5);
      const keen = ((i * 37) % 22) / 22;
      const up = joy > 0.15 + keen * 0.6;
      const y = WORLD_H - 5 - ((i * 5) % 3) - (up ? bounce : 0);
      g.fillStyle = '#20142c';
      g.fillRect(x, y, 7, 8);
      g.fillRect(x - 1, y + 2, 9, 6);
      g.fillStyle = ['#5c3c50', '#3c3454', '#54402c'][i % 3]!;
      g.fillRect(x + 1, y + 1, 5, 2);
      if (!up) continue;
      // Clapping: apart, together.
      const apart = (this.frame + i * 3) % 10 < 5 ? 3 : 1;
      g.fillStyle = odd === (i % 2 === 0) ? '#f4b888' : '#c88860';
      g.fillRect(x + 3 - apart, y - 5, 2, 4);
      g.fillRect(x + 3 + apart, y - 5, 2, 4);
    }
  }

  private flying(g: CanvasRenderingContext2D): void {
    this.bits = this.bits.filter((b) => --b.life > 0);
    for (const b of this.bits) {
      const landed = b.rose && b.vy > 0 && b.y >= FLOOR - 1;
      if (!landed) {
        b.x += b.vx;
        b.y += b.vy;
        b.vy += b.rose ? 0.14 : 0.09;
        if (!b.rose) b.vx *= 0.96;
      }
      const x = Math.round(b.x);
      const y = Math.round(b.y);
      g.fillStyle = b.color;
      if (b.rose) {
        g.fillRect(x, y - 2, 3, 3);
        g.fillStyle = '#48a048';
        g.fillRect(x + 3, y, 4, 1);
      } else g.fillRect(x, y, 2, b.life % 8 < 4 ? 2 : 1);
    }
  }

  /** The Hush: it comes in from behind as your health goes, and takes the light. */
  private darkness(g: CanvasRenderingContext2D, scene: Scene): void {
    const { hp, down } = this.reader;
    const surge = Math.max(0, 1 - (this.frame - this.missAt) / 30) * 16;
    const near = scene === 'hush' ? 16 : 0;
    const goal = down ? W + 30 : ((100 - hp) / 100) * (this.heroX - 8) + near + surge - 12;
    this.hush += (goal - this.hush) * (down ? 0.04 : 0.1);
    if (this.hush < -8) return;
    for (let y = 0; y < WORLD_H; y += 2) {
      const wave = Math.sin(y / 9 + this.frame / 14) * 5 + Math.sin(y / 4 - this.frame / 9) * 2;
      const edge = Math.round(this.hush + wave);
      g.fillStyle = 'rgba(16, 10, 28, 0.9)';
      if (edge > 0) g.fillRect(0, y, edge, 2);
      g.fillStyle = 'rgba(72, 56, 112, 0.6)';
      g.fillRect(edge, y, 5, 2);
      if (y % 8 === 0) g.fillRect(edge + 7 + ((y + (this.frame >> 2)) % 7), y, 2, 2);
    }
    // Something in there is watching.
    if (this.hush > 14 && this.frame % 150 > 8) {
      const x = Math.round(this.hush) - 13;
      const y = 44 + Math.round(Math.sin(this.frame / 30) * 5);
      g.fillStyle = '#c8d0f8';
      g.fillRect(x, y, 3, 4);
      g.fillRect(x + 7, y, 3, 4);
    }
  }

  private hud(g: CanvasRenderingContext2D, bounce: number): void {
    const { reader } = this;
    g.fillStyle = '#181028';
    g.fillRect(0, 0, W, SHEET);
    const style = { shadow: null } as const;
    // Health: a heart that beats in time, and ten blocks.
    const { hp } = reader;
    if (hp !== this.hp) this.hpText = { by: hp - this.hp, at: this.frame };
    this.hp = hp;
    const since = this.hpText ? this.frame - this.hpText.at : 99;
    const low = hp <= 30;
    g.fillStyle = low && this.frame % 20 < 8 ? '#f8f8f0' : '#f04858';
    ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'].forEach((r, y) =>
      [...r].forEach((c, x) => {
        if (c === '#') g.fillRect(4 + x, 2 + y - (bounce ? 1 : 0), 1, bounce ? 2 : 1);
      }),
    );
    for (let k = 0; k < 10; k++) {
      const full = Math.max(0, Math.min(1, hp / 10 - k));
      g.fillStyle = '#403858';
      g.fillRect(14 + k * 6, 2, 5, 6);
      g.fillStyle =
        since < 8
          ? this.hpText!.by > 0
            ? '#e0ffd0'
            : '#f8f8f0'
          : low
            ? '#f04858'
            : hp <= 60
              ? '#f8b030'
              : '#58c858';
      g.fillRect(14 + k * 6, 2, Math.ceil(5 * full), 6);
    }
    drawText(g, String(reader.score), 114, 1, { ...style, align: 'right' });
    if (reader.times > 1) drawText(g, `x${reader.times}`, 118, 1, { ...style, color: '#f8d848' });
    if (reader.streak > 2)
      drawText(g, `♪${reader.streak}`, 172, 1, { ...style, align: 'right', color: '#c8c0d8' });
    drawText(g, `${reader.percent}%`, 252, 1, { ...style, align: 'right' });
    g.fillStyle = '#403858';
    g.fillRect(178, 3, 48, 4);
    g.fillStyle = reader.percent >= this.goal ? '#90d860' : '#48a0d0';
    g.fillRect(178, 3, Math.round(reader.percent * 0.48), 4);
    // The mark to reach.
    g.fillStyle = '#f8f8f0';
    g.fillRect(178 + Math.round(this.goal * 0.48), 2, 1, 6);
  }
}
