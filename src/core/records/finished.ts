import type { GameEntry } from '../../games/types';
import type { GameRecord } from './types';

/**
 * A game is finished when the user marked it, or when its module reports a
 * result for the current state (ADR 0015).
 */
export function isFinished(record: GameRecord, entry: GameEntry): boolean {
  return record.finished || (entry.result?.(record.state) ?? null) !== null;
}
