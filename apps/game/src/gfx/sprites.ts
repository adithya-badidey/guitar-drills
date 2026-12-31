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
const SLIME = [
  [
    '....kkkk....',
    '..kkLLllkk..',
    '.kLLllllllk.',
    '.klkllklllk.',
    'kllkllkllllk',
    'kllllllllllk',
    '.kkkkkkkkkk.',
  ],
  [
    '............',
    '...kkkkkk...',
    '.kkLLllllkk.',
    'kLLllllllllk',
    'kllkllklllllk'.slice(0, 12),
    'kllllllllllk',
    '.kkkkkkkkkk.',
  ],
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
const slime = SLIME.map(bake);

/** Draws the hero with their feet at y. */
export function drawHero(g: CanvasRenderingContext2D, pose: string, x: number, y: number): void {
  g.drawImage(hero[pose] ?? hero.idle!, Math.round(x - HERO_W / 2), Math.round(y - HERO_H));
}
export function drawSlime(g: CanvasRenderingContext2D, frame: number, x: number, y: number): void {
  const s = slime[frame % 2]!;
  g.drawImage(s, Math.round(x), Math.round(y - s.height));
}
