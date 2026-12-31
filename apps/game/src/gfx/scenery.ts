/** The ii–V–I Mountains: a sky and three scrolling layers, painted once per time of day. */
export const W = 256;
export const H = 224;
const LOOP = 512;

interface Mood {
  readonly sky: readonly string[];
  readonly orb: string;
  readonly far: readonly [string, string];
  readonly near: readonly [string, string];
  readonly pine: readonly [string, string];
  readonly stars: boolean;
}
const MOODS: readonly Mood[] = [
  {
    sky: ['#4878c8', '#68a0d8', '#98c8e0', '#d0e4d8', '#f8e8c0'],
    orb: '#fff4c0',
    far: ['#8098c8', '#d8e8f0'],
    near: ['#5880a8', '#6c98b8'],
    pine: ['#2c6058', '#3c7c68'],
    stars: false,
  },
  {
    sky: ['#483878', '#884880', '#c85c70', '#f08858', '#f8c070'],
    orb: '#ffe890',
    far: ['#785088', '#f0a890'],
    near: ['#583c70', '#6c4880'],
    pine: ['#382850', '#4c3460'],
    stars: false,
  },
  {
    sky: ['#101030', '#181c48', '#242c60', '#344078', '#485890'],
    orb: '#f0f0d8',
    far: ['#2c3868', '#90a0c8'],
    near: ['#202850', '#2c3860'],
    pine: ['#141c38', '#1c2848'],
    stars: true,
  },
];

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
};

/** A ridge that repeats every LOOP pixels: sums of whole waves. */
const ridge = (x: number, base: number, waves: readonly (readonly [number, number, number])[]) =>
  Math.round(
    waves.reduce((y, [n, size, phase]) => {
      const t = ((((x / LOOP) * n + phase) % 1) + 1) % 1;
      return y - size * (1 - Math.abs(t * 2 - 1));
    }, base),
  );

function paint(m: Mood) {
  const rand = seeded(7);
  const [sky, s] = canvas(W, H);
  const band = 34;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const p = y / band;
      const i = Math.min(m.sky.length - 1, Math.floor(p));
      // A checkered edge between bands, as when colours were scarce.
      const mix = p - Math.floor(p) > 0.72 && (x + y) % 2 === 0;
      s.fillStyle = m.sky[Math.min(m.sky.length - 1, i + (mix ? 1 : 0))]!;
      s.fillRect(x, y, 1, 1);
    }
  if (m.stars)
    for (let i = 0; i < 70; i++) {
      s.fillStyle = i % 4 ? '#8090c0' : '#f8f8e8';
      s.fillRect(Math.floor(rand() * W), 34 + Math.floor(rand() * 90), 1, 1);
    }
  s.fillStyle = m.orb;
  for (let y = -13; y <= 13; y++)
    for (let x = -13; x <= 13; x++) if (x * x + y * y < 170) s.fillRect(206 + x, 62 + y, 1, 1);

  const [far, f] = canvas(LOOP, H);
  for (let x = 0; x < LOOP; x++) {
    const top = ridge(x, 158, [
      [3, 62, 0.1],
      [7, 20, 0.4],
      [32, 5, 0],
    ]);
    f.fillStyle = m.far[0];
    f.fillRect(x, top, 1, H - top);
    // Snow, with a ragged lower edge.
    const snow = Math.max(0, 118 - top - ((x * 7) % 5));
    f.fillStyle = m.far[1];
    if (snow > 0) f.fillRect(x, top, 1, Math.min(snow, 16));
  }
  const [near, n] = canvas(LOOP, H);
  for (let x = 0; x < LOOP; x++) {
    const top = ridge(x, 178, [
      [4, 34, 0.3],
      [9, 12, 0.7],
      [64, 2, 0],
    ]);
    n.fillStyle = m.near[0];
    n.fillRect(x, top, 1, H - top);
    n.fillStyle = m.near[1];
    n.fillRect(x, top, 1, 3 + (x % 3));
  }
  const [pines, t] = canvas(LOOP, H);
  for (let i = 0; i < 26; i++) {
    const x = Math.floor((i * LOOP) / 26 + rand() * 8);
    const tall = 26 + Math.floor(rand() * 22);
    const foot = 192;
    for (let y = 0; y < tall; y++) {
      const half = Math.floor(((y % 9) + 2 + y / 5) / 1.7);
      for (let dx = -half; dx <= half; dx++) {
        t.fillStyle = dx < 0 && (dx + y) % 3 ? m.pine[1] : m.pine[0];
        t.fillRect((x + dx + LOOP) % LOOP, foot - tall + y, 1, 1);
      }
    }
  }
  return {
    sky,
    layers: [
      [far, 0.08],
      [near, 0.2],
      [pines, 0.42],
    ] as const,
  };
}

