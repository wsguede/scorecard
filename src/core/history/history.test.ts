import { defineGame } from '../../games/types';
import { counterGame, counterModule } from '../../test/counterGame';
import type { CounterAction, CounterState } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { createRecordStore } from '../records/store';
import { continueItem, historyItems } from './history';
import type { HistoryItem } from './history';

describe('historyItems', () => {
  it('does not write to storage, even for records that need a migration (Old record in the list)', () => {
    const storage = new MemoryStorage();
    createRecordStore({ storage, games: [counterGame] }).create(counterGame, ['Ann', 'Bob']);
    const v2 = defineGame<CounterState, CounterAction>({
      ...counterModule,
      version: 2,
      migrations: { 1: (state) => state },
    });
    const store = createRecordStore({ storage, games: [v2] });
    const writes = vi.spyOn(storage, 'setItem');
    expect(historyItems(store)).toHaveLength(1);
    expect(writes).not.toHaveBeenCalled();
  });
});

const NOW = new Date('2026-03-10T12:00:00.000Z');
const HOUR = 3_600_000;
const hoursAgo = (hours: number) => new Date(NOW.getTime() - hours * HOUR).toISOString();

function game(id: string, updatedAt: string, finished = false): HistoryItem {
  return {
    kind: 'game',
    id,
    entry: counterGame,
    updatedAt,
    players: ['Ann', 'Bob'],
    scores: [0, 0],
    finished,
    winners: [],
  };
}

function unreadable(id: string, updatedAt: string): HistoryItem {
  return { kind: 'unreadable', id, game: 'counter', updatedAt, players: [], reason: 'invalid' };
}

describe('continueItem', () => {
  it('returns the newest unfinished game, and only that one (Only the newest)', () => {
    const items = [game('new', hoursAgo(1)), game('old', hoursAgo(5))];
    expect(continueItem(items, NOW)?.id).toBe('new');
  });

  it('returns the newest game whatever the order of the items (Only the newest)', () => {
    const items = [game('old', hoursAgo(5)), game('new', hoursAgo(1)), game('mid', hoursAgo(3))];
    expect(continueItem(items, NOW)?.id).toBe('new');
  });

  it('skips a game updated 73 hours ago (Older than 72 hours)', () => {
    expect(continueItem([game('a', hoursAgo(73))], NOW)).toBeNull();
  });

  it('keeps a game updated exactly 72 hours ago (Exactly 72 hours)', () => {
    expect(continueItem([game('a', hoursAgo(72))], NOW)?.id).toBe('a');
  });

  it('skips games marked finished or finished by their result (Finished games are skipped)', () => {
    const storage = new MemoryStorage();
    let time = NOW.getTime() - 4 * HOUR;
    const store = createRecordStore({
      storage,
      games: [counterGame],
      now: () => new Date((time += HOUR)),
    });
    const playing = store.create(counterGame, ['Ann', 'Bob']); // 3 hours ago
    const byResult = store.create(counterGame, ['Cy', 'Di']); // 2 hours ago
    store.save({ ...byResult, state: { counts: [3, 0] } }); // 1 hour ago
    const marked = store.create(counterGame, ['Ed', 'Flo']); // now
    store.save({ ...marked, finished: true });

    expect(continueItem(historyItems(store), NOW)?.id).toBe(playing.id);
  });

  it('skips games that cannot be opened (Games that cannot be opened are skipped)', () => {
    expect(continueItem([unreadable('x', hoursAgo(1))], NOW)).toBeNull();
    expect(continueItem([unreadable('x', hoursAgo(1)), game('a', hoursAgo(2))], NOW)?.id).toBe('a');
  });

  it('keeps a game updated in the future, for a changed device clock', () => {
    expect(continueItem([game('a', hoursAgo(-5))], NOW)?.id).toBe('a');
  });

  it('skips a game whose update time is not a valid date', () => {
    expect(continueItem([game('a', 'not a date')], NOW)).toBeNull();
    expect(continueItem([game('a', 'not a date'), game('b', hoursAgo(1))], NOW)?.id).toBe('b');
  });

  it('returns null for no items', () => {
    expect(continueItem([], NOW)).toBeNull();
  });
});
