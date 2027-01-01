/** The places: each painted once in colour and once in ink. Reading brings the colour back. */
export const W = 256;
export const H = 224;
/** The world is the bottom of the screen. */
export const WORLD_H = 100;
export const FLOOR = 90;
const LOOP = 512;

export type ThemeName =
  | 'meadow'
  | 'beach'
  | 'cave'
  | 'festival'
  | 'wood'
  | 'mine'
  | 'deep'
  | 'castle'
  | 'goblin'
  | 'frost'
  | 'neon'
  | 'star';
type Prop =
  | 'pine'
  | 'palm'
  | 'mushroom'
  | 'stall'
  | 'dead'
  | 'crystal'
  | 'column'
  | 'tower'
  | 'spike'
  | 'snowpine'
  | 'building'
  | 'pylon';
type Wave = readonly [count: number, size: number, phase: number];

export interface Theme {
  readonly sky: readonly string[];
  readonly orb: readonly [color: string, x: number, y: number, r: number] | null;
  readonly far: readonly [string, string, readonly Wave[]];
  readonly near: readonly [string, string, readonly Wave[]];
  readonly prop: readonly [Prop, count: number, string, string, string];
  /** ledges: top, light, body, dark */
  readonly ledge: readonly [string, string, string, string];
  readonly floor: readonly [string, string, string];
  /** drifting specks: colour, sideways and downward speed, how many, size */
  readonly specks: readonly [string, number, number, number, number];
}
const HILLS: Wave[] = [
  [3, 30, 0.1],
  [7, 10, 0.4],
  [32, 3, 0],
];
const LOW: Wave[] = [
  [4, 14, 0.3],
  [9, 6, 0.7],
];
const SHARP: Wave[] = [
  [5, 44, 0.2],
  [13, 16, 0.5],
  [40, 4, 0],
];
const FLAT: Wave[] = [
  [2, 4, 0],
  [32, 2, 0],
];

