/**
 * The play screen: two rows of sheet music on top, and below them a stage. You and the band
 * are at the back; the floor in front is full of people the Hush has turned to stone. Good
 * notes wake them, one after another, and they all dance the same steps in time. Nothing
 * down here says which note comes next: only the page does.
 *
 * In a boss fight they start out dancing, until a monster turns up and they run. As you play
 * well they edge back in, and he comes around, and in the end he's dancing with them.
 */
import type { Fx } from '../audio/synth';
import type { Player } from '../score/counterpoint';
import type { Level } from '../score/levels';
import type { Note, Score } from '../score/notation';
import { DANCERS, type Hold, type Reader } from '../score/reader';
import { ROUTINES, tellStory, type Move, type Step, type Story } from '../score/story';
import { drawText, textWidth } from './font';
import { beatX, drawRow, PAPER, ROW_BASE, ROW_H, rowBeats, rowsOf, STEP } from './sheet';
import { drawDancer, drawHero, drawMonster, drawPlayer } from './sprites';
import { drawWorld, H, THEMES, W, WORLD_H } from './world';

const TOP = H - WORLD_H;
const SHEET = 10;
/** The last part of a row, in beats, when the next one slides in. */
const TURN = 0.4;
const NATURAL = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const FLATS = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];
/** The band's platform: where feet go, and who stands where around you. */
const RISER = 57;
const YOU = 128;
const BAND: readonly (readonly [Player, number])[] = [
  ['drums', 62],
  ['bass', 96],
  ['violin', 160],
  ['horn', 194],
];
/** Where people dance, in the order they wake: from the middle out, the front row first. */
const SPOTS = [
  ...Array.from({ length: 9 }, (_, i) => ({ x: 28 + i * 25, y: 98 })),
  ...Array.from({ length: 10 }, (_, i) => ({ x: 15 + i * 25, y: 85 })),
].sort((a, b) => Math.abs(a.x - YOU) - Math.abs(b.x - YOU) || b.y - a.y);
/** With a monster in the middle: the edges first, and closer to him as they dare. */
const ROUND_HIM = SPOTS.filter((s) => Math.abs(s.x - YOU) > 15).reverse();
/** When he arrives, and when they've seen him, in frames. */
const ARRIVES = 24;
const LANDS = 54;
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
/** The monsters: one for each song of a section, in the same order. */
export const BOSS_LIST = [
  { sprite: 'vampire', name: 'The vampire' },
  { sprite: 'werewolf', name: 'The werewolf' },
  { sprite: 'swamp', name: 'The swamp monster' },
] as const;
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
  /** what you just played or missed, to show its name */
  private said: { name: string; right: boolean; at: number } | null = null;
  private move: { kind: Move; at: number; note: Note } | null = null;
  private readonly story: Story;
  /** how far in the Hush has come, in pixels */
  private hush = -12;
  private won = false;
  /** how far the monster has come around: 0 to 3 */
  private warmth = 0;
  /** where everyone is, while a monster has them running */
  private readonly places = ROUND_HIM.map((p) => p.x);
  private bits: Bit[] = [];
  private color = 0;
  private cheerAt = -99;
  private cheerText = '';
  private missAt = -99;
  /** how many are dancing, and when the last one woke */
  private dancing = 0;
  private wokeAt = -99;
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
    this.story = tellStory(score, rowsOf(score));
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
    this.fx(kind);
    this.fx('clap', times + (n.beats >= 2 ? 1 : 0));
    this.said = { name: n.pitches.map((p) => p.name).join(' '), right: true, at: this.frame };
    if (perfect && n.index % 3 === 0) this.rose();
    const { streak } = this.reader;
    if (streak > 0 && streak % 12 === 0) {
      this.fx('cheer');
      this.cheer(['Bravo!', 'Encore!', 'Magnificent!'][(streak / 12 - 1) % 3]!);
      for (let k = 0; k < 3; k++) this.rose();
    } else if (perfect && this.frame - this.cheerAt > 40) this.cheer('Perfect');
  }
  miss(n: Note): void {
    this.said = { name: n.pitches.map((p) => p.name).join(' '), right: false, at: this.frame };
    this.fx('gasp');
    this.fx('hush');
    if (this.reader.hp > 0 && this.reader.hp <= 30) this.fx('alarm');
    this.move = null;
    this.missAt = this.frame;
  }
  /** A wrong note: what it was, never what it should have been. */
  slip(name: string): void {
    // A strum is one stumble, whatever it costs.
    if (this.frame - this.missAt > 8) this.fx('wrong');
    this.said = { name, right: false, at: this.frame };
    this.move = null;
    this.missAt = this.frame;
  }
  /** Says how a long note was held. */
  held(hold: Hold, beats: number): void {
    if (hold === 'short') this.cheer('Hold it longer');
    else if (hold === 'over') this.cheer('Stop it for the rest');
    else if (beats >= 2) this.cheer('Held!');
  }
  /** Says how loud the band now is. */
  volume(level: number): void {
    this.cheer(level ? `Band ${level}` : 'Band off');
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
  /** Thrown from the floor, to land by you. */
  private rose(): void {
    const x = 40 + Math.random() * 180;
    this.bits.push({
      x,
      y: WORLD_H - 4,
      vx: (YOU + Math.random() * 40 - 20 - x) / 40,
      vy: -3.9,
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
    drawWorld(g, this.level.theme, 0, 0, this.color, this.frame);
    const pulse = score.meter.pulse;
    const phase = (((beat / pulse) % 1) + 1) % 1;
    const bounce = phase < 0.15 ? 2 : phase < 0.3 ? 1 : 0;
    const odd = Math.floor(beat / pulse) % 2 !== 0;
    this.platform(g, odd);
    for (const [k, [who, x]] of BAND.entries())
      drawPlayer(g, who, x, RISER - bounce, !reader.down, this.frame + k * 5);
    this.hero(g, beat);
    if (this.boss === null) this.floor(g, row, beat, bounce);
    else this.fright(g, this.boss, row, beat, bounce);
    this.flying(g);
    if (this.boss !== null && !this.won && this.frame > LANDS) this.mood(g);
    this.darkness(g);
    g.restore();

    this.hud(g, bounce);
    if (this.hpText && this.frame - this.hpText.at < 28) {
      const { by, at } = this.hpText;
      drawText(g, `${by > 0 ? '+' : ''}${by}`, YOU + 22, TOP + 34 - ((this.frame - at) >> 1), {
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

  /**
   * How long each note rang, over how long it's written. Shown once played, never before.
   * It never runs on past the note's own length, or over the bar line at the end of it.
   */
  private tails(g: CanvasRenderingContext2D, row: number, top: number, beat: number): void {
    const { score, reader } = this;
    const { bar } = score.meter;
    const rowEnd = (row + 1) * rowBeats(score);
    for (const n of score.notes) {
      const t = reader.tries[n.index]!;
      if (this.rowAt(n.beat) !== row || t.from === null || reader.waits || n.beats < 1) continue;
      const hold = reader.hold(n, beat);
      const x = beatX(score, n.beat, row) + 5;
      const end = n.beat + n.beats;
      const atBar = Math.abs(end / bar - Math.round(end / bar)) < 1e-6;
      const stop = end >= rowEnd - 1e-6 ? 247 : beatX(score, end, row) - (atBar ? 14 : 6);
      const full = Math.max(0, stop - x);
      const rang = (Math.min(t.until ?? beat, beat) - n.beat) / Math.min(n.beats, rowEnd - n.beat);
      for (const p of n.pitches) {
        const y = top + ROW_BASE - p.step * STEP - 1;
        g.fillStyle = '#c4b494';
        g.fillRect(x, y, full, 3);
        g.fillStyle =
          hold === 'short' ? '#e89030' : hold === 'over' ? '#d83838' : hold ? '#68b858' : '#88a8c8';
        g.fillRect(x, y, Math.round(full * Math.max(0, Math.min(1, rang))), 3);
      }
    }
  }

  /** What the band stands on, lit by the beat. */
  private platform(g: CanvasRenderingContext2D, odd: boolean): void {
    const [top, light, body, dark] = THEMES[this.level.theme].ledge;
    const left = 38;
    const width = W - left * 2;
    g.fillStyle = '#181028';
    g.fillRect(left - 1, RISER - 1, width + 2, 12);
    g.fillStyle = body;
    g.fillRect(left, RISER, width, 10);
    g.fillStyle = top;
    g.fillRect(left, RISER, width, 2);
    for (let i = 0; i < 12; i++) {
      g.fillStyle = (i % 2 === 0) === odd ? light : dark;
      g.fillRect(left + 6 + i * 15, RISER + 5, 3, 3);
    }
  }

  /** The step everyone is on. */
  private step(row: number, beat: number): Step {
    const routine = ROUTINES[this.story.routines[row]!]!;
    const at = Math.floor((Math.max(0, beat) / this.score.meter.pulse) * 2 + 1e-6);
    return routine[at % routine.length]!;
  }

  /** Everyone on the floor: the woken all in step, the rest still stone. */
  private floor(g: CanvasRenderingContext2D, row: number, beat: number, bounce: number): void {
    const { reader } = this;
    const count = Math.min(DANCERS, Math.floor(reader.dancers + 1e-6));
    if (count > this.dancing) {
      this.wokeAt = this.frame;
      const { x, y } = SPOTS[count - 1]!;
      this.confetti(x, y - 24, 8);
      if (count === DANCERS) this.cheer('Everybody dance!');
    }
    this.dancing = count;
    const now = this.step(row, beat);
    // A miss throws everyone for a moment, together.
    const since = this.frame - this.missAt;
    const trip = since < 22 ? Math.round(Math.sin(since / 2) * 2) : 0;
    const order = SPOTS.map((s, i) => ({ ...s, i })).sort((a, b) => a.y - b.y);
    for (const { x, y, i } of order) {
      const awake = i < count && !reader.down;
      if (!awake) {
        // Whoever just stopped sits down before turning to stone.
        const tired = since < 40 && i < count + 2 && !reader.down;
        drawDancer(g, tired ? 'sad' : 'stand', tired ? i : null, x, y, { scale: 2 });
        continue;
      }
      if (beat < 0 || trip) {
        drawDancer(g, 'stand', i, x + trip, y - bounce, { scale: 2 });
        continue;
      }
      const fresh = i === count - 1 ? Math.max(0, 1 - (this.frame - this.wokeAt) / 16) : 0;
      const leap = Math.sin(fresh * Math.PI) * 12;
      const { pose, flip, wide } = now;
      drawDancer(g, pose, i, x + now.dx, y - now.hop - leap, { flip, wide, scale: 2 });
    }
  }

  /** The monster in the middle, and the people he's scared away. */
  private fright(
    g: CanvasRenderingContext2D,
    boss: number,
    row: number,
    beat: number,
    bounce: number,
  ): void {
    const { reader, score, frame } = this;
    const { sprite } = BOSS_LIST[boss]!;
    if (frame === ARRIVES) this.fx('boss', boss + 1);
    if (frame === LANDS) this.fx('gasp');
    const mood = Math.min(1, reader.percent / this.goal);
    // He listens, then can't help dancing, then he's one of them.
    const warmth = mood === 1 ? 3 : mood >= 0.5 ? 2 : mood >= 0.25 ? 1 : 0;
    if (warmth > this.warmth) {
      this.cheer(['', 'Is he listening?', "He's dancing!", "He's one of us!"][warmth]!);
      if (warmth > 1) this.fx('cheer');
      if (warmth === 3) this.confetti(YOU, 60, 16);
    }
    this.warmth = warmth;
    const final = score.notes.at(-1)!;
    const end = final.beat + final.beats;
    const over = beat >= end - 0.5 && !reader.tries.some((t) => t.state === 'open');
    if (over && mood === 1) {
      if (!this.won) {
        this.won = true;
        this.fx('ovation');
        for (let k = 0; k < 8; k++) this.rose();
      }
      if (frame % 4 === 0) this.confetti(YOU - 30 + Math.random() * 60, 50, 4);
    }

    const since = frame - this.missAt;
    const trip = since < 22 ? Math.round(Math.sin(since / 2) * 2) : 0;
    const now = this.step(row, beat);
    const count = reader.down
      ? 0
      : Math.min(ROUND_HIM.length, Math.round((reader.dancers * ROUND_HIM.length) / DANCERS));
    ROUND_HIM.map((spot, i) => ({ ...spot, i }))
      .sort((a, b) => a.y - b.y)
      .forEach(({ x, y, i }) => {
        const stays = frame < LANDS || i < count;
        const goal = stays ? x : x < YOU ? -24 : W + 24;
        const gap = goal - this.places[i]!;
        this.places[i]! += Math.sign(gap) * Math.min(Math.abs(gap), stays ? 3 : 4);
        const at = this.places[i]!;
        if (at <= -20 || at >= W + 20) return;
        if (Math.abs(gap) > 4) {
          // Running: arms in the air when it's away from him.
          const stride = (frame + i * 3) % 10 < 5;
          drawDancer(g, stride ? (stays ? 'stand' : 'up') : 'kick', i, at, y - (stride ? 2 : 0), {
            flip: gap > 0,
            scale: 2,
          });
        } else if (beat < 0 || trip) {
          const { pose, flip } = ROUTINES[0]![Math.floor(frame / 15) % 8]!;
          const party = frame < ARRIVES;
          drawDancer(g, party ? pose : 'stand', i, at + trip, y - bounce, {
            flip: party && flip,
            scale: 2,
          });
        } else
          drawDancer(g, now.pose, i, at + now.dx, y - now.hop, {
            flip: now.flip,
            wide: now.wide,
            scale: 2,
          });
      });

    if (frame < ARRIVES) return;
    // The vampire swoops down, the werewolf leaps in, and the swamp monster comes up.
    const u = Math.min(1, (frame - ARRIVES) / (LANDS - ARRIVES));
    let x = YOU + (sprite === 'werewolf' ? (1 - u) * 160 : 0);
    let y = 98;
    if (sprite === 'vampire') y -= (1 - u) * 110;
    else if (sprite === 'werewolf') y -= Math.sin(u * Math.PI) * 40;
    else y += (1 - u) * 60;
    // Never won over, he slopes off.
    if (over && mood < 1) x += (beat - end + 0.5) * 60;
    const upset = since < 40 && warmth < 2;
    if (warmth === 0 || upset || reader.down) {
      const prowl = u < 1 ? 0 : Math.sin(frame / 22) * 14;
      const shake = upset ? Math.round(Math.sin(frame) * 1.5) : 0;
      drawMonster(g, sprite, 'loom', 'cross', x + prowl + shake, y - (frame % 30 < 15 ? 1 : 0));
    } else if (warmth === 1 || trip || over) {
      // Nodding along; or, at the end, hands in the air.
      const joy = over && mood === 1;
      const pose = joy && frame % 24 < 12 ? 'up' : 'stand';
      drawMonster(g, sprite, pose, joy ? 'happy' : 'plain', x + trip, y - bounce);
    } else {
      // The same steps as everyone else, smaller until he lets go.
      const much = warmth === 3 ? 1 : 0.5;
      drawMonster(g, sprite, now.pose, 'happy', x + now.dx * much, y - now.hop * much, now);
    }
  }

  /** How far he's come around, in the corner of the stage. */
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
    const x = YOU;
    const ground = RISER;
    // The name comes after you've read it, never before.
    const { said } = this;
    if (said && this.frame - said.at < 40) {
      const w = textWidth(said.name) + 6;
      g.fillStyle = '#181028';
      g.fillRect(YOU - 14 - w, 26, w, 11);
      drawText(g, said.name, YOU - 11 - w, 28, {
        lower: true,
        shadow: null,
        color: said.right ? '#f8d848' : '#f07060',
      });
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
            return drawHero(g, 'jump', x, ground - Math.round(14 * arc), {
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
    const pose = resting || still ? 'idle' : `run${(this.frame >> 2) % 4}`;
    // A rest is a breath: they stand and nod to the beat.
    drawHero(g, pose, x, ground, { lean: resting && beat % score.meter.pulse < 0.3 ? 3 : 0 });
  }

  private flying(g: CanvasRenderingContext2D): void {
    this.bits = this.bits.filter((b) => --b.life > 0);
    for (const b of this.bits) {
      const landed = b.rose && b.vy > 0 && b.y >= RISER - 1;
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

  /** The Hush: it closes in from both sides as your health goes, and takes the light. */
  private darkness(g: CanvasRenderingContext2D): void {
    const { hp, down } = this.reader;
    const surge = Math.max(0, 1 - (this.frame - this.missAt) / 30) * 12;
    const goal = down ? YOU + 20 : ((100 - hp) / 100) * (YOU - 30) + surge - 12;
    this.hush += (goal - this.hush) * (down ? 0.05 : 0.1);
    if (this.hush < -8) return;
    for (const right of [false, true]) {
      g.save();
      if (right) {
        g.translate(W, 0);
        g.scale(-1, 1);
      }
      for (let y = 0; y < WORLD_H; y += 2) {
        const drift = this.frame + (right ? 40 : 0);
        const wave = Math.sin(y / 9 + drift / 14) * 5 + Math.sin(y / 4 - drift / 9) * 2;
        const edge = Math.round(this.hush + wave);
        g.fillStyle = 'rgba(16, 10, 28, 0.9)';
        if (edge > 0) g.fillRect(0, y, edge, 2);
        g.fillStyle = 'rgba(72, 56, 112, 0.6)';
        g.fillRect(edge, y, 5, 2);
        if (y % 8 === 0) g.fillRect(edge + 7 + ((y + (drift >> 2)) % 7), y, 2, 2);
      }
      // Something in there is watching.
      if (this.hush > 14 && (this.frame + (right ? 70 : 0)) % 150 > 8) {
        const x = Math.round(this.hush) - 13;
        const y = 40 + Math.round(Math.sin(this.frame / 30 + (right ? 2 : 0)) * 5);
        g.fillStyle = '#c8d0f8';
        g.fillRect(x, y, 3, 4);
        g.fillRect(x + 7, y, 3, 4);
      }
      g.restore();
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
