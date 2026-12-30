import { useRef, useState } from 'preact/hooks';
import type { GameEntry, GameResult } from '../../games/types';
import type { RecordStore } from '../records/store';
import type { GameRecord } from '../records/types';
import { ConflictError, SaveError } from '../records/types';
import { pop, push } from '../undo/stack';
import type { UndoStack } from '../undo/stack';

interface SessionState {
  record: GameRecord;
  stack: UndoStack<unknown>;
  saveError: SaveError | null;
  /** Goes up with every commit, so views can reset per state. */
  version: number;
}

export interface GameSession {
  record: GameRecord;
  canUndo: boolean;
  /** Marked finished by the user, or the module reports a result. */
  finished: boolean;
  /**
   * Marked finished by the user, so the scores cannot change: actions are
   * ignored until the mark is removed, with `undo` or `setFinished`. A result
   * alone does not lock, so undo can still reverse it.
   */
  locked: boolean;
  result: GameResult | null;
  /** Set when the last save failed. The state is still kept in memory. */
  saveError: SaveError | null;
  /**
   * The record changed or was deleted elsewhere (another tab). Every later save
   * would fail too, so actions, undo, and the mark are ignored until a reload.
   */
  conflict: boolean;
  /**
   * The game's `result` threw on the current state (a bug in the game). The
   * page shows that the game cannot be shown; Undo still works.
   */
  gameError: boolean;
  /** Goes up with every commit. Views use it to notice a new state. */
  version: number;
  dispatch(action: unknown): void;
  /** Removes the finished mark if it is set, else takes back the last action. */
  undo(): void;
  setFinished(finished: boolean): void;
}

/**
 * An open game (design Decision 5): applies actions with the module's `reduce`,
 * saves after every change, and keeps an undo stack that survives a reload of
 * the page (ADR 0026).
 */
export function useGameSession(
  store: RecordStore,
  entry: GameEntry,
  initial: GameRecord,
): GameSession {
  // The ref holds the latest state, so several calls in one event see each other's changes.
  const [stored] = useState(() => store.loadUndo(initial));
  const current = useRef<SessionState>({
    record: initial,
    stack: stored,
    saveError: null,
    version: 0,
  });
  const [, rerender] = useState(0);

  const commit = (record: GameRecord, stack: UndoStack<unknown>) => {
    let next: SessionState;
    const version = current.current.version + 1;
    try {
      const saved = store.save(record);
      // Only after a save: the history must match the stored state.
      store.saveUndo(saved, stack);
      next = { record: saved, stack, saveError: null, version };
    } catch (error) {
      if (!(error instanceof SaveError)) throw error;
      // On a conflict the change is not applied: the page keeps showing the last saved state.
      next =
        error instanceof ConflictError
          ? { ...current.current, saveError: error, version }
          : { record, stack, saveError: error, version };
    }
    current.current = next;
    rerender((n) => n + 1);
  };

  const { record, stack, saveError, version } = current.current;
  // Game code runs during render; a bug in it must not freeze the page.
  let result: GameResult | null = null;
  let gameError = false;
  try {
    result = entry.result?.(record.state) ?? null;
  } catch {
    gameError = true;
  }
  const conflict = saveError instanceof ConflictError;
  const hasConflict = () => current.current.saveError instanceof ConflictError;
  const hasResult = (state: unknown) => {
    try {
      return (entry.result?.(state) ?? null) !== null;
    } catch {
      return false;
    }
  };
  /**
   * Whether Undo only removes the mark. With a result too, that would leave the
   * game finished, so Undo takes back the last action along with the mark.
   */
  const undoesMark = (record: GameRecord) => record.finished && !hasResult(record.state);

  return {
    record,
    canUndo: !conflict && (undoesMark(record) || stack.length > 0),
    finished: record.finished || result !== null,
    locked: record.finished,
    result,
    saveError,
    conflict,
    gameError,
    version,
    dispatch(action) {
      const { record, stack } = current.current;
      if (hasConflict() || record.finished) return;
      const state = entry.reduce(record.state, action);
      if (state === record.state) return;
      commit({ ...record, state }, push(stack, record.state));
    },
    undo() {
      if (hasConflict()) return;
      const { record, stack } = current.current;
      if (undoesMark(record)) {
        commit({ ...record, finished: false }, stack);
        return;
      }
      const popped = pop(stack);
      if (!popped) return;
      commit({ ...record, state: popped.state, finished: false }, popped.stack);
    },
    setFinished(finished) {
      if (hasConflict()) return;
      const { record, stack } = current.current;
      if (record.finished === finished) return;
      commit({ ...record, finished }, stack);
    },
  };
}
