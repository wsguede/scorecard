import type { GameModule } from './types';

/** Every game the app offers. Add a game by adding its module here. */
export const games: readonly GameModule[] = [];

export function findGame(id: string): GameModule | undefined {
  return games.find((game) => game.id === id);
}
