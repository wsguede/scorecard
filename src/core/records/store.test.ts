import { defineGame } from '../../games/types';
import type { GameEntry, GameModule } from '../../games/types';
import { counterGame, counterModule } from '../../test/counterGame';
import type { CounterAction, CounterState } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { createRecordStore } from './store';
import { ConflictError, SaveError } from './types';

function setup() {
  const storage = new MemoryStorage();
  let time = Date.parse('2026-01-01T10:00:00.000Z');
  const store = createRecordStore({
    storage,
    games: [counterGame],
    now: () => new Date(time),
  });
  return { storage, store, advance: (ms: number) => (time += ms) };
}

describe('record store: create', () => {
  it('creates a record with every field (New record has every field)', () => {
    const { store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    expect(record).toEqual({
      app: 'scorecard',
      schemaVersion: 1,
      id: expect.any(String),
      game: 'counter',
      gameVersion: 1,
      players: ['Ann', 'Bob'],
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: '2026-01-01T10:00:00.000Z',
      finished: false,
      state: { counts: [0, 0] },
    });
  });

  it('gives each record a unique id', () => {
    const { store } = setup();
    const a = store.create(counterGame, ['Ann', 'Bob']);
    const b = store.create(counterGame, ['Ann', 'Bob']);
    expect(a.id).not.toBe(b.id);
  });

  it('saves the new record at once', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    expect(JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!)).toEqual(record);
  });
});

