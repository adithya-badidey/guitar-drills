/**
 * What happens while you read. The page says when; this decides what, afresh every time:
 * a scene for each row of music, and a move for each note.
 */
import type { Score } from './notation';

export type Scene = 'foot' | 'cart' | 'chase' | 'boss';
export type Stunt = 'flip' | 'slide' | 'swing' | 'roll' | 'dash' | 'spin' | 'stomp' | 'barrage';

export interface Story {
  readonly scenes: readonly Scene[];
  /** one for each note */
  readonly stunts: readonly Stunt[];
}

const QUICK: readonly Stunt[] = ['roll', 'dash', 'swing'];
const USUAL: readonly Stunt[] = [...QUICK, 'flip', 'slide', 'spin'];
/** Long notes need something that lasts. */
const LONG: readonly Stunt[] = ['stomp', 'barrage'];

/** A boss stays for the whole song; practice moves from scene to scene. */
export function tellStory(
  page: Score,
  rows: number,
  boss: boolean,
  rng: () => number = Math.random,
): Story {
  const pick = <T>(list: readonly T[], not?: T): T => {
    const rest = list.filter((x) => x !== not);
    return rest[Math.floor(rng() * rest.length)]!;
  };
  const scenes: Scene[] = [];
  for (let r = 0; r < rows; r++)
    scenes.push(
      boss ? 'boss' : r === 0 ? 'foot' : pick<Scene>(['foot', 'cart', 'chase'], scenes[r - 1]),
    );
  let last: Stunt | undefined;
  const stunts = page.notes.map(({ beats }) => {
    const moves =
      beats >= 3 ? LONG : beats >= 2 ? [...USUAL, 'barrage' as const] : beats < 1 ? QUICK : USUAL;
    return (last = pick(moves, last));
  });
  return { scenes, stunts };
}
