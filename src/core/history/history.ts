import type { GameEntry } from '../../games/types';
import { isFinished } from '../records/finished';
import type { RecordStore } from '../records/store';
import type { GameRecord, IndexEntry, UnreadableReason } from '../records/types';

export type HistoryItem =
  | {
      kind: 'game';
      id: string;
      entry: GameEntry;
      updatedAt: string;
      players: string[];
      scores: readonly number[];
      finished: boolean;
      winners: string[];
    }
  | {
      kind: 'unreadable';
      id: string;
      game: string;
      updatedAt: string;
      players: string[];
      reason: UnreadableReason;
    };

/**
 * History entries, newest first, optionally for one game. The index is used to
 * filter and sort. Scores and winners are calculated from each record with the
 * current module code (design Decision 4). Read-only: records that need a
 * migration are migrated in memory and saved only when opened. One broken
 * record never hides the others: it is listed as one that cannot be opened.
 */
export function historyItems(store: RecordStore, game?: string): HistoryItem[] {
  return store
    .list()
    .filter((summary) => game === undefined || summary.game === game)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .flatMap((summary): HistoryItem[] => {
      const loaded = store.load(summary.id, { persist: false });
      if (loaded.status === 'missing') return [];
      if (loaded.status === 'unreadable') return [unreadableItem(summary, loaded.reason)];
      try {
        return [gameItem(loaded.record, loaded.entry)];
      } catch {
        return [unreadableItem(summary, 'invalid')];
      }
    });
}

export type GameItem = Extract<HistoryItem, { kind: 'game' }>;

/** How recent a game must be to get the Continue card (`game-history` spec). */
export const CONTINUE_WINDOW_MS = 72 * 60 * 60 * 1000;

/**
 * The game for the home page's Continue card: the newest item, by update time, that can
 * be opened, is not finished, and was updated no more than 72 hours before
 * `now`. A time in the future (a changed device clock) counts as recent. An
 * update time that is not a valid date is skipped.
 */
export function continueItem(items: readonly HistoryItem[], now: Date): GameItem | null {
  let newest: GameItem | null = null;
  let newestTime = -Infinity;
  for (const item of items) {
    if (item.kind !== 'game' || item.finished) continue;
    const updated = Date.parse(item.updatedAt);
    if (Number.isNaN(updated) || now.getTime() - updated > CONTINUE_WINDOW_MS) continue;
    if (updated > newestTime) {
      newest = item;
      newestTime = updated;
    }
  }
  return newest;
}

function unreadableItem(summary: IndexEntry, reason: UnreadableReason): HistoryItem {
  const { id, game, updatedAt, players } = summary;
  return { kind: 'unreadable', id, game, updatedAt, players, reason };
}

/** Runs game code on the stored state, so it may throw. */
function gameItem(record: GameRecord, entry: GameEntry): HistoryItem {
  const result = entry.result?.(record.state) ?? null;
  return {
    kind: 'game',
    id: record.id,
    entry,
    updatedAt: record.updatedAt,
    players: record.players,
    scores: entry.score(record.state),
    finished: isFinished(record, entry),
    winners: result?.winners.map((index) => record.players[index] ?? `Player ${index + 1}`) ?? [],
  };
}