describe('record store: storage layout', () => {
  it('saving writes the record and an index entry (Saving writes record and index)', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    expect(JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!)).toEqual(record);
    expect(JSON.parse(storage.getItem('scorecard:index')!)).toEqual([
      {
        id: record.id,
        game: 'counter',
        players: ['Ann', 'Bob'],
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
        finished: false,
      },
    ]);
  });

  it('stores only inputs, no totals (No totals in the record)', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    store.save({ ...record, state: counterGame.reduce(record.state, { type: 'inc', player: 0 }) });
    const stored = JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!);
    expect(Object.keys(stored).sort()).toEqual([
      'app',
      'createdAt',
      'finished',
      'game',
      'gameVersion',
      'id',
      'players',
      'schemaVersion',
      'state',
      'updatedAt',
    ]);
    expect(stored.state).toEqual({ counts: [1, 0] });
  });

  it('changes updatedAt but not createdAt on save (Updated time changes on save)', () => {
    const { store, advance } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    advance(5000);
    const saved = store.save({ ...record, finished: true });
    expect(Date.parse(saved.updatedAt)).toBeGreaterThan(Date.parse(record.updatedAt));
    expect(saved.createdAt).toBe(record.createdAt);
  });

  it('keeps updatedAt strictly later even when the clock has not moved', () => {
    const { store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    const saved = store.save(record);
    expect(Date.parse(saved.updatedAt)).toBeGreaterThan(Date.parse(record.updatedAt));
  });

  it('keeps one index entry per record and refreshes it', () => {
    const { store } = setup();
    const a = store.create(counterGame, ['Ann', 'Bob']);
    const b = store.create(counterGame, ['Cy', 'Di']);
    store.save({ ...a, finished: true });
    const list = store.list();
    expect(list.map((e) => e.id).sort()).toEqual([a.id, b.id].sort());
    expect(list.find((e) => e.id === a.id)?.finished).toBe(true);
  });

  it('stores the derived finished value in the index', () => {
    const { store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    store.save({ ...record, state: { counts: [3, 0] } });
    expect(store.list()[0]?.finished).toBe(true);
  });

  it('loads a saved record', () => {
    const { store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    expect(store.load(record.id)).toEqual({ status: 'ok', record, entry: counterGame });
  });

  it('reports a missing record', () => {
    const { store } = setup();
    expect(store.load('nope')).toEqual({ status: 'missing' });
  });

  it('removes the record and its index entry', () => {
    const { storage, store } = setup();
    const a = store.create(counterGame, ['Ann', 'Bob']);
    const b = store.create(counterGame, ['Cy', 'Di']);
    store.remove(a.id);
    expect(storage.getItem(`scorecard:game:${a.id}`)).toBeNull();
    expect(store.list().map((e) => e.id)).toEqual([b.id]);
  });

  it('removes the record before the index entry', () => {
    const { storage, store } = setup();
    const a = store.create(counterGame, ['Ann', 'Bob']);
    const order: string[] = [];
    const remove = storage.removeItem.bind(storage);
    const set = storage.setItem.bind(storage);
    storage.removeItem = (key: string) => (order.push(`remove ${key}`), remove(key));
    storage.setItem = (key: string, value: string) => (order.push(`set ${key}`), set(key, value));
    store.remove(a.id);
    expect(order).toEqual([`remove scorecard:game:${a.id}`, 'set scorecard:index']);
  });

  it('writes the record before the index on save', () => {
    const { storage, store } = setup();
    const a = store.create(counterGame, ['Ann', 'Bob']);
    const order: string[] = [];
    const set = storage.setItem.bind(storage);
    storage.setItem = (key: string, value: string) => (order.push(key), set(key, value));
    store.save(a);
    expect(order).toEqual([`scorecard:game:${a.id}`, 'scorecard:index']);
  });

  it('lists nothing when the index is unreadable', () => {
    const { storage, store } = setup();
    storage.setItem('scorecard:index', '{not json');
    expect(store.list()).toEqual([]);
  });
});

describe('record store: repair', () => {
  it('adds a record that is missing from the index (Record missing from the index)', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    storage.setItem('scorecard:index', '[]');
    store.repair();
    expect(store.list().map((e) => e.id)).toEqual([record.id]);
  });

  it('drops an index entry without a record (Index entry without a record)', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    storage.removeItem(`scorecard:game:${record.id}`);
    store.repair();
    expect(store.list()).toEqual([]);
  });

  it('rebuilds an unreadable index from the records (Unreadable index)', () => {
    const { storage, store } = setup();
    const a = store.create(counterGame, ['Ann', 'Bob']);
    const b = store.create(counterGame, ['Cy', 'Di']);
    storage.setItem('scorecard:index', 'garbage');
    store.repair();
    expect(
      store
        .list()
        .map((e) => e.id)
        .sort(),
    ).toEqual([a.id, b.id].sort());
  });

  it('keeps an entry for a record it cannot read, and does not change the record', () => {
    const { storage, store } = setup();
    storage.setItem('scorecard:game:odd', '{broken');
    storage.setItem(
      'scorecard:game:qx',
      JSON.stringify({ ...store.create(counterGame, ['A', 'B']), id: 'qx', game: 'qwixx' }),
    );
    const before = storage.getItem('scorecard:game:qx');
    store.repair();
    expect(store.list().map((e) => e.id)).toEqual(expect.arrayContaining(['odd', 'qx']));
    expect(store.list().find((e) => e.id === 'qx')?.game).toBe('qwixx');
    expect(storage.getItem('scorecard:game:odd')).toBe('{broken');
    expect(storage.getItem('scorecard:game:qx')).toBe(before);
  });

  it('ignores keys that are not records', () => {
    const { storage, store } = setup();
    storage.setItem('other-app', 'x');
    store.repair();
    expect(store.list()).toEqual([]);
  });
});

