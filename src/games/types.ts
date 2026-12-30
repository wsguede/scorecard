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
  /** Player names in play order, from the record. Names are not part of the state. */
  players: readonly string[];
  /**
   * Whether the game is finished: it has a result, or the user marked it
   * finished. A board then shows
   * no turn and no controls for one.
   */
  finished: boolean;
}

/** The outcome of a finished game. `winners` holds player indexes (ADR 0015). */
export interface GameResult {
  winners: number[];
}

/**
 * A game's colors (ADR 0018). On the game's page (setup and its saved games)
 * and while one of its games is open, the core sets these on the whole page:
 * top bar, core controls, and footer. The browser bar takes `surface` where the
 * browser colors it. On the home page it sets them on the game's tile, the
 * Continue card, and the saved games entries. Each value is a `#rrggbb` string.
 * Each text color must reach a 4.5 to 1 contrast ratio on its background; a
 * registry test checks it.
 */
export interface GameTheme {
  /** Page background. */
  surface: string;
  /** Text and icons on `surface`. */
  onSurface: string;
  /** Highlights: the current player, primary buttons. */
  accent: string;
  /** Text and icons on `accent`. */
  onAccent: string;
}

/** Turns a state saved with one game version into the state of the next version. */
export type Migration = (state: unknown) => unknown;

/**
 * The contract every game module follows. The core handles saving, history,
 * undo, export, and import. A module only describes its own game.
 */
export interface GameModule<State, Action> {
  /** URL-safe id, used in routes (/<id>) and in saved records. Never change it after release. */
  id: string;
  /** Display name, for example "Farkle". */
  name: string;
  /** Increase when the saved state shape changes, and add a migration. */
  version: number;
  players: PlayerLimits;
  initialState(players: readonly string[]): State;
  /** Pure function: returns the next state. Never mutates `state`. */
  reduce(state: State, action: Action): State;
  /** Scores are calculated from the state, never stored. One entry per player. */
  score(state: State): readonly number[];
  /**
   * Optional. `null` while the game is being played, the winners once it is over.
   * Without it, a game ends only when the user marks it finished.
   */
  result?(state: State): GameResult | null;
  /**
   * Keyed by the version a migration starts from: `migrations[1]` turns a
   * version 1 state into a version 2 state.
   */
  migrations?: Readonly<Record<number, Migration>>;
  /**
   * Optional. Whether a stored state has the shape this module expects, for the
   * record's player names. The core calls it before it opens a record, so a
   * broken state is shown as "cannot be opened" instead of reaching `reduce`,
   * `score`, or `Board`.
   */
  isState?(state: unknown, players: readonly string[]): state is State;
  /**
   * Optional. The game's colors, for its page, the open game, and its parts of
   * the home page (see `GameTheme`). Without it, the game uses the neutral app
   * look. Anything richer than flat colors (a texture, a gradient) the `Board`
   * paints itself.
   */
  theme?: GameTheme;
  /**
   * Optional. A small decoration that shows what the game is, for example dice.
   * The core shows it in the home tile and the setup header, hidden from screen
   * readers. Keep it about 40 px tall.
   */
  Art?: ComponentType;
  /**
   * Optional. The game's rules. The core shows them in a dialog, opened from an
   * info icon in the top bar of the game's page and its open games. Use plain
   * elements (`h3`, `p`, `ul`, `ol`, `table`): the dialog styles them.
   */
  Rules?: ComponentType;
  Board: ComponentType<BoardProps<State, Action>>;
}

/**
 * A registered game, as the core sees it. The state and action types are hidden,
 * so modules with different types fit in one list. Make one with `defineGame`.
 */
export type GameEntry = GameModule<unknown, unknown>;

/**
 * Registers a typed game module. This is the one place that widens a module's
 * types: the core only passes a state to `reduce`, `score`, `result`, and
 * `Board` that came from the same module's `initialState`, `reduce`, or migrations.
 */
export function defineGame<State, Action>(module: GameModule<State, Action>): GameEntry {
  return module as unknown as GameEntry;
}