let moods: ReturnType<typeof paint>[] | null = null;

/** `mood` runs from 0 (morning) to 2 (night); in-between values blend. */
export function drawScenery(g: CanvasRenderingContext2D, camera: number, mood: number): void {
  moods ??= MOODS.map(paint);
  const from = Math.max(0, Math.min(2, Math.floor(mood)));
  const draw = (i: number) => {
    const m = moods![i]!;
    g.drawImage(m.sky, 0, 0);
    for (const [layer, speed] of m.layers) {
      const x = -Math.floor((((camera * speed) % LOOP) + LOOP) % LOOP);
      g.drawImage(layer, x, 0);
      if (x + LOOP < W) g.drawImage(layer, x + LOOP, 0);
    }
  };
  draw(from);
  const blend = Math.min(1, mood - from);
  if (blend > 0 && from < 2) {
    g.globalAlpha = Math.round(blend * 8) / 8;
    draw(from + 1);
    g.globalAlpha = 1;
  }
}

/** A floating island from x0 to x1, with its grass at y. */
export function drawIsland(
  g: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  y: number,
  gold: boolean,
): void {
  const [grass, light, dirt, dark] = gold
    ? ['#e8b030', '#f8e878', '#a86838', '#704028']
    : ['#48a048', '#90d860', '#986040', '#644030'];
  const a = Math.round(x0);
  const b = Math.round(x1);
  for (let x = Math.max(a, 0); x < Math.min(b, W); x++) {
    const i = x - a;
    const edge = Math.min(i, b - 1 - x);
    const depth = Math.min(12, 3 + Math.floor(edge / 2)) + ((i * 5) % 7 < 2 ? 1 : 0);
    g.fillStyle = '#20142c';
    g.fillRect(x, y - 1, 1, depth + 3);
    if (edge === 0) continue;
    g.fillStyle = dirt!;
    g.fillRect(x, y, 1, depth + 1);
    g.fillStyle = dark!;
    if ((i * 3) % 11 < 3) g.fillRect(x, y + 6 + (i % 3), 1, Math.max(0, depth - 7));
    g.fillStyle = grass!;
    g.fillRect(x, y, 1, 3 + (i % 4 === 1 ? 2 : i % 4 === 2 ? 1 : 0));
    g.fillStyle = light!;
    g.fillRect(x, y, 1, 1);
    if (i % 9 === 4) g.fillRect(x, y - 2, 1, 2);
  }
}

/** The low road: a dark, wet valley floor. */
export function drawValley(
  g: CanvasRenderingContext2D,
  camera: number,
  y: number,
  frame: number,
): void {
  g.fillStyle = '#20142c';
  g.fillRect(0, y - 1, W, H - y + 1);
  for (let x = 0; x < W; x++) {
    const wx = Math.floor(camera) + x;
    const k = ((wx % 16) + 16) % 16;
    g.fillStyle = k < 8 ? '#385878' : '#30506c';
    g.fillRect(x, y, 1, H - y);
    g.fillStyle = '#70a8b8';
    if ((k + (frame >> 4)) % 16 < 6) g.fillRect(x, y, 1, 1);
    g.fillStyle = '#284460';
    if ((((wx * 3 + 5) % 23) + 23) % 23 < 4) g.fillRect(x, y + 6 + (k % 5) * 3, 1, 1);
  }
}
