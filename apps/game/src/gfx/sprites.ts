/** Original sprites, drawn as text. Each letter is a colour in the palette. */
import type { Player } from '../score/counterpoint';

const PALETTE: Record<string, string> = {
  k: '#20142c',
  G: '#8fd05a',
  g: '#3f8f4a',
  r: '#e0503c',
  h: '#7a4024',
  s: '#f4b888',
  c: '#d8483c',
  C: '#f08050',
  o: '#e8a040',
  b: '#8a4a24',
  y: '#f8e070',
  p: '#4858a8',
  w: '#f8f8f0',
  l: '#58c0a8',
  L: '#a0f0c8',
  v: '#5c3c88',
  n: '#8c4058',
  m: '#8890a8',
};

const TOP = [
  '......kkkk......',
  '.....kGGGGk.....',
  '....kGGggggk....',
  '....krrrrrrk....',
  '..kkkkkkkkkkkk..',
  '.kggggggggggggk.',
  '..kkhhsssssskk..',
  '....hhsskssk....',
  '....khsskssk....',
  '....kkssssk.....',
  '...kCcccccckk...',
  '..kCcccCkkcckbk.',
  '..kCcckoobbbbbk.',
  '..kcckoybooskk..',
  '..kcckooookk....',
  '...kkckkkk......',
];
const LEGS: Record<string, string[]> = {
  run0: [
    '....kppkppk.....',
    '...kppk.kppk....',
    '..kppk...kppk...',
    '.kbbk....kbbbk..',
    '.kkk......kkkk..',
  ],
  run1: [
    '....kppppk......',
    '.....kpppk......',
    '....kppkpk......',
    '....kbbkbbk.....',
    '....kkkkkkk.....',
  ],
  run2: [
    '....kppkppk.....',
    '....kpkkppk.....',
    '...kbk..kppk....',
    '...kk...kbbbk...',
    '........kkkkk...',
  ],
  run3: [
    '....kpppppk.....',
    '....kppkppk.....',
    '....kppkkppk....',
    '....kbbbkbbk....',
    '....kkkkkkkk....',
  ],
  jump: [
    '....kppkppkk....',
    '....kppkkppbk...',
    '...kppk..kkbk...',
    '...kbbk....k....',
    '....kk..........',
  ],
  idle: [
    '....kppkppk.....',
    '....kppkppk.....',
    '....kppkppk.....',
    '....kbbkbbbk....',
    '....kkkkkkkk....',
  ],
};
/** The dancers. H, A and B are hair, top and skirt or trousers: each has their own. */
const DANCER = {
  stand: [
    '...kkkkk...',
    '..kHHHHHk..',
    '..kHsssHk..',
    '..kHkskHk..',
    '...ksssk...',
    '..kkAAAkk..',
    '.kskAAAksk.',
    '.kskAAAksk.',
    '..kkAAAkk..',
    '..kBBBBBk..',
    '..kBBBBBk..',
    '...kskskk..',
    '...kk.kk...',
  ],
  up: [
    '.k.kkkkk.k.',
    'kskHHHHHksk',
    'kskHsssHksk',
    'kskHkskHksk',
    '.kkksssskk.',
    '..kAAAAAk..',
    '...kAAAk...',
    '...kAAAk...',
    '...kAAAk...',
    '..kBBBBBk..',
    '.kBBBBBBBk.',
    '...kskskk..',
    '..kk...kk..',
  ],
  point: [
    '...kkkkk.kk',
    '..kHHHHHksk',
    '..kHsssHksk',
    '..kHkskHAk.',
    '...ksssAAk.',
    '..kkAAAAk..',
    '.kskAAAk...',
    '.ksskAAk...',
    '..kkAAAk...',
    '..kBBBBBk..',
    '..kBBBBBk..',
    '..kskkksk..',
    '..kk...kk..',
  ],
  squat: [
    '...........',
    '...........',
    '...kkkkk...',
    '..kHHHHHk..',
    '..kHsssHk..',
    '..kHkskHk..',
    'kkkkssskkkk',
    'kssAAAAAssk',
    '.kkkAAAkkk.',
    '..kBBBBBk..',
    '.kBBBBBBBk.',
    '.kskk.kksk.',
    '.kkk...kkk.',
  ],
  kick: [
    '...kkkkk...',
    '..kHHHHHk..',
    '..kHsssHk..',
    '..kHkskHk..',
    '...ksssk.kk',
    'kkkkAAAkksk',
    'kssAAAAAsk.',
    '.kkkAAAkk..',
    '...kAAAk...',
    '..kBBBBBk..',
    '.kBBBBBBBk.',
    'ksskk.ksk..',
    'kkk...kk...',
  ],
  sad: [
    '...........',
    '...........',
    '...........',
    '...kkkkk...',
    '..kHHHHHk..',
    '..kHHHHHk..',
    '..kHsssHk..',
    '..kkAAAkk..',
    '.kskAAAksk.',
    '.kkkAAAkkk.',
    '..kBBBBBk..',
    '.kBBBBBBBk.',
    '.kkkkkkkkk.',
  ],
};
/** Heads and bodies, left halves: they're the same on both sides. Limbs are drawn to the pose. */
const MONSTERS = {
  vampire: [
    '....kkkkk',
    '...kHHHHH',
    '...kHHHHH',
    '..kkHsssH',
    '..kssssss',
    '...kssess',
    '...kssess',
    '...ksssss',
    '...kkssss',
    '.kkvkkkkk',
    'kvvvrkwww',
    'kvvvrwwwy',
    'kvvvrwwww',
    'kvvvrwwwy',
    'kvvvvpppp',
    'kkkkkkkkk',
  ],
  werewolf: [
    '..kk.....',
    '..kfk..kk',
    '..kffkkff',
    '..kffffff',
    '..kffffff',
    '..kffefff',
    '..kffefff',
    '..kffFFFk',
    '..kkfFFFF',
    '..kkkkFFF',
    '.kffkkkkk',
    'kffffFFFF',
    'kffffFFFF',
    'kkffffFFF',
    '.kkpppppp',
    '.kkkkkkkk',
  ],
  swamp: [
    '.....k.kk',
    '....kgkgg',
    '...kggggg',
    '..kgGGGGG',
    '..kGGGGGG',
    '..kGGGeGG',
    '..kGGGeGG',
    '..kGGGGGG',
    '..kkGGGGG',
    '..kGGGGGG',
    '.kGgGGLLL',
    'kGGgGLLLL',
    'kGgGGLLLL',
    'kGGGgGLLL',
    '.kGgGGggG',
    '.kkkkkkkk',
  ],
};
const FUR = { ...PALETTE, H: '#3c3054', e: '#f8f8f0', f: '#8a5a3c', F: '#d0a070' };

