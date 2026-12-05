import { defineGame } from '../../games/types';
import { counterGame, counterModule } from '../../test/counterGame';
import type { CounterAction, CounterState } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { createRecordStore } from '../records/store';
import { historyItems } from './history';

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
