/** Original sprites, drawn as text. Each letter is a colour in the palette. */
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
/** The Ink: one kind for each length of note. */
const FLIER = [
  ['kk......kk', 'kvkkkkkkvk', 'kvvkvvkvvk', '.kvwkkwvk.', '..kvvvvk..', '...kkkk...'],
  ['..........', '..kkkkkk..', 'kkkvvvvkkk', 'kvvwkkwvvk', 'kkkvvvvkkk', '...kkkk...'],
];
const GRUNT = [
  '...kkkkk...',
  '..knnnnnk..',
  '.knnnnnnnk.',
  '.kkkkkkkkk.',
  '..kwkvwkk..',
  '..kvvvvvk..',
  'kkkkvvvkkk.',
  'kmmmkvvvvk.',
  'kkkkvvvvvk.',
  '..kvvvvvk..',
  '..kvk.kvk..',
  '..kkk.kkk..',
];
const SHIELD = [
  '.....kkkkk....',
  '....knnnnnk...',
  '...knnnnnnnk..',
  '.kkkkkkkkkkk..',
  'kmmmkkwkvwk...',
  'kmLmkvvvvvk...',
  'kmLmkkvvvkkk..',
  'kmLmkvvvvvvk..',
  'kmLmkvvvvvvk..',
  'kmmmkvvvvvk...',
  'kmmmkvvvvvk...',
  'kmmmkvk.kvk...',
  '.kkkkkk.kkk...',
];
const TANK = [
  '.........kkkkkk.......',
  '........knnnnnnk......',
  '........knwknwknk.....',
  'kkkkkkkkknnnnnnnk.....',
  'kmmmmmmmmnnnnnnnkkk...',
  'kkkkkkkkknnnnnnnnnnk..',
  '...kkkkkkkkkkkkkkkkkk.',
  '..kvvvvvvvvvvvvvvvvvvk',
  '..kvvvvvvvvvvvvvvvvvvk',
  '.kkkkkkkkkkkkkkkkkkkkk',
  'kmkkmmkkmmkkmmkkmmkkmk',
  'kmkkmmkkmmkkmmkkmmkkmk',
  '.kkkkkkkkkkkkkkkkkkkk.',
];

