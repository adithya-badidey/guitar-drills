/**
 * What happens while you read. The page says when; this decides what, afresh every time:
 * a scene for each row of music, and a dance move for each note.
 */
import type { Score } from './notation';

export type Scene = 'street' | 'float' | 'hush' | 'boss';
export type Move = 'flip' | 'slide' | 'kick' | 'shimmy' | 'glide' | 'twirl' | 'windmill' | 'solo';

export interface Story {
  readonly scenes: readonly Scene[];
  /** one for each note */
  readonly moves: readonly Move[];
}

const QUICK: readonly Move[] = ['shimmy', 'glide', 'kick'];
const USUAL: readonly Move[] = [...QUICK, 'flip', 'slide', 'twirl'];
/** Long notes need something that lasts. */
const LONG: readonly Move[] = ['windmill', 'solo'];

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
      boss ? 'boss' : r === 0 ? 'street' : pick<Scene>(['street', 'float', 'hush'], scenes[r - 1]),
    );
  let last: Move | undefined;
  const moves = page.notes.map(({ beats }) => {
    const list =
      beats >= 3 ? LONG : beats >= 2 ? [...USUAL, 'solo' as const] : beats < 1 ? QUICK : USUAL;
    return (last = pick(list, last));
  });
  return { scenes, moves };
}