describe('record store: versions on load', () => {
  const v2 = defineGame<{ counts: number[]; v: 2 }, never>({
    id: counterModule.id,
    name: counterModule.name,
    players: counterModule.players,
    version: 2,
    initialState: (players) => ({ counts: players.map(() => 0), v: 2 }),
    reduce: (state) => state,
    score: (state) => state.counts,
    result: () => null,
    migrations: { 1: (state) => ({ ...(state as object), v: 2 }) },
    Board: () => null,
  });

  function storeWith(storage: Storage, games: readonly GameEntry[]) {
    return createRecordStore({ storage, games, now: () => new Date('2026-02-01T00:00:00Z') });
  }

  it('migrates an older record and saves it in the new version (Old record migrated)', () => {
    const storage = new MemoryStorage();
    const old = storeWith(storage, [counterGame]).create(counterGame, ['Ann', 'Bob']);
    const result = storeWith(storage, [v2]).load(old.id);
    expect(result.status).toBe('ok');
    if (result.status !== 'ok') return;
    expect(result.record.gameVersion).toBe(2);
    expect(result.record.state).toEqual({ counts: [0, 0], v: 2 });
    const stored = JSON.parse(storage.getItem(`scorecard:game:${old.id}`)!);
    expect(stored.gameVersion).toBe(2);
    expect(stored.state).toEqual({ counts: [0, 0], v: 2 });
    expect(stored.updatedAt).toBe(old.updatedAt);
  });

  it('still opens a migrated record when it cannot be saved', () => {
    const storage = new MemoryStorage();
    const old = storeWith(storage, [counterGame]).create(counterGame, ['Ann', 'Bob']);
    const before = storage.getItem(`scorecard:game:${old.id}`);
    storage.failWrites = true;
    const result = storeWith(storage, [v2]).load(old.id);
    expect(result.status).toBe('ok');
    if (result.status === 'ok') expect(result.record.state).toEqual({ counts: [0, 0], v: 2 });
    expect(storage.getItem(`scorecard:game:${old.id}`)).toBe(before);
  });

  it('does not open a record with a newer gameVersion, and does not change it (Newer version than the app)', () => {
    const storage = new MemoryStorage();
    const newer = storeWith(storage, [v2]).create(v2, ['Ann', 'Bob']);
    const before = storage.getItem(`scorecard:game:${newer.id}`);
    expect(storeWith(storage, [counterGame]).load(newer.id)).toEqual({
      status: 'unreadable',
      reason: 'newer-version',
    });
    expect(storage.getItem(`scorecard:game:${newer.id}`)).toBe(before);
  });

  it('does not open a record with a newer schemaVersion', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    storage.setItem(
      `scorecard:game:${record.id}`,
      JSON.stringify({ ...record, schemaVersion: 99 }),
    );
    expect(store.load(record.id)).toEqual({ status: 'unreadable', reason: 'newer-version' });
  });

  it('does not open a record for an unknown game, and does not change it (Unknown game)', () => {
    const storage = new MemoryStorage();
    const record = storeWith(storage, [counterGame]).create(counterGame, ['Ann', 'Bob']);
    const before = storage.getItem(`scorecard:game:${record.id}`);
    expect(storeWith(storage, []).load(record.id)).toEqual({
      status: 'unreadable',
      reason: 'unknown-game',
    });
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
  });

  it.each([
    ['not JSON', '{oops'],
    ['not an object', '42'],
    ['wrong app', JSON.stringify({ app: 'other' })],
    [
      'missing players',
      JSON.stringify({
        app: 'scorecard',
        schemaVersion: 1,
        id: 'x',
        game: 'counter',
        gameVersion: 1,
        createdAt: 'a',
        updatedAt: 'a',
        finished: false,
        state: {},
      }),
    ],
  ])('does not open an invalid record (%s)', (_label, raw) => {
    const { storage, store } = setup();
    storage.setItem('scorecard:game:x', raw);
    expect(store.load('x')).toEqual({ status: 'unreadable', reason: 'invalid' });
    expect(storage.getItem('scorecard:game:x')).toBe(raw);
  });

  it('does not open a record whose id does not match its key', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    storage.setItem('scorecard:game:other', storage.getItem(`scorecard:game:${record.id}`)!);
    expect(store.load('other')).toEqual({ status: 'unreadable', reason: 'invalid' });
  });

  it('does not open a record when a migration step is missing', () => {
    const storage = new MemoryStorage();
    const old = storeWith(storage, [counterGame]).create(counterGame, ['Ann', 'Bob']);
    const before = storage.getItem(`scorecard:game:${old.id}`);
    const noMigration = defineGame({ ...v2Module(), migrations: {} });
    expect(storeWith(storage, [noMigration]).load(old.id)).toEqual({
      status: 'unreadable',
      reason: 'invalid',
    });
    expect(storage.getItem(`scorecard:game:${old.id}`)).toBe(before);
  });

  function v2Module(): GameModule<CounterState, CounterAction> {
    return { ...counterModule, version: 2 };
  }
});

describe('record store: save errors', () => {
  it('raises a clear error when storage cannot be written', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    storage.failWrites = true;
    expect(() => store.save(record)).toThrow(SaveError);
    expect(() => store.save(record)).toThrow(/could not save/i);
  });
});

describe('record store: load for one game', () => {
  it('reports a record of another game as missing and does not change it', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    const before = storage.getItem(`scorecard:game:${record.id}`);
    expect(store.load(record.id, { game: 'qwixx' })).toEqual({ status: 'missing' });
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
    expect(store.load(record.id, { game: 'counter' }).status).toBe('ok');
  });
});

