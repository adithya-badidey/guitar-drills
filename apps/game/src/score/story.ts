/**
 * What happens while you read. The page says when; this decides what, afresh every time:
 * a scene for each row of music, and for each note an attack and a way out of it.
 */
import type { Score } from './notation';

export type Scene = 'foot' | 'cart' | 'chase' | 'boss';
export type Attack = 'shell' | 'missile' | 'grenade' | 'boulder';
export type Stunt =
  'flip' | 'slide' | 'lean' | 'swing' | 'roll' | 'dash' | 'spin' | 'stomp' | 'barrage';

export interface Act {
  readonly attack: Attack;
  readonly stunt: Stunt;
}
export interface Story {
  readonly scenes: readonly Scene[];
  readonly acts: readonly Act[];
}
/** Ways out that make sense: over a boulder, under a missile. */
export const ESCAPES: Record<Attack, readonly Stunt[]> = {
  boulder: ['flip', 'spin', 'swing'],
  missile: ['slide', 'lean', 'roll'],
  shell: ['lean', 'swing', 'flip', 'spin', 'slide'],
  grenade: ['swing', 'dash', 'roll'],
};
const QUICK: readonly Stunt[] = ['roll', 'dash', 'swing'];
const ATTACKS = Object.keys(ESCAPES) as Attack[];

export function tellStory(page: Score, rows: number, rng: () => number = Math.random): Story {
  const pick = <T>(list: readonly T[], not?: T): T => {
    const rest = list.filter((x) => x !== not);
    return rest[Math.floor(rng() * rest.length)] ?? list[0]!;
  };
  const scenes: Scene[] = [];
  for (let r = 0; r < rows; r++)
    scenes.push(
      r === rows - 1
        ? 'boss'
        : r === 0
          ? 'foot'
          : pick<Scene>(['foot', 'cart', 'chase'], scenes[r - 1]),
    );
  let last: Stunt | undefined;
  let before: Attack | undefined;
  const acts = page.notes.map((n): Act => {
    const attack = pick(ATTACKS, before);
    before = attack;
    // Long notes need something that lasts; quick ones something short.
    const ways =
      n.beats >= 3
        ? (['stomp', 'barrage'] as const)
        : n.beats < 1
          ? ESCAPES[attack].filter((s) => QUICK.includes(s))
          : n.beats >= 2
            ? [...ESCAPES[attack], 'barrage' as const]
            : ESCAPES[attack];
    last = pick<Stunt>(ways.length ? ways : QUICK, last);
    return { attack, stunt: last };
  });
  return { scenes, acts };
}
