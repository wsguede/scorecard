import { cleanup, fireEvent, screen, waitFor } from '@testing-library/preact';
import { defineGame } from '../../games/types';
import { counterGame, counterModule, tallyGame } from '../../test/counterGame';
import type { CounterAction, CounterState } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { currentUrl, renderApp } from '../../test/renderApp';
import { createRecordStore } from '../records/store';

function seed(players = ['Ann', 'Bob'], game = counterGame) {
  const storage = new MemoryStorage();
  const store = createRecordStore({ storage, games: [counterGame, tallyGame] });
  const record = store.create(game, players);
  return { storage, record };
}

const addFor = (player: number) =>
  fireEvent.click(screen.getByRole('button', { name: `Add for player ${player}` }));
const undoButton = () => screen.getByRole('button', { name: 'Undo' });

describe('GameView', () => {
  afterEach(() => vi.restoreAllMocks());

  it('opens a game by its address with the board and saved state', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.getAllByText(/^Count /).map((el) => el.textContent)).toEqual([
      'Count 1',
      'Count 0',
    ]);
    expect(screen.queryByRole('heading', { name: 'New game' })).not.toBeInTheDocument();
  });

  it('shows not found for an unknown id and offers the game page (Id not found)', () => {
    renderApp('/counter?id=missing');
    expect(screen.getByRole('heading', { name: 'Game not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Counter' })).toHaveAttribute('href', '/counter');
  });

  it('shows not found for an id of another game and leaves it unchanged (Id belongs to another game)', () => {
    const { storage, record } = seed();
    const before = storage.getItem(`scorecard:game:${record.id}`);
    renderApp(`/tally?id=${record.id}`, { storage });
    expect(screen.getByRole('heading', { name: 'Game not found' })).toBeInTheDocument();
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
  });

  it('shows that a newer record cannot be opened', () => {
    const { storage, record } = seed();
    storage.setItem(`scorecard:game:${record.id}`, JSON.stringify({ ...record, gameVersion: 9 }));
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.getByText(/saved by a newer version of the app/i)).toBeInTheDocument();
  });

  it('undoes, and undo is not available after a reload (Reload clears undo)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(undoButton()).toBeDisabled();
    addFor(1);
    expect(undoButton()).toBeEnabled();
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(undoButton()).toBeDisabled();
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 1');
  });

  it('undo restores the previous state', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    fireEvent.click(undoButton());
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 0');
    expect(undoButton()).toBeDisabled();
  });

  it('shows the winner when the module reports a result, and undo reverses it (Finished by result)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.getByText('In progress')).toBeInTheDocument();
    addFor(2);
    addFor(2);
    addFor(2);
    expect(screen.getByText('Finished')).toBeInTheDocument();
    expect(screen.getByText('Winner: Bob')).toBeInTheDocument();
    fireEvent.click(undoButton());
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.queryByText(/Winner/)).not.toBeInTheDocument();
  });

  it('marks finished and in progress again (Mark and unmark)', () => {
    const { storage, record } = seed(['Solo'], tallyGame);
    const { store } = renderApp(`/tally?id=${record.id}`, { storage });
    fireEvent.click(screen.getByRole('button', { name: 'Mark finished' }));
    expect(screen.getByText('Finished')).toBeInTheDocument();
    expect(store.list()[0]?.finished).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Mark in progress' }));
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(store.list()[0]?.finished).toBe(false);
  });

  it('deletes after confirming and shows the game page (Delete from the game page)', async () => {
    const { storage, record } = seed();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp(`/counter?id=${record.id}`, { storage });
    fireEvent.click(screen.getByRole('button', { name: 'Delete game' }));
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBeNull();
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('keeps the game when delete is cancelled (Cancel delete)', () => {
    const { storage, record } = seed();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderApp(`/counter?id=${record.id}`, { storage });
    const before = storage.getItem(`scorecard:game:${record.id}`);
    fireEvent.click(screen.getByRole('button', { name: 'Delete game' }));
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
    expect(currentUrl()).toBe(`/counter?id=${record.id}`);
  });

  it('shows "could not save" and keeps playing when storage fails', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    storage.failWrites = true;
    addFor(1);
    expect(screen.getByRole('alert')).toHaveTextContent(/could not save/i);
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 1');
  });

  it.each([
    ['corrupt data', '{not json'],
    ['a state the game cannot read', null],
  ])(
    'shows that a record with %s cannot be opened (Corrupt record at its address, State the game cannot read)',
    (_label, raw) => {
      const { storage, record } = seed();
      const value = raw ?? JSON.stringify({ ...record, state: { counts: null } });
      storage.setItem(`scorecard:game:${record.id}`, value);
      renderApp(`/counter?id=${record.id}`, { storage });
      expect(screen.getByRole('heading', { name: 'Game cannot be opened' })).toBeInTheDocument();
      expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(value);
    },
  );

  it('hides the mark button while the game has a result (No mark while there is a result)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    addFor(1);
    addFor(1);
    expect(screen.getByText('Finished')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Mark / })).not.toBeInTheDocument();
    fireEvent.click(undoButton());
    expect(screen.getByRole('button', { name: 'Mark finished' })).toBeInTheDocument();
  });

  it('does not overwrite changes made in another tab (Changed in another tab)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    const otherTab = createRecordStore({ storage, games: [counterGame, tallyGame] });
    const fromOtherTab = otherTab.save({ ...record, state: { counts: [0, 2] } });
    addFor(1);
    expect(screen.getByRole('alert')).toHaveTextContent(/another tab/i);
    expect(JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!)).toEqual(fromOtherTab);
  });

  it('shows that the game cannot be shown when the board fails (Board cannot show the state)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const throwing = defineGame<CounterState, CounterAction>({
      ...counterModule,
      Board: () => {
        throw new Error('board bug');
      },
    });
    const storage = new MemoryStorage();
    const store = createRecordStore({ storage, games: [throwing] });
    const record = store.create(throwing, ['Ann', 'Bob']);
    renderApp(`/counter?id=${record.id}`, { storage, games: [throwing] });
    expect(screen.getByRole('heading', { name: 'Game cannot be shown' })).toBeInTheDocument();
    // Nothing to undo yet: point to Delete instead.
    expect(screen.queryByText(/undo the last step/i)).not.toBeInTheDocument();
    expect(screen.getByText(/delete it below/i)).toBeInTheDocument();
    expect(screen.queryByText(/saved data is not valid/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
  });

  it('shows the board again after Undo (Undo after a board failure)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const failsAtOne = defineGame<CounterState, CounterAction>({
      ...counterModule,
      Board: (props) => {
        if (props.state.counts[0] === 1) throw new Error('board bug');
        const Base = counterModule.Board;
        return <Base {...props} />;
      },
    });
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games: [failsAtOne] }).create(failsAtOne, [
      'Ann',
      'Bob',
    ]);
    renderApp(`/counter?id=${record.id}`, { storage, games: [failsAtOne] });
    addFor(1);
    expect(screen.getByRole('heading', { name: 'Game cannot be shown' })).toBeInTheDocument();
    expect(screen.getByText(/undo the last step/i)).toBeInTheDocument();
    fireEvent.click(undoButton());
    expect(screen.queryByRole('heading', { name: 'Game cannot be shown' })).not.toBeInTheDocument();
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 0');
  });

  it('keeps Undo working when the result function fails (Undo after a board failure)', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const resultFailsAtOne = defineGame<CounterState, CounterAction>({
      ...counterModule,
      result: (state) => {
        if (state.counts[0] === 1) throw new Error('result bug');
        return counterModule.result!(state);
      },
    });
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games: [resultFailsAtOne] }).create(
      resultFailsAtOne,
      ['Ann', 'Bob'],
    );
    renderApp(`/counter?id=${record.id}`, { storage, games: [resultFailsAtOne] });
    addFor(1);
    expect(screen.getByRole('heading', { name: 'Game cannot be shown' })).toBeInTheDocument();
    fireEvent.click(undoButton());
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 0');
  });

  it('draws no frame around the game controls', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    const group = undoButton().closest('fieldset')!;
    expect(group).toHaveStyle({ borderWidth: '0px', padding: '0px', margin: '0px' });
  });

  it('stops accepting actions after a change in another tab and offers Reload (Changed in another tab)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    createRecordStore({ storage, games: [counterGame, tallyGame] }).save(
      JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!),
    );
    addFor(2);
    expect(screen.getByRole('alert')).toHaveTextContent(/another tab/i);
    expect(screen.getByRole('button', { name: 'Add for player 1' })).toBeDisabled();
    expect(undoButton()).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Mark finished' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });
});
