import { findGame, games } from './registry';
import { defineGame } from './types';

const dummy = defineGame<number, never>({
  id: 'dummy',
  name: 'Dummy',
  version: 1,
  players: { min: 1, max: 1 },
  initialState: () => 0,
  reduce: (state) => state,
  score: () => [0],
  Board: () => null,
});

describe('game registry', () => {
  it('finds a registered game by id', () => {
    expect(findGame('dummy', [dummy])).toBe(dummy);
  });

  it('finds Farkle (Lookup by id)', () => {
    expect(findGame('farkle')?.name).toBe('Farkle');
  });

  it('returns undefined for an unknown game id', () => {
    expect(findGame('qwixx')).toBeUndefined();
    expect(findGame('qwixx', [dummy])).toBeUndefined();
  });

  it('has unique, URL-safe ids', () => {
    const ids = games.map((game) => game.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });
});
