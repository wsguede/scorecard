import type { ComponentType } from 'preact';

/**
 * How many players a game allows. The core new-game setup uses these limits.
 * Qwixx is exactly one player (one phone per player); Farkle allows the whole table.
 */
export interface PlayerLimits {
  min: number;
  max: number;
}

export interface BoardProps<State, Action> {
  state: State;
  dispatch: (action: Action) => void;
}

/**
 * The contract every game module follows. The core handles saving, history,
 * undo, export, and import. A module only describes its own game.
 *
 * This is the first outline. The add-scorecard-core change finalizes it.
 */
export interface GameModule<State = unknown, Action = unknown> {
  /** URL-safe id, used in routes (/<id>) and in saved records. */
  id: string;
  /** Display name, for example "Farkle". */
  name: string;
  /** Increase when the saved state shape changes, so old records can be migrated. */
  version: number;
  players: PlayerLimits;
  initialState(players: readonly string[]): State;
  /** Pure function: returns the next state. Never mutates `state`. */
  reduce(state: State, action: Action): State;
  /** Scores are calculated from the state, never stored. One entry per player. */
  score(state: State): readonly number[];
  Board: ComponentType<BoardProps<State, Action>>;
}
