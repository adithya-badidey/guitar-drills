/** What happens while you read, afresh every time: a routine for each row, a move for each note. */
import type { Score } from './notation';

/** What you do on a note, guitar in hand. */
export type Move = 'flip' | 'slide' | 'kick' | 'shimmy' | 'glide' | 'twirl' | 'windmill' | 'solo';
export type Pose = 'stand' | 'up' | 'kick' | 'point' | 'squat';
/** One step of a routine, half a beat long. */
export interface Step {
  readonly pose: Pose;
  readonly flip: boolean;
  /** pixels to the side, and off the ground */
  readonly dx: number;
  readonly hop: number;
  /** how wide they look: less when turning */
  readonly wide: number;
}
const step = (pose: Pose, flip = false, dx = 0, hop = 0, wide = 1): Step => ({
  pose,
  flip,
  dx,
  hop,
  wide,
});
/** Four beats each. Everyone on the floor does the same step at the same time. */
export const ROUTINES: readonly (readonly Step[])[] = [
  // Side to side, then reach.
  [
    step('kick', false, -4),
    step('stand'),
    step('kick', true, 4),
    step('stand'),
    step('up', false, 0, 5),
    step('squat'),
    step('up', false, 0, 5),
    step('squat'),
  ],
  // Point it out, left and right.
  [
    step('point', false, 2),
    step('squat', false, 2),
    step('point', true, -2),
    step('squat', true, -2),
    step('point', false, 0, 2),
    step('point', true, 0, 2),
    step('point', false, 0, 2),
    step('up', false, 0, 6),
  ],
  // Travel, clap, travel back.
  [
    step('kick', true, 3),
    step('stand', true, 5),
    step('kick', true, 8),
    step('up', false, 8, 4),
    step('kick', false, 5),
    step('stand', false, 3),
    step('kick', false, 0),
    step('up', false, 0, 4),
  ],
  // A turn, and a bow into it.
  [
    step('up', false, 0, 3),
    step('up', false, 0, 3, 0.35),
    step('up', true, 0, 3),
    step('up', true, 0, 3, 0.35),
    step('squat'),
    step('kick', false, -3),
    step('squat'),
    step('kick', true, 3),
  ],
  // Low, low, high.
  [
    step('squat', false, -3),
    step('stand'),
    step('squat', false, 3),
    step('stand'),
    step('squat'),
    step('squat', false, 0, 1),
    step('up', false, 0, 8),
    step('point', false, 0, 2),
  ],
];

export interface Story {
  /** one for each row, by number */
  readonly routines: readonly number[];
  /** one for each note */
  readonly moves: readonly Move[];
}

const QUICK: readonly Move[] = ['shimmy', 'glide', 'kick'];
const USUAL: readonly Move[] = [...QUICK, 'flip', 'slide', 'twirl'];
/** Long notes need something that lasts. */
const LONG: readonly Move[] = ['windmill', 'solo'];

export function tellStory(page: Score, rows: number, rng: () => number = Math.random): Story {
  const pick = <T>(list: readonly T[], not?: T): T => {
    const rest = list.filter((x) => x !== not);
    return rest[Math.floor(rng() * rest.length)]!;
  };
  const routines: number[] = [];
  const all = ROUTINES.map((_, i) => i);
  for (let r = 0; r < rows; r++) routines.push(pick(all, routines[r - 1]));
  let last: Move | undefined;
  const moves = page.notes.map(({ beats }) => {
    const list =
      beats >= 3 ? LONG : beats >= 2 ? [...USUAL, 'solo' as const] : beats < 1 ? QUICK : USUAL;
    return (last = pick(list, last));
  });
  return { routines, moves };
}
