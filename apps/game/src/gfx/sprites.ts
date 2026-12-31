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
const CHILD = {
  stand: ['..kkk..', '.kHHHk.', '.kskkk.', '..ksk..', '.kAAAk.', '.ksAsk.', '.kBBBk.', '.kk.kk.'],
  up: ['k.kkk.k', 'kkHHHkk', '.kskkk.', '.kkskk.', '..kAk..', '..kAk..', '.kBBBk.', 'kk...kk'],
};
/** Left halves: they're the same on both sides. */
const DUKE = [
  '......kkkkk',
  '......kvvvv',
  '......kvvvv',
  '......krrrr',
  '...kkkkkkkk',
  '....kssssss',
  '....ksswkss',
  '....ksskkss',
  '....kssssss',
  '....kkhhhhh',
  '....khhksss',
  '.....ksssss',
  '...kkkkkkkk',
  '..kvvvvwwww',
  '.kvvvvvwwww',
  '.kvvkvvvwwy',
  '.kvvkvvvwww',
  '.kvvkvvvwwy',
  '..kskvvvvvv',
  '...kkvvvvvv',
  '....kpppkpp',
  '....kkkkkkk',
];
const BARONESS = [
  '.....kkkkkk',
  '...kkwwwwww',
  '..kwwwwwwww',
  '..kwwwmwwww',
  '..kwwkkkkkk',
  '..kwkssssss',
  '..kwksswkss',
  '..kwksskkss',
  '...kkssssss',
  '.....kkssss',
  '......kkkkk',
  '....kklllll',
  '...kllLlyll',
  '..kslkLllll',
  '..kskkkllll',
  '...kk.kllll',
  '....kkLLLLL',
  '...klllllll',
  '..kllLllLll',
  '.kllLllLllL',
  '.klllllllll',
  '.kkkkkkkkkk',
];
const CLOCKWORK = [
  '..........k',
  '.........ky',
  '..........k',
  '....kkkkkkk',
  '....kmmmmmm',
  '....kmkkkmm',
  '....kmkykmm',
  '....kmkkkmm',
  '....kmmmmmm',
  '....kmmmmmm',
  '....kkkkkkk',
  '.......kmmm',
  '..kkkkkkkkk',
  '.kmmkoooooo',
  '.kmmkookkkk',
  '.kmmkookyyy',
  '.kmkkookyky',
  '.kLkkookkkk',
  '..kk.kooooo',
  '.....kkkkkk',
  '.....kmmk..',
  '....kkkkk..',
];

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
const CART = [
  'kkkkkkkkkkkkkkkkkkkkkk',
  'kmmmmmmmmmmmmmmmmmmmmk',
  'kkkkkkkkkkkkkkkkkkkkkk',
  '.koooobooooobooooobok.',
  '.koooobooooobooooobok.',
  '.kbbbbbbbbbbbbbbbbbbk.',
  '..kkkkkkkkkkkkkkkkkk..',
  '...kmmk........kmmk...',
  '...kmLk........kLmk...',
  '....kk..........kk....',
];
const both = (half: readonly string[]) => half.map((r) => r + [...r].reverse().join(''));
const big = {
  cart: bake(CART),
  duke: bake(both(DUKE)),
  baroness: bake(both(BARONESS)),
  clockwork: bake(both(CLOCKWORK)),
};
/** Draws something large, scaled up in whole steps, standing at y and centred on x. */
export function drawBig(
  g: CanvasRenderingContext2D,
  what: keyof typeof big,
  x: number,
  y: number,
  scale = 1,
): void {
  const s = big[what];
  const w = s.width * scale;
  const h = s.height * scale;
  g.drawImage(s, Math.round(x - w / 2), Math.round(y - h), w, h);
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
  kick: dressed(DANCER.kick),
  sad: dressed(DANCER.sad),
};
const children = { stand: dressed(CHILD.stand), up: dressed(CHILD.up) };
export type DancePose = keyof typeof dancers;

/** Draws a dancer with their feet at y. With no costume they're frozen stone. */
export function drawDancer(
  g: CanvasRenderingContext2D,
  pose: DancePose,
  costume: number | null,
  x: number,
  y: number,
  { flip = false, child = false }: { flip?: boolean; child?: boolean } = {},
): void {
  const { stone, worn } = child
    ? children[pose === 'stand' || pose === 'sad' ? 'stand' : 'up']
    : dancers[pose];
  const s = costume === null ? stone : worn[costume % worn.length]!;
  const left = Math.round(x - s.width / 2);
  const top = Math.round(y - s.height);
  if (!flip) return void g.drawImage(s, left, top);
  g.save();
  g.translate(left + s.width, top);
  g.scale(-1, 1);
  g.drawImage(s, 0, 0);
  g.restore();
}

/** One of the band, with feet at y. `on`: playing, not yet joined is stone. */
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
