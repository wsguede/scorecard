import { themeContrastIssues } from '../ui/contrast';
import { findGame, games } from './registry';
import { defineGame } from './types';
import type { GameEntry } from './types';

/** Contrast problems of every themed game in `list`, as "<id>: <issue>". */
const themeIssues = (list: readonly GameEntry[]) =>
  list.flatMap((game) =>
    game.theme ? themeContrastIssues(game.theme).map((issue) => `${game.id}: ${issue}`) : [],
  );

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

  it('has readable colors in every theme (Registered themes are readable)', () => {
    expect(themeIssues(games)).toEqual([]);
  });

  it('catches a low-contrast theme in a registry (Low contrast is caught)', () => {
    const grayOnWhite = defineGame({
      ...dummy,
      id: 'gray',
      theme: { surface: '#ffffff', onSurface: '#cccccc', accent: '#000000', onAccent: '#ffffff' },
    });
    expect(themeIssues([dummy])).toEqual([]);
    expect(themeIssues([dummy, grayOnWhite])).toEqual([
      expect.stringMatching(/^gray: onSurface on surface/),
    ]);
  });
});
