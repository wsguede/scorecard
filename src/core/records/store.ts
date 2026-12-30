import { games as registeredGames } from '../../games/registry';
import type { GameEntry } from '../../games/types';
import { isFinished } from './finished';
import { newRecordId } from './id';
import { migrateState } from './migrate';
import {
  APP_ID,
  ConflictError,
  INDEX_KEY,
  RECORD_PREFIX,
  SCHEMA_VERSION,
  SaveError,
  recordKey,
  undoKey,
} from './types';
import type { GameRecord, IndexEntry, LoadResult } from './types';

export interface RecordStoreOptions {
  storage: Storage;
  /** Where undo histories go, or `null` when the browser blocks it. Without it, undo ends with the page. */
  session?: Storage | null;
  games?: readonly GameEntry[];
  now?: () => Date;
  newId?: () => string;
}

export type RecordStore = ReturnType<typeof createRecordStore>;

/**
 * Game records in a `Storage` (ADR 0006): `scorecard:index` holds summaries,
 * `scorecard:game:<id>` holds each record. Write order keeps every crash
 * repairable by `repair()` (design Decision 3).
 */
export function createRecordStore({
  storage,
  session = null,
  games = registeredGames,
  now = () => new Date(),
  newId = () => newRecordId(),
}: RecordStoreOptions) {
  const findEntry = (id: string) => games.find((game) => game.id === id);

  function setItem(key: string, value: unknown): void {
    try {
      storage.setItem(key, JSON.stringify(value));
    } catch (cause) {
      throw new SaveError({ cause });
    }
  }

  function parse(raw: string | null): unknown {
    if (raw === null) return undefined;
    try {
      return JSON.parse(raw) as unknown;
    } catch {
      return undefined;
    }
  }

  function readIndex(): IndexEntry[] {
    const value = parse(storage.getItem(INDEX_KEY));
    return Array.isArray(value) ? value.filter(isIndexEntry) : [];
  }

  /** Never throws: game code runs on a stored state that may be broken. */
  function summarize(record: GameRecord): IndexEntry {
    const entry = findEntry(record.game);
    let finished = record.finished;
    if (entry !== undefined && record.gameVersion === entry.version) {
      try {
        finished = isFinished(record, entry);
      } catch {
        // The state cannot be read by the game. Keep the user's mark.
      }
    }
    return {
      id: record.id,
      game: record.game,
      players: record.players,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
      finished,
    };
  }

  /**
   * Writes the index. A failure is not a lost game: the record is already
   * stored, and `repair()` brings the index back in step at the next start.
   */
  function writeIndex(index: IndexEntry[]): void {
    try {
      setItem(INDEX_KEY, index);
    } catch (error) {
      if (!(error instanceof SaveError)) throw error;
    }
  }

  /**
   * Writes the record first, then the index, so a crash in between is repairable.
   * Raises `SaveError` only when the record itself cannot be written.
   */
  function write(record: GameRecord): void {
    setItem(recordKey(record.id), record);
    const others = readIndex().filter((item) => item.id !== record.id);
    writeIndex([...others, summarize(record)]);
  }

  function create(entry: GameEntry, players: readonly string[]): GameRecord {
    const time = now().toISOString();
    const record: GameRecord = {
      app: APP_ID,
      schemaVersion: SCHEMA_VERSION,
      id: newId(),
      game: entry.id,
      gameVersion: entry.version,
      players: [...players],
      createdAt: time,
      updatedAt: time,
      finished: false,
      state: entry.initialState(players),
    };
    write(record);
    return record;
  }

  /**
   * Saves a changed record with a new `updatedAt`. Raises `ConflictError` when
   * the stored record changed or was deleted since `record` was loaded (for
   * example in another tab), and `SaveError` when storage fails.
   */
  function save(record: GameRecord): GameRecord {
    const stored = parse(storage.getItem(recordKey(record.id)));
    if (!isObject(stored) || stored.updatedAt !== record.updatedAt) throw new ConflictError();
    const previous = Date.parse(record.updatedAt);
    const time = Math.max(now().getTime(), Number.isNaN(previous) ? 0 : previous + 1);
    const saved = { ...record, updatedAt: new Date(time).toISOString() };
    write(saved);
    return saved;
  }

  /**
   * Loads and, if needed, migrates a record. Records that cannot be opened,
   * including those whose state the game cannot read, are reported as
   * unreadable and never written. With `game`, a record that names another
   * game counts as missing. With `persist: false`, a migrated record is not
   * saved.
   */
  function load(
    id: string,
    { game, persist = true }: { game?: string; persist?: boolean } = {},
  ): LoadResult<GameEntry> {
    const raw = storage.getItem(recordKey(id));
    if (raw === null) return { status: 'missing' };
    const value = parse(raw);
    if (
      game !== undefined &&
      isObject(value) &&
      typeof value.game === 'string' &&
      value.game !== game
    ) {
      return { status: 'missing' };
    }
    if (!isRecord(value) || value.id !== id) return { status: 'unreadable', reason: 'invalid' };
    if (value.schemaVersion > SCHEMA_VERSION)
      return { status: 'unreadable', reason: 'newer-version' };
    const entry = findEntry(value.game);
    if (!entry) return { status: 'unreadable', reason: 'unknown-game' };
    if (value.gameVersion > entry.version) return { status: 'unreadable', reason: 'newer-version' };
    if (value.gameVersion === entry.version) {
      return canRead(entry, value.state, value.players)
        ? { status: 'ok', record: value, entry }
        : { status: 'unreadable', reason: 'invalid' };
    }

    let state: unknown;
    try {
      state = migrateState(value.state, value.gameVersion, entry.version, entry.migrations);
    } catch {
      return { status: 'unreadable', reason: 'invalid' };
    }
    if (!canRead(entry, state, value.players)) return { status: 'unreadable', reason: 'invalid' };
    const record = { ...value, gameVersion: entry.version, state };
    if (!persist) return { status: 'ok', record, entry };
    try {
      write(record);
    } catch (error) {
      // Opening must not fail because storage is full. The next save stores the new version.
      if (!(error instanceof SaveError)) throw error;
    }
    return { status: 'ok', record, entry };
  }

  /** Index summaries, in stored order. Empty if the index is unreadable. */
  function list(): IndexEntry[] {
    return readIndex();
  }

  /**
   * Keeps the undo history of a record that was just saved, so a reload does not
   * lose it (ADR 0026). `updatedAt` ties it to that exact state. A failure costs
   * only the undo history: the old one no longer matches, so it is ignored.
   */
  function saveUndo(record: GameRecord, states: readonly unknown[]): void {
    const { updatedAt, gameVersion } = record;
    try {
      session?.setItem(undoKey(record.id), JSON.stringify({ updatedAt, gameVersion, states }));
    } catch {
      // Session storage is full. The game itself is saved.
    }
  }

  /** The undo history saved with this exact state of the record, or an empty one. */
  function loadUndo(record: GameRecord): readonly unknown[] {
    const value = parse(session?.getItem(undoKey(record.id)) ?? null);
    const entry = findEntry(record.game);
    if (
      !entry ||
      !isObject(value) ||
      value.updatedAt !== record.updatedAt ||
      value.gameVersion !== record.gameVersion ||
      !Array.isArray(value.states)
    ) {
      return [];
    }
    const states: unknown[] = value.states;
    return states.every((state) => canRead(entry, state, record.players)) ? states : [];
  }

  /** Removes the record first, then its undo history and index entry. */
  function remove(id: string): void {
    storage.removeItem(recordKey(id));
    session?.removeItem(undoKey(id));
    writeIndex(readIndex().filter((item) => item.id !== id));
  }

  /**
   * Rebuilds the index from the stored records. Records that cannot be read
   * keep an entry, so the user can still see and delete them. Records are
   * never changed.
   */
  function repair(): void {
    const ids: string[] = [];
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(RECORD_PREFIX)) ids.push(key.slice(RECORD_PREFIX.length));
    }
    const index = ids.map((id) => {
      const value = parse(storage.getItem(recordKey(id)));
      return isRecord(value) && value.id === id ? summarize(value) : fallbackEntry(id, value);
    });
    const current = storage.getItem(INDEX_KEY);
    const next = JSON.stringify(index);
    if (current !== next) setItem(INDEX_KEY, index);
  }

  return { create, save, load, saveUndo, loadUndo, list, remove, repair };
}