function bake(
  rows: readonly string[],
  palette: Readonly<Record<string, string>> = PALETTE,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(...rows.map((r) => r.length));
  c.height = rows.length;
  const g = c.getContext('2d')!;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const fill = palette[ch];
      if (!fill) return;
      g.fillStyle = fill;
      g.fillRect(x, y, 1, 1);
    }),
  );
  return c;
}

export const HERO_W = 16;
export const HERO_H = TOP.length + 5;
const hero = Object.fromEntries(
  Object.entries(LEGS).map(([k, legs]) => [k, bake([...TOP, ...legs])]),
);
const both = (half: readonly string[]) => half.map((r) => r + [...r].reverse().join(''));
const monsters = {
  vampire: bake(both(MONSTERS.vampire), { ...FUR, s: '#d4dcec' }),
  werewolf: bake(both(MONSTERS.werewolf), FUR),
  swamp: bake(both(MONSTERS.swamp), FUR),
};
export type Monster = keyof typeof monsters;
/** Sleeve or fur, hand, leg. */
const LIMBS: Record<Monster, readonly [string, string, string]> = {
  vampire: ['#5c3c88', '#d4dcec', '#4858a8'],
  werewolf: ['#8a5a3c', '#d0a070', '#8a5a3c'],
  swamp: ['#8fd05a', '#a0f0c8', '#3f8f4a'],
};
/** Where the left and right hands are from their shoulders. */
const HANDS: Record<MonsterPose, readonly [number, number, number, number]> = {
  loom: [-7, -7, 7, -7],
  stand: [-2, 5, 2, 5],
  up: [-4, -9, 4, -9],
  kick: [-7, 0, 7, 0],
  point: [-3, 4, 7, -7],
  squat: [-6, 3, 6, 3],
};
export type MonsterPose = 'loom' | 'stand' | 'up' | 'kick' | 'point' | 'squat';

