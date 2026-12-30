export const APP_ID = 'scorecard';
/** Version of the record envelope. Raise it when the fields below change (ADR 0008). */
export const SCHEMA_VERSION = 1;

export const INDEX_KEY = 'scorecard:index';
export const RECORD_PREFIX = 'scorecard:game:';
export const recordKey = (id: string) => `${RECORD_PREFIX}${id}`;

/** Holds a game's undo history in `sessionStorage`, never in `localStorage` (ADR 0026). */
export const undoKey = (id: string) => `scorecard:undo:${id}`;

/** One saved game. `state` holds only the module's inputs, never totals (ADR 0007). */
export interface GameRecord {
  app: typeof APP_ID;
  schemaVersion: number;
  id: string;
  /** The game module id. */
  game: string;
  gameVersion: number;
  /** Player names in play order. */
  players: string[];
  /** ISO 8601 time. */
  createdAt: string;
  /** ISO 8601 time. */
  updatedAt: string;
  /** The user's own "finished" mark. See `isFinished` for the derived value. */
  finished: boolean;
  state: unknown;
}

/** A summary in `scorecard:index`. A cache: repair rebuilds it from the records. */
export interface IndexEntry {
  id: string;
  game: string;
  players: string[];
  createdAt: string;
  updatedAt: string;
  /** Whether the game was finished (marked or by result) when last saved. */
  finished: boolean;
}

export type UnreadableReason = 'invalid' | 'newer-version' | 'unknown-game';

export type LoadResult<Entry> =
  | { status: 'ok'; record: GameRecord; entry: Entry }
  | { status: 'missing' }
  | { status: 'unreadable'; reason: UnreadableReason };

/** Raised when a record or the index cannot be written, for example when storage is full. */
export class SaveError extends Error {
  constructor(options?: { cause?: unknown }) {
    super('Could not save the game. The device storage may be full or blocked.', options);
    this.name = 'SaveError';
  }
}

/**
 * Raised when the stored record changed or was deleted since it was loaded,
 * for example in another tab. Saving would overwrite those changes.
 */
export class ConflictError extends SaveError {
  constructor() {
    super();
    this.name = 'ConflictError';
    this.message =
      'This game was changed or deleted in another tab or window. Reload the page to see the latest version. Changes made here since then are not saved.';
  }
}
