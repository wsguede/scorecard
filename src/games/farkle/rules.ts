import type { GameResult } from '../types';

/** Fixed for now; a later change may make it a game option (see TODO.md). */
export const WINNING_SCORE = 10_000;

/** One finished turn. A farkled turn keeps the parts it lost, for display. */
export interface Turn {
  parts: number[];
  farkled: boolean;
}

/**
 * Only player inputs (ADR 0007). The player of turn `i` is `i % playerCount`.
 * `current` is the hot-dice buffer of the turn in progress.
 */
export interface FarkleState {
  playerCount: number;
  turns: Turn[];
  current: number[];
}

export type FarkleAction =
  { type: 'add'; points: number } | { type: 'bank'; points?: number } | { type: 'farkle' };

/** Points are a whole number greater than 0 and a multiple of 50. There is no upper limit. */
export function isValidPoints(points: number): boolean {
  return Number.isInteger(points) && points > 0 && points % 50 === 0;
}

const isPoints = (value: unknown): value is number =>
  typeof value === 'number' && isValidPoints(value);

/**
 * Whether a stored state has the shape `reduce`, `score`, and `Board` expect,
 * with one player per name.
 */
export function isState(value: unknown, players: readonly string[]): value is FarkleState {
  if (typeof value !== 'object' || value === null) return false;
  const { playerCount, turns, current } = value as Record<string, unknown>;
  return (
    playerCount === players.length &&
    Number.isInteger(playerCount) &&
    (playerCount as number) >= 2 &&
    (playerCount as number) <= 10 &&
    Array.isArray(turns) &&
    turns.every(
      (turn: unknown) =>
        typeof turn === 'object' &&
        turn !== null &&
        typeof (turn as Turn).farkled === 'boolean' &&
        Array.isArray((turn as Turn).parts) &&
        (turn as Turn).parts.every(isPoints),
    ) &&
    Array.isArray(current) &&
    current.every(isPoints)
  );
}

export function initialState(players: readonly string[]): FarkleState {
  return { playerCount: players.length, turns: [], current: [] };
}

export function currentPlayer(state: FarkleState): number {
  return state.turns.length % state.playerCount;
}

const sum = (parts: readonly number[]) => parts.reduce((total, part) => total + part, 0);

/** Totals after each turn: `running[t]` is the list of totals once turn `t` ended. */
function totalsAfterEachTurn(state: FarkleState): number[][] {
  const totals = Array.from({ length: state.playerCount }, () => 0);
  return state.turns.map((turn, index) => {
    if (!turn.farkled) totals[index % state.playerCount]! += sum(turn.parts);
    return [...totals];
  });
}

export function score(state: FarkleState): number[] {
  return totalsAfterEachTurn(state).at(-1) ?? Array.from({ length: state.playerCount }, () => 0);
}

/**
 * The index of the turn after which a player first reached the winning score,
 * or `null` if no one has. Nothing about the final round is stored.
 */
export function finalRoundStart(state: FarkleState): number | null {
  const index = totalsAfterEachTurn(state).findIndex((totals) =>
    totals.some((total) => total >= WINNING_SCORE),
  );
  return index === -1 ? null : index;
}

/** The winners once every other player had one turn in the final round, else `null`. */
export function result(state: FarkleState): GameResult | null {
  const start = finalRoundStart(state);
  if (start === null || state.turns.length < start + state.playerCount) return null;
  const totals = score(state);
  const best = Math.max(...totals);
  return { winners: totals.flatMap((total, player) => (total === best ? [player] : [])) };
}

/**
 * The one player with the highest total, or `null` for a tie or no totals. Unlike `result`,
 * it also works for a game that the user finished early.
 */
export function soleLeader(totals: readonly number[]): number | null {
  const best = Math.max(...totals);
  const leader = totals.indexOf(best);
  if (leader === -1) return null;
  return totals.lastIndexOf(best) === leader ? leader : null;
}

/**
 * What Undo took out when `before` became `after`: the points typed for the
 * undone Add or Bank, or `null` when none were typed for it (a Farkle, or a
 * Bank of the buffer only). `undefined` when the change was not an undo: only
 * an undo removes a turn, or a buffered part without ending the turn.
 */
export function undonePoints(before: FarkleState, after: FarkleState): number | null | undefined {
  const turn = before.turns[after.turns.length];
  if (turn) {
    const typed = !turn.farkled && turn.parts.length > after.current.length;
    return typed ? (turn.parts.at(-1) ?? null) : null;
  }
  if (before.turns.length === after.turns.length && before.current.length > after.current.length) {
    return before.current[after.current.length] ?? null;
  }
  return undefined;
}

/** Pure: never changes `state`. Returns the same state for an invalid action or after a result. */
export function reduce(state: FarkleState, action: FarkleAction): FarkleState {
  if (result(state) !== null) return state;
  switch (action.type) {
    case 'add':
      if (!isValidPoints(action.points)) return state;
      return { ...state, current: [...state.current, action.points] };
    case 'bank': {
      if (action.points !== undefined && !isValidPoints(action.points)) return state;
      const parts = action.points === undefined ? state.current : [...state.current, action.points];
      if (parts.length === 0) return state;
      return { ...state, turns: [...state.turns, { parts, farkled: false }], current: [] };
    }
    case 'farkle':
      return {
        ...state,
        turns: [...state.turns, { parts: state.current, farkled: true }],
        current: [],
      };
  }
}