function bake(rows: readonly string[]): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = Math.max(...rows.map((r) => r.length));
  c.height = rows.length;
  const g = c.getContext('2d')!;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const fill = PALETTE[ch];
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
/** The bosses: the Ink's general, its admiral, and a crab made of iron. */
const GENERAL = [
  '.......kkkkkkkk.......',
  '......kyyyyyyyyk......',
  '.....knnnnyynnnnk.....',
  '....knnnnnyynnnnnk....',
  '...kkkkkkkkkkkkkkkk...',
  '...kvvvvvvvvvvvvvvk...',
  '...kvwwwvvvvvwwwvvk...',
  '...kvwkkwvvvwkkwvvk...',
  '...kvvwwvvvvvwwvvvk...',
  '..kvvvvvvvvvvvvvvvvk..',
  '..kvvkwkwkwkwkwkvvvk..',
  '..kvvvkkkkkkkkkvvvvk..',
  '.kkvvvvvvvvvvvvvvvvkk.',
  'kmmkvvnnnyynnnnvvvkmmk',
  'kmmkvnnnnyynnnnnvvkmmk',
  'kmmkvnnnnnnnnnnnvvkmmk',
  '.kkvvnnnnyynnnnnvvvkk.',
  '...kvvvvvvvvvvvvvvk...',
  '...kvvvkkkkkkkkvvvk...',
  '..kkkkkk......kkkkkk..',
];
const ADMIRAL = [
  '........kkkkkk........',
  '.......kyyyyyyk.......',
  '.....kknnnyynnnkk.....',
  '....kkkkkkkkkkkkkk....',
  '....kvvvvvvvvvvvvk....',
  '...kvvvvvvvvvvvvvvk...',
  '...kvwwwwvvvvwwwwvk...',
  '...kvwkkwvvvvwkkwvk...',
  '...kvwkkwvvvvwkkwvk...',
  '...kvvwwvvvvvvwwvvk...',
  '...kvvvvvkkkkvvvvvk...',
  '...kvvvvkrrrrkvvvvk...',
  '....kvvvvkkkkvvvvk....',
  '..kkvvvvvvvvvvvvvvkk..',
  '.kvvkvvkvvkkvvkvvkvvk.',
  'kvvk.kvk.kvvk.kvk.kvvk',
  'kvk..kvk.kvvk.kvk..kvk',
  'kvvk.kvvkkvvkkvvk.kvvk',
  '.kwvk.kwvkkkkvwk.kvwk.',
  '..kkk..kkk..kkk..kkk..',
];
const CRAB = [
  '..kk..............kk..',
  '.kmmk............kmmk.',
  'kmLmmk..........kmmLmk',
  'kmk.kmk........kmk.kmk',
  'kmk.kmk........kmk.kmk',
  '.kmmmk..kkkkkk..kmmmk.',
  '..kmk.kknnnnnnkk.kmk..',
  '..kmkknnnnyynnnnkkmk..',
  '...kknnwwwnnwwwnnkk...',
  '...knnnwkwnnwkwnnnk...',
  '...knnnwwwnnwwwnnnk...',
  '..knnnnnnnnnnnnnnnnk..',
  '..knykwkwkwkwkwkwynk..',
  '..knykkkkkkkkkkkkynk..',
  '...knnnnnnnnnnnnnnk...',
  '..kkkkkkkkkkkkkkkkkk..',
  '.kmk.kmk......kmk.kmk.',
  'kmk..kmk......kmk..kmk',
  'kmk..kmk......kmk..kmk',
  'kk...kk........kk...kk',
];
/** What comes up behind you: all teeth. */
const CHASER = [
  [
    '......kkkkkkkk......',
    '...kkkvvvvvvvvkkk...',
    '..kvvvvvvvvvvvvvvk..',
    '.kvvvvvvvvwwwvvvvvk.',
    '.kvvvvvvvwwkkwvvvvk.',
    'kvvvvvvvvwwkkwvvvvvk',
    'kvvvvvvvvvwwwvvvvvvk',
    'kvvvvvvkwkwkwkwkwkwk',
    'kvvvvvkrrrrrrrrrrrr.',
    'kvvvvvkrrrrrrrrrr...',
    'kvvvvvkrrrrrrrrrrrr.',
    'kvvvvvvkwkwkwkwkwkwk',
    'kvvvvvvvvvvvvvvvvvvk',
    '.kvvvvvvvvvvvvvvvvk.',
    '..kkvvvkkkvvvkkvvk..',
    '....kkk...kkk..kk...',
  ],
  [
    '......kkkkkkkk......',
    '...kkkvvvvvvvvkkk...',
    '..kvvvvvvvvvvvvvvk..',
    '.kvvvvvvvvwwwvvvvvk.',
    '.kvvvvvvvwwkkwvvvvk.',
    'kvvvvvvvvwwkkwvvvvvk',
    'kvvvvvvvvvwwwvvvvvvk',
    'kvvvvvvvvvvvvvvvvvvk',
    'kvvvvvvkwkwkwkwkwkwk',
    'kvvvvvvwkwkwkwkwkwkk',
    'kvvvvvvvvvvvvvvvvvvk',
    'kvvvvvvvvvvvvvvvvvvk',
    'kvvvvvvvvvvvvvvvvvvk',
    '.kvvvvvvvvvvvvvvvvk.',
    '..kvvkkvvvkkkvvvkk..',
    '...kk..kkk...kkk....',
  ],
];
const big = {
  cart: [bake(CART)],
  general: [bake(GENERAL)],
  admiral: [bake(ADMIRAL)],
  crab: [bake(CRAB)],
  chaser: CHASER.map(bake),
};
/** Draws something large, scaled up in whole steps, standing at y and centred on x. */
export function drawBig(
  g: CanvasRenderingContext2D,
  what: keyof typeof big,
  x: number,
  y: number,
  scale = 1,
  frame = 0,
): void {
  const s = big[what][frame % big[what].length]!;
  const w = s.width * scale;
  const h = s.height * scale;
  g.drawImage(s, Math.round(x - w / 2), Math.round(y - h), w, h);
}

const foes = {
  flier: FLIER.map(bake),
  grunt: [bake(GRUNT)],
  shield: [bake(SHIELD)],
  tank: [bake(TANK)],
};
export type Foe = keyof typeof foes;
/** The longer the note, the bigger the enemy. */
export const foeFor = (beats: number): Foe =>
  beats < 1 ? 'flier' : beats < 2 ? 'grunt' : beats < 3 ? 'shield' : 'tank';

export interface Pose {
  /** quarter turns, for flips and rolls */
  readonly turn?: number;
  /** pixels the head leans back */
  readonly lean?: number;
}
/** Draws the hero with their feet at y. The guitar is the weapon. */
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
/** Draws an enemy standing at y, centred on x. */
export function drawFoe(
  g: CanvasRenderingContext2D,
  foe: Foe,
  x: number,
  y: number,
  frame: number,
): void {
  const s = foes[foe][frame % foes[foe].length]!;
  g.drawImage(s, Math.round(x - s.width / 2), Math.round(y - s.height));
}