export const THEMES: Record<ThemeName, Theme> = {
  meadow: {
    sky: ['#283878', '#4858a0', '#8878b0', '#e0a0a0', '#f8d0a0'],
    orb: ['#fff4c0', 206, 24, 9],
    far: ['#6068a0', '#8088b8', HILLS],
    near: ['#387060', '#58a070', LOW],
    prop: ['pine', 22, '#285048', '#407860', '#90d860'],
    ledge: ['#48a048', '#90d860', '#986040', '#644030'],
    floor: ['#388040', '#2c6838', '#90d860'],
    specks: ['#f8f088', 0.1, -0.06, 16, 1],
  },
  beach: {
    sky: ['#3088d0', '#50a8e0', '#80c8e8', '#b8e8f0', '#f0f4d8'],
    orb: ['#fff8d0', 40, 20, 11],
    far: ['#4890c0', '#a0e0e8', FLAT],
    near: ['#3070a8', '#80d0e0', FLAT],
    prop: ['palm', 11, '#885830', '#308848', '#60c058'],
    ledge: ['#f0d890', '#fff4c0', '#c89858', '#886038'],
    floor: ['#e8c880', '#d8b068', '#fff0b8'],
    specks: ['#ffffff', -0.3, 0.02, 8, 1],
  },
  cave: {
    sky: ['#180c28', '#241438', '#341c48', '#442858', '#543468'],
    orb: null,
    far: ['#40285c', '#604078', SHARP],
    near: ['#301c48', '#503068', LOW],
    prop: ['mushroom', 15, '#d8c8b0', '#d04868', '#f8d8a0'],
    ledge: ['#58a890', '#98f0c8', '#584068', '#382848'],
    floor: ['#382848', '#2c1c3c', '#58a890'],
    specks: ['#98f0c8', 0.05, -0.12, 18, 1],
  },
  festival: {
    sky: ['#201848', '#382868', '#684088', '#b85890', '#f09078'],
    orb: ['#f8f0c0', 216, 22, 8],
    far: ['#483070', '#704890', HILLS],
    near: ['#58386c', '#785084', LOW],
    prop: ['stall', 12, '#a06038', '#d84848', '#f8f0d8'],
    ledge: ['#e8a040', '#f8e070', '#a04838', '#682c30'],
    floor: ['#886068', '#785460', '#c09890'],
    specks: ['#f8d848', 0.12, 0.25, 22, 2],
  },
  wood: {
    sky: ['#101820', '#182830', '#284048', '#40605c', '#688878'],
    orb: ['#d8e8c8', 60, 26, 10],
    far: ['#284448', '#3c5c5c', HILLS],
    near: ['#1c3038', '#2c484c', LOW],
    prop: ['dead', 17, '#101c24', '#182c34', '#f8d848'],
    ledge: ['#607848', '#90a860', '#4c3c38', '#302428'],
    floor: ['#2c3830', '#243028', '#506848'],
    specks: ['#b8d0c0', 0.25, 0, 14, 2],
  },
  mine: {
    sky: ['#101028', '#181838', '#202450', '#2c3468', '#384880'],
    orb: null,
    far: ['#283060', '#404c88', SHARP],
    near: ['#1c2048', '#303868', LOW],
    prop: ['crystal', 20, '#3890d0', '#70d0f0', '#e0fcff'],
    ledge: ['#8890a8', '#c0c8d8', '#585c78', '#343850'],
    floor: ['#404460', '#343850', '#70d0f0'],
    specks: ['#c0f4ff', 0, -0.04, 18, 1],
  },
  deep: {
    sky: ['#085078', '#086088', '#0c5078', '#0c4068', '#102c50'],
    orb: null,
    far: ['#0c4468', '#186488', HILLS],
    near: ['#0c3454', '#185070', LOW],
    prop: ['column', 13, '#80a8a0', '#b0d0c0', '#f07888'],
    ledge: ['#f07888', '#f8b0a8', '#588088', '#305060'],
    floor: ['#a89870', '#90805c', '#d8c898'],
    specks: ['#b0f0f8', 0.04, -0.35, 18, 2],
  },
  castle: {
    sky: ['#381828', '#582038', '#803048', '#b05058', '#e08868'],
    orb: ['#f8e0a0', 200, 24, 10],
    far: ['#602840', '#884058', HILLS],
    near: ['#482038', '#683050', FLAT],
    prop: ['tower', 9, '#684858', '#886878', '#f8d070'],
    ledge: ['#c03848', '#f07068', '#a898a0', '#685c70'],
    floor: ['#887078', '#685460', '#f8d070'],
    specks: ['#f8c868', 0, -0.1, 14, 1],
  },
  goblin: {
    sky: ['#280c18', '#501418', '#882418', '#c84818', '#f08828'],
    orb: null,
    far: ['#481820', '#702828', SHARP],
    near: ['#301018', '#501c20', SHARP],
    prop: ['spike', 18, '#200c14', '#381820', '#f8a030'],
    ledge: ['#786058', '#a88878', '#483838', '#2c2024'],
    floor: ['#f06820', '#d84818', '#f8d848'],
    specks: ['#f8a030', 0.15, -0.3, 24, 1],
  },
  frost: {
    sky: ['#182850', '#284878', '#5080a8', '#90b8d0', '#d8e8f0'],
    orb: ['#ffffff', 56, 22, 9],
    far: ['#7898c0', '#f0f8ff', SHARP],
    near: ['#5878a0', '#d8ecf8', LOW],
    prop: ['snowpine', 20, '#284860', '#386878', '#f0f8ff'],
    ledge: ['#e8f4ff', '#ffffff', '#7090b0', '#486080'],
    floor: ['#d0e4f4', '#b8d0e8', '#ffffff'],
    specks: ['#ffffff', 0.12, 0.3, 34, 1],
  },
  neon: {
    sky: ['#0c0820', '#180c38', '#301058', '#601870', '#a82880'],
    orb: ['#f858a0', 196, 34, 14],
    far: ['#241048', '#401c70', FLAT],
    near: ['#180c30', '#301450', FLAT],
    prop: ['building', 17, '#100820', '#201040', '#40f0e8'],
    ledge: ['#40f0e8', '#c0fffa', '#382060', '#1c1038'],
    floor: ['#201038', '#180c2c', '#f858a0'],
    specks: ['#6888d8', -0.1, 1.4, 26, 1],
  },
  star: {
    sky: ['#04040c', '#080818', '#0c0c28', '#141440', '#201c58'],
    orb: ['#e8a860', 54, 30, 17],
    far: ['#282858', '#505090', SHARP],
    near: ['#181840', '#303068', FLAT],
    prop: ['pylon', 12, '#383c68', '#7078a8', '#f04858'],
    ledge: ['#a0a8d0', '#e0e8ff', '#505480', '#2c3054'],
    floor: ['#404470', '#303458', '#f04858'],
    specks: ['#ffffff', -0.5, 0, 30, 1],
  },
};

