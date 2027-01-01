/** The guitar synth's settings: a wave, an octave and ten knobs from 0 to 10. */

export const WAVES = ['saw', 'square', 'pulse', 'triangle', 'sine', 'organ'] as const;
export type Wave = (typeof WAVES)[number];

export const KNOBS = [
  ['fat', 'Fat'],
  ['tone', 'Tone'],
  ['bite', 'Bite'],
  ['squelch', 'Squelch'],
  ['attack', 'Fade in'],
  ['ring', 'Ring'],
  ['wobble', 'Wobble'],
  ['grit', 'Grit'],
  ['echo', 'Echo'],
  ['volume', 'Volume'],
] as const;
export type Knob = (typeof KNOBS)[number][0];

export type Patch = { wave: Wave; octave: number } & Record<Knob, number>;

const patch = (wave: Wave, octave: number, ...k: number[]): Patch => ({
  wave,
  octave,
  ...(Object.fromEntries(KNOBS.map(([id], i) => [id, k[i]!])) as Record<Knob, number>),
});

//                                    fat tone bite squelch fade ring wobble grit echo volume
export const PRESETS: readonly (readonly [string, Patch])[] = [
  ['Hero lead', patch('saw', 0, 3, 6, 3, 1, 0, 7, 2, 0, 4, 6)],
  ['Chip pulse', patch('pulse', 0, 0, 9, 0, 0, 0, 6, 3, 0, 3, 5)],
  ['Crystal', patch('triangle', 1, 2, 8, 2, 0, 0, 8, 1, 0, 8, 6)],
  ['Funky squelch', patch('saw', 0, 1, 2, 9, 8, 0, 5, 0, 1, 2, 3)],
  ['Boss fuzz', patch('square', 0, 5, 6, 2, 1, 0, 8, 2, 8, 3, 5)],
  ['Cave organ', patch('organ', 0, 2, 7, 0, 0, 1, 9, 3, 0, 7, 6)],
  ['Dream pad', patch('saw', 0, 9, 4, 0, 0, 6, 10, 2, 0, 8, 5)],
  ['Deep bass', patch('triangle', -1, 1, 5, 4, 1, 0, 6, 0, 3, 0, 6)],
];

const same = (a: Patch, b: Patch) => JSON.stringify(ordered(a)) === JSON.stringify(ordered(b));
const ordered = (p: Patch) => [p.wave, p.octave, ...KNOBS.map(([id]) => p[id])];

/** The preset this is, or -1 once you've changed something. */
export const presetOf = (p: Patch): number => PRESETS.findIndex(([, q]) => same(p, q));

/** Reads a saved patch, replacing anything missing or out of range. */
export function readPatch(saved: unknown): Patch {
  const from = (saved ?? {}) as Partial<Record<string, unknown>>;
  const base = PRESETS[0]![1];
  const whole = (v: unknown, min: number, max: number, or: number) =>
    typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max ? v : or;
  return {
    wave: WAVES.includes(from.wave as Wave) ? (from.wave as Wave) : base.wave,
    octave: whole(from.octave, -2, 2, base.octave),
    ...(Object.fromEntries(KNOBS.map(([id]) => [id, whole(from[id], 0, 10, base[id])])) as Record<
      Knob,
      number
    >),
  };
}

/** Something new, kept playable: never too slow to speak, too dark or too loud. */
export function randomPatch(rng: () => number = Math.random): Patch {
  const between = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1));
  const p = {
    wave: WAVES[between(0, WAVES.length - 1)]!,
    octave: rng() < 0.7 ? 0 : between(-1, 1),
    ...(Object.fromEntries(KNOBS.map(([id]) => [id, between(0, 10)])) as Record<Knob, number>),
  };
  return {
    ...p,
    tone: between(3, 10),
    squelch: between(0, 8),
    attack: rng() < 0.7 ? 0 : between(1, 5),
    ring: between(3, 10),
    wobble: between(0, 5),
    grit: rng() < 0.5 ? 0 : between(1, 8),
    volume: 6,
  };
}

/** Evens out the waves, which differ a lot in loudness. */
const WAVE_LEVEL: Record<Wave, number> = {
  saw: 1.6,
  square: 1,
  pulse: 2.5,
  triangle: 1,
  sine: 1,
  organ: 1.6,
};

/** What the knobs mean to the sound engine. */
export const soundOf = (p: Patch) => ({
  level: WAVE_LEVEL[p.wave],
  detune: p.fat * 2.2,
  cutoff: 300 * 2 ** (p.tone / 2),
  sweep: 1 + p.bite * 0.7,
  q: 0.7 + p.squelch * 1.3,
  attack: 0.003 + (p.attack / 10) ** 2 * 0.6,
  /** how slowly a held note fades, and a released one, in seconds */
  fade: 0.2 + (p.ring / 10) ** 2 * 7,
  ringOut: 0.04 + (p.ring / 10) ** 2 * 1.4,
  vibrato: p.wobble * 6,
  drive: p.grit ? 1 + p.grit * 3 : 0,
  echo: p.echo * 0.08,
  volume: (p.volume / 6) ** 1.5,
});
