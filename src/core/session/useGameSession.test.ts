import { act, renderHook } from '@testing-library/preact';
import { counterGame } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { createRecordStore } from '../records/store';
import type { GameRecord } from '../records/types';
import { SaveError } from '../records/types';
import { useGameSession } from './useGameSession';

const inc = (player: number) => ({ type: 'inc', player });

function setup() {
  const storage = new MemoryStorage();
  let time = Date.parse('2026-01-01T00:00:00Z');
  const store = createRecordStore({
    storage,
    games: [counterGame],
    now: () => new Date((time += 1000)),
  });
  const record = store.create(counterGame, ['Ann', 'Bob']);
  const stored = () => JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!) as GameRecord;
  const hook = renderHook(() => useGameSession(store, counterGame, record));
  return { storage, store, record, stored, hook, session: () => hook.result.current };
}

describe('useGameSession', () => {
  it('starts a new game with an empty undo history', () => {
    const { session } = setup();
    expect(session().canUndo).toBe(false);
  });

  it('applies and saves every action at once (Action saved at once)', () => {
    const { session, stored } = setup();
    act(() => session().dispatch(inc(0)));
    expect(session().record.state).toEqual({ counts: [1, 0] });
    expect(stored().state).toEqual({ counts: [1, 0] });
  });

  it('applies several dispatches in a row without losing any', () => {
    const { session, stored } = setup();
    act(() => {
      session().dispatch(inc(0));
      session().dispatch(inc(1));
    });
    expect(stored().state).toEqual({ counts: [1, 1] });
  });

  it('undoes one action and saves (Undo one action)', () => {
    const { session, stored } = setup();
    act(() => session().dispatch(inc(0)));
    act(() => session().undo());
    expect(session().record.state).toEqual({ counts: [0, 0] });
    expect(stored().state).toEqual({ counts: [0, 0] });
  });

  it('undoes several actions back to the opened state (Undo several actions in a row)', () => {
    const { session, record } = setup();
    act(() => session().dispatch(inc(0)));
    act(() => session().dispatch(inc(1)));
    act(() => session().dispatch(inc(0)));
    act(() => session().undo());
    act(() => session().undo());
    act(() => session().undo());
    expect(session().record.state).toEqual(record.state);
    expect(session().canUndo).toBe(false);
  });

  it('adds no undo step for an action that changes nothing', () => {
    const { store, record } = setup();
    const noop = { ...counterGame, reduce: (state: unknown) => state };
    const { result } = renderHook(() => useGameSession(store, noop, record));
    act(() => result.current.dispatch(inc(0)));
    expect(result.current.canUndo).toBe(false);
  });

  it('marks and unmarks finished, saved, outside the undo history (Mark and unmark)', () => {
    const { session, stored, store } = setup();
    act(() => session().setFinished(true));
    expect(stored().finished).toBe(true);
    expect(store.list()[0]?.finished).toBe(true);
    act(() => session().setFinished(false));
    expect(store.list()[0]?.finished).toBe(false);
    // Marking twice added no steps.
    expect(session().canUndo).toBe(false);
  });

  it('keeps the mark when an action is undone (Undo does not change the mark)', () => {
    const { session, stored } = setup();
    act(() => session().dispatch(inc(0)));
    act(() => session().setFinished(true));
    act(() => session().setFinished(false));
    act(() => session().undo());
    expect(stored().state).toEqual({ counts: [0, 0] });
    expect(stored().finished).toBe(false);
    expect(session().finished).toBe(false);
  });

  it('ignores actions while marked finished (Finished game is locked)', () => {
    const { session, stored } = setup();
    act(() => session().dispatch(inc(0)));
    act(() => session().setFinished(true));
    expect(session().locked).toBe(true);
    act(() => session().dispatch(inc(1)));
    expect(session().record.state).toEqual({ counts: [1, 0] });
    expect(stored().state).toEqual({ counts: [1, 0] });
  });

  it('undoes the finished mark first, then the last action (Undo the finished mark)', () => {
    const { session, stored } = setup();
    act(() => session().dispatch(inc(0)));
    act(() => session().setFinished(true));
    expect(session().canUndo).toBe(true);
    act(() => session().undo());
    expect(session().locked).toBe(false);
    expect(stored()).toMatchObject({ finished: false, state: { counts: [1, 0] } });
    act(() => session().undo());
    expect(stored()).toMatchObject({ finished: false, state: { counts: [0, 0] } });
    expect(session().canUndo).toBe(false);
  });

  it('undoes the finished mark without any undo history (Undo the finished mark)', () => {
    const { session } = setup();
    act(() => session().setFinished(true));
    expect(session().canUndo).toBe(true);
    act(() => session().undo());
    expect(session().finished).toBe(false);
    expect(session().canUndo).toBe(false);
  });

  // Older versions of the app could mark a game and then play on to a result.
  it('reopens a game with both a mark and a result in one step', () => {
    const storage = new MemoryStorage();
    const session = new MemoryStorage();
    const store = createRecordStore({ storage, session, games: [counterGame] });
    const created = store.create(counterGame, ['Ann', 'Bob']);
    const record = store.save({ ...created, finished: true, state: { counts: [3, 0] } });
    const bare = renderHook(() => useGameSession(store, counterGame, record));
    // Without a history, removing only the mark would change nothing the user can see.
    expect(bare.result.current.canUndo).toBe(false);
    store.saveUndo(record, [{ counts: [2, 0] }]);
    const hook = renderHook(() => useGameSession(store, counterGame, record));
    act(() => hook.result.current.undo());
    expect(hook.result.current.finished).toBe(false);
    expect(hook.result.current.record.state).toEqual({ counts: [2, 0] });
  });

  it('is finished with a result, and undo reverses it (Undo reverses an automatic finish)', () => {
    const { session, store } = setup();
    act(() => session().dispatch(inc(0)));
    act(() => session().dispatch(inc(0)));
    expect(session().finished).toBe(false);
    act(() => session().dispatch(inc(0)));
    expect(session().finished).toBe(true);
    expect(session().result).toEqual({ winners: [0] });
    expect(store.list()[0]?.finished).toBe(true);
    act(() => session().undo());
    expect(session().finished).toBe(false);
    expect(session().result).toBeNull();
    expect(store.list()[0]?.finished).toBe(false);
  });

  it('keeps the state in memory and reports when saving fails', () => {
    const { session, storage, stored } = setup();
    storage.failWrites = true;
    act(() => session().dispatch(inc(0)));
    expect(session().record.state).toEqual({ counts: [1, 0] });
    expect(session().saveError).toBeInstanceOf(SaveError);
    expect(stored().state).toEqual({ counts: [0, 0] });
    storage.failWrites = false;
    act(() => session().dispatch(inc(0)));
    expect(session().saveError).toBeNull();
    expect(stored().state).toEqual({ counts: [2, 0] });
  });

  // Otherwise the history would belong to a state that was never stored.
  it('keeps the saved undo history in step with the last saved state', () => {
    const storage = new MemoryStorage();
    const session = new MemoryStorage();
    const store = createRecordStore({ storage, session, games: [counterGame] });
    const record = store.create(counterGame, ['Ann', 'Bob']);
    const hook = renderHook(() => useGameSession(store, counterGame, record));
    act(() => hook.result.current.dispatch(inc(0)));
    storage.failWrites = true;
    act(() => hook.result.current.dispatch(inc(1)));
    const saved = JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!) as GameRecord;
    expect(saved.state).toEqual({ counts: [1, 0] });
    expect(store.loadUndo(saved)).toEqual([{ counts: [0, 0] }]);
  });

  it('ignores actions after a change in another tab', () => {
    const { session, store, stored } = setup();
    act(() => session().dispatch(inc(0)));
    store.save(stored());
    act(() => session().dispatch(inc(0)));
    expect(session().conflict).toBe(true);
    const before = session().record;
    act(() => session().dispatch(inc(1)));
    act(() => session().undo());
    act(() => session().setFinished(true));
    expect(session().record).toBe(before);
  });
});
