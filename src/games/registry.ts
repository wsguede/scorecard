import { farkle } from './farkle';
import type { GameEntry } from './types';

/** Every game the app offers. Add a game with `defineGame(module)` here. */
export const games: readonly GameEntry[] = [farkle];

/** The registered game with this id, or `undefined`. */
export function findGame(id: string, list: readonly GameEntry[] = games): GameEntry | undefined {
  return list.find((game) => game.id === id);
}
