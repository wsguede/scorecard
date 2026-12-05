import { findGame, games } from './registry';

describe('game registry', () => {
  it('has no games yet', () => {
    expect(games).toEqual([]);
  });

  it('returns undefined for an unknown game id', () => {
    expect(findGame('qwixx')).toBeUndefined();
  });
});
