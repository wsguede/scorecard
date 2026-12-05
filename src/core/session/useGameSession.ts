import { useRef, useState } from 'preact/hooks';
import type { GameEntry, GameResult } from '../../games/types';
import { isFinished } from '../records/finished';
import type { RecordStore } from '../records/store';
import type { GameRecord } from '../records/types';
import { SaveError } from '../records/types';
import { emptyStack, pop, push } from '../undo/stack';
import type { UndoStack } from '../undo/stack';

interface SessionState {
  record: GameRecord;
  stack: UndoStack<unknown>;
  saveError: SaveError | null;
}

export interface GameSession {
  record: GameRecord;
  canUndo: boolean;
  /** Marked finished by the user, or the module reports a result. */
  finished: boolean;
  result: GameResult | null;
  /** Set when the last save failed. The state is still kept in memory. */
  saveError: SaveError | null;
  dispatch(action: unknown): void;
  undo(): void;
  setFinished(finished: boolean): void;
}

/**
 * An open game (design Decision 5): applies actions with the module's `reduce`,
 * saves after every change, and keeps an in-memory undo stack that starts
 * empty each time a game is opened (ADR 0014).
 */
export function useGameSession(
  store: RecordStore,
  entry: GameEntry,
  initial: GameRecord,
): GameSession {
  // The ref holds the latest state, so several calls in one event see each other's changes.
  const current = useRef<SessionState>({ record: initial, stack: emptyStack, saveError: null });
  const [, rerender] = useState(0);

  const commit = (record: GameRecord, stack: UndoStack<unknown>) => {
    let next: SessionState;
    try {
      next = { record: store.save(record), stack, saveError: null };
    } catch (error) {
      if (!(error instanceof SaveError)) throw error;
      next = { record, stack, saveError: error };
    }
    current.current = next;
    rerender((n) => n + 1);
  };

  const { record, stack, saveError } = current.current;
  const result = entry.result?.(record.state) ?? null;

  return {
    record,
    canUndo: stack.length > 0,
    finished: isFinished(record, entry),
    result,
    saveError,
    dispatch(action) {
      const { record, stack } = current.current;
      const state = entry.reduce(record.state, action);
      if (state === record.state) return;
      commit({ ...record, state }, push(stack, record.state));
    },
    undo() {
      const { record, stack } = current.current;
      const popped = pop(stack);
      if (!popped) return;
      commit({ ...record, state: popped.state }, popped.stack);
    },
    setFinished(finished) {
      const { record, stack } = current.current;
      if (record.finished === finished) return;
      commit({ ...record, finished }, stack);
    },
  };
}