function seeded(seed: number) {
  return () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
}
const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!] as const;
};
const ridge = (x: number, base: number, waves: readonly Wave[]) =>
  Math.round(
    waves.reduce((y, [n, size, phase]) => {
      const t = ((((x / LOOP) * n + phase) % 1) + 1) % 1;
      return y - size * (1 - Math.abs(t * 2 - 1));
    }, base),
  );

function paintProps(g: CanvasRenderingContext2D, [kind, count, a, b, c]: Theme['prop']): void {
  const rand = seeded(11);
  const F = FLOOR + 1;
  for (let i = 0; i < count; i++) {
    const x0 = Math.floor((i * LOOP) / count + rand() * 10);
    const r = rand();
    const px = (dx: number, y: number, w: number, h: number, color: string) => {
      g.fillStyle = color;
      const x = (((x0 + dx) % LOOP) + LOOP) % LOOP;
      g.fillRect(x, y, w, h);
      if (x + w > LOOP) g.fillRect(x - LOOP, y, w, h);
    };
    if (kind === 'pine' || kind === 'snowpine') {
      const tall = 22 + Math.floor(r * 24);
      for (let y = 0; y < tall; y++) {
        const half = Math.floor(((y % 8) + 2 + y / 5) / 1.8);
        px(-half, F - tall + y, half * 2 + 1, 1, a);
        px(-half, F - tall + y, half, 1, b);
        if (kind === 'snowpine' && y % 8 < 3) px(-half, F - tall + y, half * 2 + 1, 1, c);
      }
    } else if (kind === 'palm') {
      const tall = 30 + Math.floor(r * 16);
      for (let y = 0; y < tall; y++)
        px(Math.round((y / tall) ** 2 * 7), F - y, 3, 1, y % 4 ? a : '#684020');
      for (const [dir, drop] of [
        [-1, 1],
        [1, 1],
        [-1, 0.3],
        [1, 0.3],
        [-1, 2],
        [1, 2],
      ] as const)
        for (let k = 0; k < 14; k++)
          px(8 + dir * k, F - tall - 3 + Math.round((k * k * drop) / 16), 2, 3, k % 3 ? b : c);
    } else if (kind === 'mushroom') {
      const tall = 14 + Math.floor(r * 26);
      const wide = 8 + Math.floor(r * 9);
      px(-2, F - tall, 5, tall, a);
      for (let y = 0; y < wide * 0.7; y++) {
        const half = Math.round(wide * Math.sqrt(1 - (1 - y / (wide * 0.7)) ** 2));
        px(-half, F - tall - Math.floor(wide * 0.7) + y + 2, half * 2 + 1, 1, b);
      }
      for (let k = -1; k <= 1; k++) px(k * (wide >> 1), F - tall - 2 - (k ? 0 : 3), 3, 2, c);
    } else if (kind === 'stall') {
      px(-14, F - 24, 2, 24, a);
      px(13, F - 24, 2, 24, a);
      px(-14, F - 9, 29, 9, a);
      for (let k = 0; k < 8; k++) px(-17 + k * 4, F - 32 + (k % 2), 4, 9, k % 2 ? b : c);
      // Bunting to the next stall.
      for (let k = 0; k < 40; k += 5) {
        const y = F - 48 + Math.round(((k - 20) ** 2 / 400) * -8 + 8);
        px(k, y, 5, 1, a);
        px(k + 1, y + 1, 3, 3, [b, c, '#48a0d0', '#f8d848'][(k / 5) % 4]!);
      }
    } else if (kind === 'dead') {
      const tall = 36 + Math.floor(r * 26);
      for (let y = 0; y < tall; y++)
        px(Math.round(Math.sin(y / 7 + i) * 2), F - y, y < 8 ? 7 : y < 24 ? 5 : 3, 1, a);
      for (let k = 0; k < 4; k++)
        for (let j = 0; j < 12; j++)
          px((k % 2 ? 1 : -1) * j + 2, F - tall + 6 + k * 7 - (j >> 1), 2, 1, a);
      if (i % 3 === 0) {
        px(-9, F - 30, 2, 2, c);
        px(-5, F - 30, 2, 2, c);
      }
    } else if (kind === 'crystal') {
      for (let k = -1; k <= 1; k++) {
        const tall = (k ? 12 : 22) + Math.floor(r * 18);
        for (let y = 0; y < tall; y++) {
          const half = Math.min(4, y >> 1);
          px(k * 7 - half, F - tall + y, half * 2 + 1, 1, a);
          px(k * 7 - half, F - tall + y, half, 1, b);
          if (y > 5 && y < 10) px(k * 7 - half + 1, F - tall + y, 1, 1, c);
        }
      }
    } else if (kind === 'column') {
      const tall = i % 3 ? 48 : 20 + Math.floor(r * 14);
      px(-5, F - tall, 11, tall, a);
      for (let k = -4; k < 6; k += 3) px(k, F - tall, 1, tall, b);
      if (i % 3) px(-8, F - tall - 4, 17, 4, b);
      px(-8, F - 3, 17, 3, b);
      for (let k = 0; k < 14; k++) px(14 + Math.round(Math.sin(k / 2 + i) * 2), F - k, 2, 1, c);
    } else if (kind === 'tower') {
      const tall = 40 + Math.floor(r * 20);
      px(-11, F - tall, 23, tall, a);
      px(-11, F - tall, 3, tall, b);
      for (let k = 0; k < 4; k++) px(-13 + k * 7, F - tall - 5, 5, 6, a);
      px(-2, F - tall + 10, 5, 9, c);
      px(-2, F - tall + 28, 5, 9, c);
      px(12, F - 22, 34, 22, a);
      for (let k = 0; k < 5; k++) px(13 + k * 7, F - 26, 4, 4, a);
    } else if (kind === 'spike') {
      const tall = 20 + Math.floor(r * 34);
      for (let y = 0; y < tall; y++) {
        const half = Math.floor(y / 4);
        px(-half, F - tall + y, half * 2 + 1, 1, a);
        px(-half, F - tall + y, half >> 1, 1, b);
      }
      if (i % 2) {
        px(-3, F - 9, 2, 2, c);
        px(2, F - 9, 2, 2, c);
      }
    } else if (kind === 'building') {
      const tall = 26 + Math.floor(r * 40);
      const wide = 18 + Math.floor(rand() * 12);
      px(0, F - tall, wide, tall, i % 2 ? a : b);
      for (let y = 4; y < tall - 4; y += 5)
        for (let k = 3; k < wide - 3; k += 4)
          if (rand() < 0.5) px(k, F - tall + y, 2, 2, rand() < 0.3 ? '#f8d848' : c);
      if (i % 4 === 0) px(wide >> 1, F - tall - 10, 1, 10, '#f858a0');
    } else {
      const tall = 34 + Math.floor(r * 26);
      px(-1, F - tall, 3, tall, b);
      px(-5, F - (tall >> 1), 11, tall >> 1, a);
      px(-5, F - (tall >> 1), 2, tall >> 1, b);
      px(-3, F - tall + 6, 7, 2, a);
      px(-1, F - tall - 2, 3, 2, c);
      px(-2, F - 14, 5, 3, c);
    }
  }
}

