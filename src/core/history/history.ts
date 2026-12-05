import type { GameEntry } from '../../games/types';
import { isFinished } from '../records/finished';
import type { RecordStore } from '../records/store';
import type { UnreadableReason } from '../records/types';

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
 * current module code (design Decision 4).
 */
export function historyItems(store: RecordStore, game?: string): HistoryItem[] {
  return store
    .list()
    .filter((summary) => game === undefined || summary.game === game)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .flatMap((summary): HistoryItem[] => {
      const loaded = store.load(summary.id);
      if (loaded.status === 'missing') return [];
      if (loaded.status === 'unreadable') {
        const { id, game, updatedAt, players } = summary;
        return [{ kind: 'unreadable', id, game, updatedAt, players, reason: loaded.reason }];
      }
      const { record, entry } = loaded;
      const result = entry.result?.(record.state) ?? null;
      return [
        {
          kind: 'game',
          id: record.id,
          entry,
          updatedAt: record.updatedAt,
          players: record.players,
          scores: entry.score(record.state),
          finished: isFinished(record, entry),
          winners:
            result?.winners.map((index) => record.players[index] ?? `Player ${index + 1}`) ?? [],
        },
      ];
    });
}
