import { defineGame } from '../games/types';
import type { BoardProps, GameModule } from '../games/types';

/** A tiny game for core tests. Each player taps to add 1. The first to 3 wins. */
export type CounterState = { counts: number[] };
export type CounterAction = { type: 'inc'; player: number };

export const COUNTER_TARGET = 3;

function CounterBoard({ state, dispatch }: BoardProps<CounterState, CounterAction>) {
  return (
    <ul>
      {state.counts.map((count, player) => (
        <li key={player}>
          <button type="button" onClick={() => dispatch({ type: 'inc', player })}>
            Add for player {player + 1}
          </button>
          <span>Count {count}</span>
        </li>
      ))}
    </ul>
  );
}

export const counterModule: GameModule<CounterState, CounterAction> = {
  id: 'counter',
  name: 'Counter',
  version: 1,
  players: { min: 2, max: 4 },
  initialState: (players) => ({ counts: players.map(() => 0) }),
  reduce: (state, action) => ({
    counts: state.counts.map((c, i) => (i === action.player ? c + 1 : c)),
  }),
  score: (state) => state.counts,
  result: (state) => {
    const winners = state.counts.flatMap((c, i) => (c >= COUNTER_TARGET ? [i] : []));
    return winners.length > 0 ? { winners } : null;
  },
  Board: CounterBoard,
};

export const counterGame = defineGame(counterModule);

/** Same as the counter game, but with no `result`: it ends only when marked finished. */
export const tallyGame = defineGame<CounterState, CounterAction>({
  id: 'tally',
  name: 'Tally',
  version: 1,
  players: { min: 1, max: 1 },
  initialState: counterModule.initialState,
  reduce: counterModule.reduce,
  score: counterModule.score,
  Board: CounterBoard,
});

/** Colors of `themedGame`: a dark green surface. */
export const GREEN_THEME = {
  surface: '#14532d',
  onSurface: '#f0fdf4',
  accent: '#facc15',
  onAccent: '#1c1917',
};

/** The counter game with a theme and art, for the theme and art tests. */
export const themedGame = defineGame<CounterState, CounterAction>({
  ...counterModule,
  id: 'themed',
  name: 'Themed',
  theme: GREEN_THEME,
  Art: () => <span data-testid="art">◆</span>,
});

/** The custom properties a theme sets on an element, read back from its inline style. */
export function themeOf(element: Element | null) {
  const style = (element as HTMLElement | null)?.style;
  return {
    surface: style?.getPropertyValue('--surface') ?? '',
    onSurface: style?.getPropertyValue('--on-surface') ?? '',
    accent: style?.getPropertyValue('--accent') ?? '',
    onAccent: style?.getPropertyValue('--on-accent') ?? '',
  };
}
