import { defineGame } from './types';
import type { BoardProps, GameEntry, GameModule } from './types';

type CounterState = { counts: number[] };
type CounterAction = { type: 'inc'; player: number };

function CounterBoard({ state, dispatch }: BoardProps<CounterState, CounterAction>) {
  return (
    <button type="button" onClick={() => dispatch({ type: 'inc', player: 0 })}>
      {state.counts.join(',')}
    </button>
  );
}

const counter: GameModule<CounterState, CounterAction> = {
  id: 'counter',
  name: 'Counter',
  version: 1,
  players: { min: 1, max: 4 },
  initialState: (players) => ({ counts: players.map(() => 0) }),
  reduce: (state, action) => ({
    counts: state.counts.map((c, i) => (i === action.player ? c + 1 : c)),
  }),
  score: (state) => state.counts,
  Board: CounterBoard,
};

describe('game module types', () => {
  it('accepts a typed module in the registry list', () => {
    const registered: readonly GameEntry[] = [defineGame(counter)];
    expect(registered).toHaveLength(1);
    expectTypeOf(defineGame(counter)).toEqualTypeOf<GameEntry>();
  });

  it('keeps the module members when it is registered', () => {
    const entry = defineGame(counter);
    expect(entry.id).toBe('counter');
    expect(entry.score(entry.initialState(['Ann', 'Bob']))).toEqual([0, 0]);
    expect(entry.result).toBeUndefined();
  });
});