function inked(source: HTMLCanvasElement): HTMLCanvasElement {
  const [c, g] = canvas(source.width, source.height);
  g.drawImage(source, 0, 0);
  const image = g.getImageData(0, 0, c.width, c.height);
  const d = image.data;
  for (let i = 0; i < d.length; i += 4) {
    const l = (d[i]! * 0.3 + d[i + 1]! * 0.59 + d[i + 2]! * 0.11) / 255;
    d[i] = 26 + l * 130;
    d[i + 1] = 22 + l * 126;
    d[i + 2] = 40 + l * 130;
  }
  g.putImageData(image, 0, 0);
  return c;
}

type Layers = readonly (readonly [HTMLCanvasElement, number])[];
function paint(t: Theme): { color: Layers; ink: Layers } {
  const [sky, s] = canvas(LOOP, WORLD_H);
  for (let y = 0; y < WORLD_H; y++)
    for (let x = 0; x < W; x++) {
      const p = y / 18;
      // A checkered edge between bands, as when colours were scarce.
      const mix = p % 1 > 0.7 && (x + y) % 2 === 0;
      s.fillStyle = t.sky[Math.min(4, Math.floor(p) + (mix ? 1 : 0))]!;
      s.fillRect(x, y, 1, 1);
    }
  if (t.orb) {
    const [color, ox, oy, r] = t.orb;
    s.fillStyle = color;
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++) if (x * x + y * y < r * r) s.fillRect(ox + x, oy + y, 1, 1);
  }
  const hill = ([color, light, waves]: Theme['far'], base: number, thick: number) => {
    const [c, g] = canvas(LOOP, WORLD_H);
    for (let x = 0; x < LOOP; x++) {
      const top = ridge(x, base, waves);
      g.fillStyle = color;
      g.fillRect(x, top, 1, WORLD_H - top);
      g.fillStyle = light;
      g.fillRect(x, top, 1, thick + ((x * 7) % 3));
    }
    return c;
  };
  const [props, p] = canvas(LOOP, WORLD_H);
  paintProps(p, t.prop);
  const [floor, f] = canvas(LOOP, WORLD_H);
  for (let x = 0; x < LOOP; x++) {
    f.fillStyle = x % 16 < 8 ? t.floor[0] : t.floor[1];
    f.fillRect(x, FLOOR, 1, WORLD_H - FLOOR);
    f.fillStyle = t.floor[2];
    f.fillRect(x, FLOOR, 1, 1);
    if ((x * 7) % 23 < 4) f.fillRect(x, FLOOR + 4 + (x % 3) * 2, 1, 1);
  }
  const color: Layers = [
    [sky, 0],
    [hill(t.far, 74, 4), 0.1],
    [hill(t.near, 88, 2), 0.25],
    [props, 0.5],
    [floor, 1],
  ];
  return { color, ink: color.map(([c, speed]) => [inked(c), speed] as const) };
}