describe('record store: states the game cannot read', () => {
  function storeBadState(storage: MemoryStorage, state: unknown = {}) {
    const store = createRecordStore({ storage, games: [counterGame] });
    const record = store.create(counterGame, ['Ann', 'Bob']);
    storage.setItem(`scorecard:game:${record.id}`, JSON.stringify({ ...record, state }));
    return { store, record };
  }

  it('repairs the index without running into the bad state', () => {
    const storage = new MemoryStorage();
    const { store, record } = storeBadState(storage);
    storage.setItem('scorecard:index', '[]');
    expect(() => store.repair()).not.toThrow();
    expect(store.list()).toEqual([expect.objectContaining({ id: record.id, finished: false })]);
  });

  it('reports the record as unreadable and does not change it', () => {
    const storage = new MemoryStorage();
    const { store, record } = storeBadState(storage, { counts: null });
    const before = storage.getItem(`scorecard:game:${record.id}`);
    expect(store.load(record.id)).toEqual({ status: 'unreadable', reason: 'invalid' });
    expect(store.load(record.id, { game: 'counter' })).toEqual({
      status: 'unreadable',
      reason: 'invalid',
    });
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
  });

  it('does not save a migration whose output the game cannot read (Migration gives a state the game cannot read)', () => {
    const storage = new MemoryStorage();
    const old = createRecordStore({ storage, games: [counterGame] }).create(counterGame, [
      'Ann',
      'Bob',
    ]);
    const before = storage.getItem(`scorecard:game:${old.id}`);
    const broken = defineGame<CounterState, CounterAction>({
      ...counterModule,
      version: 2,
      migrations: { 1: () => ({ wrong: true }) },
    });
    const store = createRecordStore({ storage, games: [broken] });
    expect(store.load(old.id)).toEqual({ status: 'unreadable', reason: 'invalid' });
    expect(storage.getItem(`scorecard:game:${old.id}`)).toBe(before);
  });
});

describe('record store: load for one game, corrupt data', () => {
  it.each([
    ['not JSON', '{not json'],
    ['no game field', JSON.stringify({ app: 'scorecard' })],
  ])('reports %s as unreadable, not missing', (_label, raw) => {
    const { storage, store } = setup();
    storage.setItem('scorecard:game:x', raw);
    expect(store.load('x', { game: 'counter' })).toEqual({
      status: 'unreadable',
      reason: 'invalid',
    });
  });
});

describe('record store: read-only load', () => {
  it('migrates in memory without writing when persist is false', () => {
    const storage = new MemoryStorage();
    const old = createRecordStore({ storage, games: [counterGame] }).create(counterGame, [
      'Ann',
      'Bob',
    ]);
    const before = storage.getItem(`scorecard:game:${old.id}`);
    const v2 = defineGame<CounterState, CounterAction>({
      ...counterModule,
      version: 2,
      migrations: { 1: (state) => state },
    });
    const result = createRecordStore({ storage, games: [v2] }).load(old.id, { persist: false });
    expect(result.status).toBe('ok');
    if (result.status === 'ok') expect(result.record.gameVersion).toBe(2);
    expect(storage.getItem(`scorecard:game:${old.id}`)).toBe(before);
  });
});

describe('record store: index write failures', () => {
  function failIndexWrites(storage: MemoryStorage) {
    const set = storage.setItem.bind(storage);
    storage.setItem = (key: string, value: string) => {
      if (key === 'scorecard:index') throw new DOMException('full', 'QuotaExceededError');
      set(key, value);
    };
  }

  it('saves the record even when the index cannot be written', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    failIndexWrites(storage);
    const saved = store.save({ ...record, state: { counts: [1, 0] } });
    expect(JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!)).toEqual(saved);
  });

  it('removes the record even when the index cannot be written', () => {
    const { storage, store } = setup();
    const record = store.create(counterGame, ['Ann', 'Bob']);
    failIndexWrites(storage);
    expect(() => store.remove(record.id)).not.toThrow();
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBeNull();
  });
});

