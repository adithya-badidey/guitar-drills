/** Grooves for each genre the drums know, as step patterns (X loud, x medium, o soft). */
export type Voice = 'kick' | 'snare' | 'hat' | 'ride' | 'rim' | 'foot';
export interface Pattern {
  /** steps per beat */
  readonly grid: number;
  readonly voices: Partial<Record<Voice, string>>;
}

const GROOVES: Record<string, Pattern> = {
  rock: {
    grid: 4,
    voices: { kick: 'X.......X.x.....', snare: '....X.......X...', hat: 'X.x.X.x.X.x.X.x.' },
  },
  'half-time': {
    grid: 4,
    voices: { kick: 'X.....x...x.....', snare: '........X.......', hat: 'x.x.x.x.x.x.x.x.' },
  },
  funk: {
    grid: 4,
    voices: { kick: 'X..x..x...x..x..', snare: '....X..o.o..X..o', hat: 'xoxoxoxoxoxoxoxo' },
  },
  'bossa nova': {
    grid: 4,
    voices: { kick: 'X..xX..xX..xX..x', rim: 'x..x..x...x..x..', hat: 'oooooooooooooooo' },
  },
  swing: { grid: 3, voices: { kick: 'o..o..o..o..', ride: 'X..x.xX..x.x', foot: '...x.....x..' } },
  'neo-soul': {
    grid: 4,
    voices: { kick: 'X.....x...X..x..', snare: '....X.......X...', hat: 'x.x.x.x.x.x.x.x.' },
  },
  ballad: { grid: 3, voices: { kick: 'o.....o.....', ride: 'x..x..x..x..', foot: '...x.....x..' } },
};

/** 2-beat and 3-beat cells, so odd meters keep the genre's feel. */
const CELLS: Record<string, Record<2 | 3, Partial<Record<Voice, string>>>> = {
  rock: {
    2: { kick: 'X.......', snare: '....X...', hat: 'X.x.X.x.' },
    3: { kick: 'X.......x...', snare: '....X.......', hat: 'X.x.X.x.X.x.' },
  },
  'half-time': {
    2: { kick: 'X.....x.', snare: '........', hat: 'x.x.x.x.' },
    3: { kick: 'X.....x.....', snare: '........X...', hat: 'x.x.x.x.x.x.' },
  },
  funk: {
    2: { kick: 'X..x..x.', snare: '....X..o', hat: 'xoxoxoxo' },
    3: { kick: 'X..x..x...x.', snare: '....X..o.o..', hat: 'xoxoxoxoxoxo' },
  },
  'bossa nova': {
    2: { kick: 'X..xX..x', rim: 'x..x..x.', hat: 'oooooooo' },
    3: { kick: 'X..xX..xX..x', rim: 'x..x..x...x.', hat: 'oooooooooooo' },
  },
  swing: {
    2: { kick: 'o..o..', ride: 'X..x.x', foot: '...x..' },
    3: { kick: 'o..o..o..', ride: 'X..x.xX..', foot: '...x.....' },
  },
  'neo-soul': {
    2: { kick: 'X.....x.', snare: '....X...', hat: 'x.x.x.x.' },
    3: { kick: 'X.....x...x.', snare: '....X.......', hat: 'x.x.x.x.x.x.' },
  },
  ballad: {
    2: { kick: 'o.....', ride: 'x..x..', foot: '...x..' },
    3: { kick: 'o.....o..', ride: 'x..x..x..', foot: '...x.....' },
  },
};

export const KNOWN_GENRES = new Set([...Object.keys(GROOVES), 'none']);

const cache = new Map<string, Pattern>();

/** The bar's pattern for a genre and a meter's groups, or null for silence. */
export function barPattern(genre: string, groups: readonly number[]): Pattern | null {
  const base = GROOVES[genre];
  if (!base) return null;
  const key = `${genre}|${groups.join()}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let pattern = base;
  if (groups.join() !== '2,2') {
    const voices: Partial<Record<Voice, string>> = {};
    for (const voice of Object.keys(CELLS[genre]![2]) as Voice[]) {
      voices[voice] = groups
        .map((g, i) => {
          const cell = CELLS[genre]![g as 2 | 3][voice] ?? '';
          return i && voice === 'kick' ? cell.replace(/^X/, 'x') : cell;
        })
        .join('');
    }
    // Make sure a backbeat survives, e.g. half-time in 5.
    if (voices.snare !== undefined && !/[Xx]/.test(voices.snare)) {
      const at = groups.slice(0, -1).reduce((a, g) => a + g, 0) * base.grid;
      voices.snare = voices.snare.slice(0, at) + 'X' + voices.snare.slice(at + 1);
    }
    pattern = { grid: base.grid, voices };
  }
  cache.set(key, pattern);
  return pattern;
}

export const VELOCITY: Record<string, number> = { X: 1, x: 0.7, o: 0.3 };