/** Draws a monster, twice the size of its pixels, with his feet at y. */
export function drawMonster(
  g: CanvasRenderingContext2D,
  who: Monster,
  pose: MonsterPose,
  face: 'cross' | 'plain' | 'happy',
  x: number,
  y: number,
  { flip = false, wide = 1 }: { flip?: boolean; wide?: number } = {},
): void {
  const [sleeve, hand, leg] = LIMBS[who];
  const dark = '#20142c';
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(2 * wide * (flip ? -1 : 1), 2);
  const px = (dx: number, dy: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(dx, dy, w, h);
  };
  const low = pose === 'squat' ? 1 : 3;
  const top = -16 - low;
  // Feet: apart when low, one out for a kick.
  const feet = pose === 'kick' ? [-4, 7] : pose === 'squat' ? [-6, 6] : [-4, 4];
  feet.forEach((fx, i) => {
    const lift = pose === 'kick' && i === 1 ? 2 : 0;
    if (lift) px(3, -5, 5, 4, dark);
    px(fx - 3, -4 - lift, 6, 4, dark);
    px(fx - 2, -4 - lift, 4, 3, leg);
  });
  // Arms, and the vampire's cape hanging from them.
  const [lx, ly, rx, ry] = HANDS[pose];
  for (const [from, dx, dy] of [
    [-7, lx, ly],
    [7, rx, ry],
  ] as const) {
    const shoulder = top + 11;
    const n = Math.max(Math.abs(dx), Math.abs(dy));
    const at = (k: number) =>
      [from + Math.round((dx * k) / n), shoulder + Math.round((dy * k) / n)] as const;
    if (who === 'vampire' && pose !== 'stand')
      for (let k = 0; k <= n; k++) {
        const [ax, ay] = at(k);
        const hem = top + 15 - Math.round((k / n) * 3) + (k % 3 === 1 ? 1 : 0);
        if (hem > ay) {
          px(ax - 1, ay, 2, hem - ay + 1, dark);
          px(ax - 1, ay, 2, hem - ay, '#a83048');
        }
      }
    for (let k = 0; k <= n; k++) px(at(k)[0] - 2, at(k)[1] - 2, 4, 4, dark);
    for (let k = 0; k <= n; k++) px(at(k)[0] - 1, at(k)[1] - 1, 2, 2, k > n - 2 ? hand : sleeve);
    if (pose === 'loom')
      for (const c of [-2, 0, 2]) px(at(n)[0] + c - 0.5, at(n)[1] - 4, 1, 2, '#f8f8f0');
  }
  g.drawImage(monsters[who], -9, top);
  // The face says how he's taking it.
  for (const side of [0, 1]) {
    const m = (dx: number) => (side ? -dx - 1 : dx);
    if (face === 'cross') {
      px(m(-3), top + 5, 1, 2, '#f04858');
      px(m(-5), top + 3, 1, 1, dark);
      px(m(-4), top + 4, 1, 1, dark);
      px(m(-3), top + 4, 1, 1, dark);
      px(m(-3), top + 9, 1, 1, dark);
    } else {
      px(m(-3), top + 6, 1, 1, dark);
      if (face === 'happy') px(m(-3), top + 7, 1, 1, dark);
    }
  }
  px(-2, top + 8, 4, face === 'plain' ? 1 : 2, dark);
  if (face !== 'plain') {
    px(-2, top + 8, 1, 1, '#f8f8f0');
    px(1, top + 8, 1, 1, '#f8f8f0');
  }
  g.restore();
}

/** Hair, top, bottom. */
const COSTUMES = [
  ['#7a4024', '#e0503c', '#f8e070'],
  ['#2c2438', '#58c0a8', '#4858a8'],
  ['#e8a040', '#a858b8', '#f8f8f0'],
  ['#c84830', '#f8e070', '#3f8f4a'],
  ['#483028', '#f080a0', '#5c3c88'],
  ['#d8d0c8', '#4898d8', '#e0503c'],
] as const;
/** What the Hush leaves: every colour gone. */
const STONE = { k: '#2c2838', s: '#a8a4b4', H: '#6c687c', A: '#8c889c', B: '#7c788c' };
const wear = ([H, A, B]: (typeof COSTUMES)[number]) => ({ ...PALETTE, H, A, B });
const dressed = (rows: readonly string[]) => ({
  stone: bake(rows, STONE),
  worn: COSTUMES.map((c) => bake(rows, wear(c))),
});
const dancers = {
  stand: dressed(DANCER.stand),
  up: dressed(DANCER.up),
  point: dressed(DANCER.point),
  squat: dressed(DANCER.squat),
  kick: dressed(DANCER.kick),
  sad: dressed(DANCER.sad),
};
export type DancePose = keyof typeof dancers;