describe('record store: changes from another tab', () => {
  it('refuses to save over a record that changed since it was loaded', () => {
    const storage = new MemoryStorage();
    const tabA = createRecordStore({ storage, games: [counterGame] });
    const tabB = createRecordStore({ storage, games: [counterGame] });
    const record = tabA.create(counterGame, ['Ann', 'Bob']);
    const inB = tabB.load(record.id);
    if (inB.status !== 'ok') throw new Error('expected ok');
    const fromA = tabA.save({ ...record, state: { counts: [1, 0] } });
    expect(() => tabB.save({ ...inB.record, state: { counts: [0, 1] } })).toThrow(ConflictError);
    expect(JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!)).toEqual(fromA);
  });

  it('refuses to save a record that was deleted in another tab', () => {
    const storage = new MemoryStorage();
    const store = createRecordStore({ storage, games: [counterGame] });
    const record = store.create(counterGame, ['Ann', 'Bob']);
    store.remove(record.id);
    expect(() => store.save(record)).toThrow(ConflictError);
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBeNull();
  });

  it('a conflict is a save error with its own message', () => {
    expect(new ConflictError()).toBeInstanceOf(SaveError);
    expect(new ConflictError().message).toMatch(/another tab/i);
  });
});

describe('record store: module state check', () => {
  it('does not open a record whose state fails the module isState check (State check rejects a state)', () => {
    const storage = new MemoryStorage();
    const strict = defineGame<CounterState, CounterAction>({
      ...counterModule,
      isState: (state): state is CounterState =>
        typeof state === 'object' &&
        state !== null &&
        'counts' in state &&
        Array.isArray(state.counts) &&
        state.counts.every((count) => typeof count === 'number'),
    });
    const store = createRecordStore({ storage, games: [strict] });
    const record = store.create(strict, ['Ann', 'Bob']);
    expect(store.load(record.id).status).toBe('ok');
    // score and result accept this state; only isState rejects it.
    storage.setItem(
      `scorecard:game:${record.id}`,
      JSON.stringify({ ...record, state: { counts: ['a', 'b'] } }),
    );
    expect(store.load(record.id)).toEqual({ status: 'unreadable', reason: 'invalid' });
  });
});

describe('record store: undo history', () => {
  function setupUndo() {
    const storage = new MemoryStorage();
    const session = new MemoryStorage();
    const make = () => createRecordStore({ storage, session, games: [counterGame] });
    const record = make().create(counterGame, ['Ann', 'Bob']);
    const states = [{ counts: [0, 0] }, { counts: [1, 0] }];
    return { storage, session, make, record, states };
  }

  it('gives back the history of the same record, and keeps it out of the record (Reload keeps undo)', () => {
    const { storage, make, record, states } = setupUndo();
    const before = storage.getItem(`scorecard:game:${record.id}`);
    make().saveUndo(record, states);
    expect(make().loadUndo(record)).toEqual(states);
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
    expect(storage.length).toBe(2);
  });

  it('drops the history when the record changed since (Undo history out of date)', () => {
    const { make, record, states } = setupUndo();
    make().saveUndo(record, states);
    expect(make().loadUndo({ ...record, updatedAt: '2027-01-01T00:00:00.000Z' })).toEqual([]);
    expect(make().loadUndo({ ...record, gameVersion: 2 })).toEqual([]);
  });

  it.each([
    ['not JSON', '{'],
    ['not an object', '[]'],
    ['no list of states', '{"states":1}'],
  ])('ignores a stored history that is %s', (_, raw) => {
    const { session, make, record, states } = setupUndo();
    make().saveUndo(record, states);
    session.setItem(session.key(0)!, raw);
    expect(make().loadUndo(record)).toEqual([]);
  });

  it('ignores states the game cannot read', () => {
    const { make, record } = setupUndo();
    make().saveUndo(record, [{ counts: null }]);
    expect(make().loadUndo(record)).toEqual([]);
  });

  it('is removed with the game', () => {
    const { session, make, record, states } = setupUndo();
    make().saveUndo(record, states);
    make().remove(record.id);
    expect(session.length).toBe(0);
  });

  it('works without session storage, and when it is full', () => {
    const { storage, session, make, record, states } = setupUndo();
    session.failWrites = true;
    expect(() => make().saveUndo(record, states)).not.toThrow();
    expect(make().loadUndo(record)).toEqual([]);
    const store = createRecordStore({ storage, games: [counterGame] });
    store.saveUndo(record, states);
    expect(store.loadUndo(record)).toEqual([]);
  });
});