const painted = new Map<ThemeName, ReturnType<typeof paint>>();
/** Paints a place over the 256 by 100 area at y. `color` runs from 0 (ink) to 1. */
export function drawWorld(
  g: CanvasRenderingContext2D,
  name: ThemeName,
  y: number,
  camera: number,
  color: number,
  frame: number,
): void {
  if (!painted.has(name)) painted.set(name, paint(THEMES[name]));
  const { color: bright, ink } = painted.get(name)!;
  const pass = (layers: Layers) => {
    for (const [layer, speed] of layers) {
      const x = -(((Math.floor(camera * speed) % LOOP) + LOOP) % LOOP);
      g.drawImage(layer, x, y);
      if (x + LOOP < W) g.drawImage(layer, x + LOOP, y);
    }
  };
  pass(ink);
  const c = Math.max(0, Math.min(1, color));
  if (c > 0) {
    g.globalAlpha = c;
    pass(bright);
    g.globalAlpha = 1;
  }
  const [speck, vx, vy, count, size] = THEMES[name].specks;
  g.fillStyle = c > 0.15 ? speck : '#8c849c';
  for (let i = 0; i < count; i++) {
    const wrap = (v: number, n: number) => ((v % n) + n) % n;
    const sx = wrap(
      i * 83 + frame * vx * (1 + (i % 3) / 2) - camera * 0.6 + Math.sin(frame / 40 + i) * 5,
      W,
    );
    const sy = wrap(i * 37 + frame * vy * (1 + (i % 4) / 3), FLOOR);
    if ((i + (frame >> 4)) % 7) g.fillRect(Math.floor(sx), Math.floor(y + sy), size, size);
  }
}

const [thumb, thumbG] = canvas(W, WORLD_H);
/** A small picture of a place, for the map. */
export function drawPostcard(
  g: CanvasRenderingContext2D,
  name: ThemeName,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
): void {
  drawWorld(thumbG, name, 0, 40, color, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(thumb, 30, 0, w * 2.6, WORLD_H, x, y, w, h);
}