/** Draws a dancer with their feet at y. With no costume they're frozen stone. */
export function drawDancer(
  g: CanvasRenderingContext2D,
  pose: DancePose,
  costume: number | null,
  x: number,
  y: number,
  { flip = false, wide = 1, scale = 1 }: { flip?: boolean; wide?: number; scale?: number } = {},
): void {
  const { stone, worn } = dancers[pose];
  const s = costume === null ? stone : worn[costume % worn.length]!;
  const w = Math.max(2, Math.round(s.width * wide)) * scale;
  const h = s.height * scale;
  g.save();
  g.translate(Math.round(x), Math.round(y) - h);
  if (flip) g.scale(-1, 1);
  g.drawImage(s, -Math.floor(w / 2), 0, w, h);
  g.restore();
}

/** One of the band, with feet at y. `on`: playing; otherwise the Hush has them. */
export function drawPlayer(
  g: CanvasRenderingContext2D,
  who: Player,
  x: number,
  y: number,
  on: boolean,
  frame: number,
): void {
  const c = (bright: string, stone: string) => (on ? bright : stone);
  const px = (dx: number, dy: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x) + dx, Math.round(y) + dy, w, h);
  };
  const wood = c('#a85c28', '#747084');
  const dark = '#20142c';
  const beat = on && frame % 16 < 8;
  drawDancer(g, 'stand', on ? { drums: 5, bass: 1, violin: 4, horn: 3 }[who] : null, x, y);
  if (who === 'drums') {
    px(-9, -7, 19, 8, dark);
    px(-8, -6, 17, 6, c('#d8483c', '#8c889c'));
    px(-8, -6, 17, 2, c('#f8f8f0', '#b8b4c4'));
    px(-13, -11, 6, 1, c('#f8e070', '#a8a4b4'));
    px(-11, -10, 1, 11, dark);
    px(beat ? -6 : -5, beat ? -11 : -8, 1, 4, c('#f8e070', '#a8a4b4'));
    px(beat ? 5 : 6, beat ? -8 : -11, 1, 4, c('#f8e070', '#a8a4b4'));
  } else if (who === 'bass') {
    px(4, -19, 3, 12, dark);
    px(5, -18, 1, 10, wood);
    px(1, -10, 9, 11, dark);
    px(2, -9, 7, 9, wood);
    px(3, -5, 5, 1, dark);
    px(beat ? 1 : 2, -7, 2, 2, c('#f4b888', '#a8a4b4'));
  } else if (who === 'violin') {
    px(2, -10, 8, 4, dark);
    px(3, -9, 4, 2, wood);
    px(7, -9, 4, 1, wood);
    const bow = on ? Math.round(Math.sin(frame / 7) * 3) : 0;
    for (let k = -5; k < 6; k++) px(6 + bow + (k >> 1), -8 + k, 1, 1, c('#f8f8f0', '#c8c4d4'));
  } else {
    px(1, -10, 8, 3, dark);
    px(1, -9, 8, 1, c('#f8e070', '#a8a4b4'));
    px(8, -12, 4, 7, dark);
    px(9, -11, 2, 5, c('#f8e070', '#a8a4b4'));
  }
}

export interface Pose {
  /** quarter turns, for flips and rolls */
  readonly turn?: number;
  /** pixels the head leans back */
  readonly lean?: number;
}
/** Draws the hero with their feet at y. They're never without the guitar. */
export function drawHero(
  g: CanvasRenderingContext2D,
  pose: string,
  x: number,
  y: number,
  { turn = 0, lean = 0 }: Pose = {},
): void {
  const left = Math.round(x - HERO_W / 2);
  const top = Math.round(y - HERO_H);
  const sprite = hero[pose] ?? hero.idle!;
  if (turn % 4) {
    g.save();
    g.translate(left + 8, top + 11);
    g.rotate((turn * Math.PI) / 2);
    g.drawImage(sprite, -8, -11);
    g.restore();
  } else if (lean) {
    // Bent back from the knees, a row at a time.
    for (let r = 0; r < HERO_H; r++) {
      const up = Math.max(0, 1 - r / 16);
      g.drawImage(
        sprite,
        0,
        r,
        HERO_W,
        1,
        left - Math.round(up * lean),
        top + r + Math.round(up * lean * 0.4),
        HERO_W,
        1,
      );
    }
  } else if (pose === 'duck')
    // The top half, sunk to the ground.
    g.drawImage(hero.idle!, 0, 0, HERO_W, 16, left, top + 6, HERO_W, 16);
  else g.drawImage(sprite, left, top);
}
