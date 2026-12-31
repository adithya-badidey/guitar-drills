/** A 5x7 pixel font, with one more row for tails. Each glyph is five columns, low bit on top. */
const G: Record<string, string> = {
  ' ': '0000000000',
  '!': '00005F0000',
  '%': '2313086462',
  '(': '001C224100',
  ')': '0041221C00',
  '+': '08083E0808',
  ',': '0050300000',
  '-': '0808080808',
  '.': '0060600000',
  '/': '2010080402',
  '0': '3E5149453E',
  '1': '00427F4000',
  '2': '4261514946',
  '3': '2141454B31',
  '4': '1814127F10',
  '5': '2745454539',
  '6': '3C4A494930',
  '7': '0171090503',
  '8': '3649494936',
  '9': '064949291E',
  ':': '0036360000',
  '<': '0814224100',
  '>': '0041221408',
  '=': '1414141414',
  '?': '0201510906',
  A: '7E1111117E',
  B: '7F49494936',
  C: '3E41414122',
  D: '7F4141221C',
  E: '7F49494941',
  F: '7F09090901',
  G: '3E4149497A',
  H: '7F0808087F',
  I: '00417F4100',
  J: '2040413F01',
  K: '7F08142241',
  L: '7F40404040',
  M: '7F020C027F',
  N: '7F0408107F',
  O: '3E4141413E',
  P: '7F09090906',
  Q: '3E4151215E',
  R: '7F09192946',
  S: '4649494931',
  T: '01017F0101',
  U: '3F4040403F',
  V: '1F2040201F',
  W: '3F4038403F',
  X: '6314081463',
  Y: '0708700807',
  Z: '6151494543',
  a: '2054545478',
  b: '7F48444438',
  c: '3844444420',
  d: '384444487F',
  e: '3854545418',
  f: '087E090102',
  g: '18A4A4A47C',
  h: '7F08040478',
  i: '00447D4000',
  j: '4080847D00',
  k: '7F10284400',
  l: '00417F4000',
  m: '7C04180478',
  n: '7C08040478',
  o: '3844444438',
  p: 'FC24242418',
  q: '18242418FC',
  r: '7C08040408',
  s: '4854545420',
  t: '043F444020',
  u: '3C4040207C',
  v: '1C2040201C',
  w: '3C4030403C',
  x: '4428102844',
  y: '1CA0A0A07C',
  z: '4464544C44',
  '♭': '007F484830',
  '♯': '147F147F14',
  '°': '0006090906',
  '▶': '7F3E1C0800',
  "'": '0000070000',
  '♪': '60703F020C',
  '★': '242C1F2C24',
  '·': '0000180000',
};
const cols = new Map(
  Object.entries(G).map(([c, hex]) => [
    c,
    [0, 1, 2, 3, 4].map((i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16)),
  ]),
);

export interface TextStyle {
  readonly color?: string;
  readonly scale?: number;
  readonly align?: 'left' | 'center' | 'right';
  /** shadow colour, or null for none */
  readonly shadow?: string | null;
  /** keep lower case, for descriptions and note names; the rest is in capitals */
  readonly lower?: boolean;
}

export const textWidth = (text: string, scale = 1): number => ([...text].length * 6 - 1) * scale;

export function drawText(
  g: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  style: TextStyle = {},
): void {
  const { color = '#f8f0d8', scale = 1, align = 'left', shadow = '#181028', lower = false } = style;
  const chars = [...(lower ? text : text.toUpperCase())];
  const w = textWidth(text, scale);
  const left = Math.round(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x);
  const pass = (dx: number, dy: number, fill: string) => {
    g.fillStyle = fill;
    chars.forEach((c, i) => {
      const glyph = cols.get(c) ?? cols.get(c.toUpperCase()) ?? cols.get('?')!;
      glyph.forEach((bits, cx) => {
        for (let cy = 0; cy < 8; cy++)
          if (bits & (1 << cy))
            g.fillRect(left + (i * 6 + cx) * scale + dx, y + cy * scale + dy, scale, scale);
      });
    });
  };
  if (shadow) pass(scale, scale, shadow);
  pass(0, 0, color);
}