/**
 * Whether the game can read `state`: the module's optional `isState` accepts it,
 * and its `score` and `result` run without an error. The core never checks a
 * state's shape itself (design Decision 9).
 */
function canRead(entry: GameEntry, state: unknown, players: readonly string[]): boolean {
  try {
    if (entry.isState && !entry.isState(state, players)) return false;
    entry.score(state);
    entry.result?.(state);
    return true;
  } catch {
    return false;
  }
}

/** A best-effort summary for a record that is not valid. */
function fallbackEntry(id: string, value: unknown): IndexEntry {
  const fields = isObject(value) ? value : {};
  return {
    id,
    game: typeof fields.game === 'string' ? fields.game : '',
    players: isStringArray(fields.players) ? fields.players : [],
    createdAt: typeof fields.createdAt === 'string' ? fields.createdAt : '',
    updatedAt: typeof fields.updatedAt === 'string' ? fields.updatedAt : '',
    finished: fields.finished === true,
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

const isVersion = (value: unknown): value is number =>
  Number.isInteger(value) && (value as number) >= 1;

/** Checks the record envelope. The module's `state` is not checked here. */
function isRecord(value: unknown): value is GameRecord {
  return (
    isObject(value) &&
    value.app === APP_ID &&
    isVersion(value.schemaVersion) &&
    typeof value.id === 'string' &&
    typeof value.game === 'string' &&
    isVersion(value.gameVersion) &&
    isStringArray(value.players) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.finished === 'boolean' &&
    'state' in value
  );
}

function isIndexEntry(value: unknown): value is IndexEntry {
  return (
    isObject(value) &&
    typeof value.id === 'string' &&
    typeof value.game === 'string' &&
    isStringArray(value.players) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string' &&
    typeof value.finished === 'boolean'
  );
}
