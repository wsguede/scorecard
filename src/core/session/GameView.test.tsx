import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { defineGame } from '../../games/types';
import {
  counterGame,
  counterModule,
  GREEN_THEME,
  tallyGame,
  themedGame,
  themeOf,
} from '../../test/counterGame';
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
const openMenu = () =>
  fireEvent.click(within(screen.getByRole('banner')).getByText('Game menu', { exact: true }));
const deleteButton = () => screen.getByRole('button', { name: 'Delete game' });
const backToGame = () =>
  within(screen.getByRole('banner')).getByRole('link', { name: 'Back to Counter' });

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

  it('undoes the last action after a reload (Reload keeps undo)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(undoButton()).toBeDisabled();
    addFor(1);
    addFor(2);
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(undoButton()).toBeEnabled();
    fireEvent.click(undoButton());
    fireEvent.click(undoButton());
    expect(screen.getAllByText(/^Count /).map((el) => el.textContent)).toEqual([
      'Count 0',
      'Count 0',
    ]);
    expect(undoButton()).toBeDisabled();
  });

  it('reopens a game finished by its result after a reload (Undo a result after a reload)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    [1, 1, 1].forEach(addFor);
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.getByText('Winner: Ann')).toBeInTheDocument();
    fireEvent.click(undoButton());
    expect(screen.getByText('In progress')).toBeInTheDocument();
    addFor(2);
    expect(screen.getAllByText(/^Count /)[1]).toHaveTextContent('Count 1');
  });

  it('starts with no undo in a new tab (New tab starts without undo)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    cleanup();
    window.sessionStorage.clear();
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

  it('locks the scores of a game marked finished, also after a reload (Finished game is locked) (Locked after a reload)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    expect(screen.queryByText(/scores are locked/i)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Mark finished' }));
    const expectLocked = () => {
      expect(screen.getByText(/scores are locked/i)).toHaveTextContent(
        /mark the game in progress to change them/i,
      );
      expect(screen.getByRole('button', { name: 'Add for player 1' })).toBeDisabled();
      expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 1');
    };
    expectLocked();
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    expectLocked();
  });

  it.each([
    [
      'marked finished',
      () => fireEvent.click(screen.getByRole('button', { name: 'Mark finished' })),
    ],
    ['finished by its result', () => [1, 1, 1].forEach(addFor)],
  ])(
    'offers a new game with the same players when %s (New game with the same players) (New game only when finished)',
    async (_, finish) => {
      const { storage, record } = seed(['Ann', 'Bob', 'Cy']);
      const { store } = renderApp(`/counter?id=${record.id}`, { storage });
      expect(screen.queryByRole('button', { name: 'New game' })).not.toBeInTheDocument();
      finish();
      const saved = storage.getItem(`scorecard:game:${record.id}`);
      // The only highlighted control: it is the likely next step.
      expect(screen.getAllByRole('button').filter((b) => b.matches('.primary'))).toEqual([
        screen.getByRole('button', { name: 'New game' }),
      ]);
      fireEvent.click(screen.getByRole('button', { name: 'New game' }));
      expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
      expect(
        screen.getAllByRole('textbox').map((field) => (field as HTMLInputElement).value),
      ).toEqual(['Ann', 'Bob', 'Cy']);
      // The finished game stays as it was, and no new one exists before Start.
      expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(saved);
      expect(store.list()).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: 'Start' }));
      await waitFor(() => expect(store.list()).toHaveLength(2));
    },
  );

  it('can still leave and delete a locked game (Finished game is locked)', async () => {
    const { storage, record } = seed();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp(`/counter?id=${record.id}`, { storage });
    fireEvent.click(screen.getByRole('button', { name: 'Mark finished' }));
    fireEvent.click(backToGame());
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.getByText(/scores are locked/i)).toBeInTheDocument();
    openMenu();
    fireEvent.click(deleteButton());
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBeNull();
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
  });

  it('reopens a game marked finished with Undo, also after a reload (Undo the finished mark)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    fireEvent.click(screen.getByRole('button', { name: 'Mark finished' }));
    expect(undoButton()).toBeEnabled();
    cleanup();
    renderApp(`/counter?id=${record.id}`, { storage });
    fireEvent.click(undoButton());
    expect(screen.getByText('In progress')).toBeInTheDocument();
    expect(screen.queryByText(/scores are locked/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 1');
    fireEvent.click(undoButton());
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 0');
  });

  it('unlocks the scores when marked in progress (Unlock)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    addFor(1);
    fireEvent.click(screen.getByRole('button', { name: 'Mark finished' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mark in progress' }));
    expect(screen.queryByText(/scores are locked/i)).not.toBeInTheDocument();
    expect(undoButton()).toBeEnabled();
    addFor(1);
    expect(screen.getAllByText(/^Count /)[0]).toHaveTextContent('Count 2');
  });

  it('deletes from the top bar menu after confirming and shows the game page (Delete from the game page)', async () => {
    const { storage, record } = seed();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp(`/counter?id=${record.id}`, { storage });
    openMenu();
    fireEvent.click(deleteButton());
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBeNull();
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('keeps the game when delete is cancelled (Cancel delete)', () => {
    const { storage, record } = seed();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderApp(`/counter?id=${record.id}`, { storage });
    const before = storage.getItem(`scorecard:game:${record.id}`);
    openMenu();
    fireEvent.click(deleteButton());
    expect(storage.getItem(`scorecard:game:${record.id}`)).toBe(before);
    expect(currentUrl()).toBe(`/counter?id=${record.id}`);
    expect(screen.getAllByText(/^Count /)).toHaveLength(2);
  });

  it('shows no Delete control until the menu is opened (Delete is not beside the board)', () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
    openMenu();
    expect(
      within(screen.getByRole('banner')).getByRole('button', { name: 'Delete game' }),
    ).toBeVisible();
  });

  it('goes up to the game page from a bookmarked game (From an open game)', async () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(within(screen.getByRole('banner')).getByRole('heading', { level: 1 })).toHaveTextContent(
      'Counter',
    );
    fireEvent.click(backToGame());
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('goes up to the game page from a game that cannot be opened (Back from a game that cannot be opened)', async () => {
    const { storage, record } = seed();
    storage.setItem(`scorecard:game:${record.id}`, '{not json');
    renderApp(`/counter?id=${record.id}`, { storage });
    expect(screen.getByRole('heading', { name: 'Game cannot be opened' })).toBeInTheDocument();
    fireEvent.click(backToGame());
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
  });

  it('goes up to the game page from a missing game', async () => {
    renderApp('/counter?id=missing');
    fireEvent.click(backToGame());
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
  });

  it('goes up to the game page after a change in another tab (Back after a change in another tab)', async () => {
    const { storage, record } = seed();
    renderApp(`/counter?id=${record.id}`, { storage });
    createRecordStore({ storage, games: [counterGame, tallyGame] }).save({
      ...record,
      state: { counts: [0, 2] },
    });
    addFor(1);
    expect(screen.getByRole('button', { name: 'Add for player 1' })).toBeDisabled();
    fireEvent.click(backToGame());
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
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

  it('shows that the game cannot be shown when the board fails (Board cannot show the state) (Delete when the game cannot be shown)', () => {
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
    expect(screen.getByText(/delete it from the game menu/i)).toBeInTheDocument();
    expect(screen.queryByText(/saved data is not valid/i)).not.toBeInTheDocument();
    expect(backToGame()).toHaveAttribute('href', '/counter');
    openMenu();
    expect(deleteButton()).toBeEnabled();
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

describe('game theme (Optional theme)', () => {
  const games = [themedGame, counterGame];

  function open(game = themedGame) {
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games }).create(game, ['Ann', 'Bob']);
    return renderApp(`/${game.id}?id=${record.id}`, { storage, games });
  }

  it('sets the theme on the whole open game, top bar and Undo included (Theme covers the open game)', () => {
    const { container } = open();
    const wrapper = container.querySelector('[data-game="themed"]');
    expect(themeOf(wrapper)).toEqual(GREEN_THEME);
    expect(wrapper).toHaveAttribute('data-scheme', 'dark');
    // The selector the neutral-look tests below rely on finds a themed page.
    expect(container.querySelector('[style*="--surface"]')).toBe(wrapper);
    expect(wrapper).toContainElement(screen.getByRole('banner'));
    expect(wrapper).toContainElement(undoButton());
    expect(wrapper).toContainElement(screen.getByRole('button', { name: 'Add for player 1' }));
  });

  it('sets the theme on the game page, setup and saved games included (Theme covers the game page)', () => {
    const storage = new MemoryStorage();
    createRecordStore({ storage, games }).create(themedGame, ['Ann', 'Bob']);
    const { container } = renderApp('/themed', { storage, games });
    const wrapper = container.querySelector('[data-game="themed"]');
    expect(themeOf(wrapper)).toEqual(GREEN_THEME);
    expect(wrapper).toHaveAttribute('data-scheme', 'dark');
    expect(wrapper).toContainElement(screen.getByRole('banner'));
    expect(wrapper).toContainElement(screen.getByRole('heading', { name: 'New game' }));
    expect(wrapper).toContainElement(screen.getByRole('heading', { name: /^Saved games/ }));
  });

  it('themes the footer and the page behind it in an open game (Theme covers the open game)', async () => {
    open();
    const footer = screen.getByRole('contentinfo');
    expect(themeOf(footer.closest('[data-scheme]'))).toEqual(GREEN_THEME);
    // The page itself, so pulling past the top or bottom shows the theme too.
    const root = document.documentElement;
    expect(root).toHaveAttribute('data-scheme', 'dark');
    expect(themeOf(root)).toEqual(GREEN_THEME);
    fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: /^Back/ }));
    const home = await screen.findByRole('link', { name: 'Back to home' });
    // Back on the game page: the open game's cleanup must not remove the page's theme.
    expect(root).toHaveAttribute('data-scheme', 'dark');
    expect(themeOf(root)).toEqual(GREEN_THEME);
    fireEvent.click(home);
    await waitFor(() => expect(currentUrl()).toBe('/'));
    expect(root).not.toHaveAttribute('data-scheme');
    expect(themeOf(root).surface).toBe('');
  });

  it('themes the footer and the page behind it on the game page (Theme covers the game page)', () => {
    renderApp('/themed', { games });
    expect(themeOf(screen.getByRole('contentinfo').closest('[data-scheme]'))).toEqual(GREEN_THEME);
    expect(themeOf(document.documentElement)).toEqual(GREEN_THEME);
  });

  const NEUTRAL_BAR = ['#15181d', '#f6f7f9'];
  /** The two `theme-color` tags of index.html, for the dark and the light setting. */
  function addThemeColorTags() {
    return NEUTRAL_BAR.map((color) => {
      const meta = document.createElement('meta');
      meta.name = 'theme-color';
      meta.content = color;
      document.head.append(meta);
      return meta;
    });
  }
  afterEach(() => {
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.remove();
  });

  it('colors the browser bar with the theme while the game page is open (Theme covers the game page)', () => {
    const metas = addThemeColorTags();
    const { unmount } = renderApp('/themed', { games });
    for (const meta of metas) expect(meta.content).toBe(GREEN_THEME.surface);
    unmount();
    expect(metas.map((meta) => meta.content)).toEqual(NEUTRAL_BAR);
  });

  it('colors the browser bar on the way from home to an open game and back (Theme covers the open game)', async () => {
    const metas = addThemeColorTags();
    const bar = () => metas.map((meta) => meta.content);
    const green = [GREEN_THEME.surface, GREEN_THEME.surface];
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games }).create(themedGame, ['Ann', 'Bob']);
    renderApp('/themed', { storage, games });
    expect(bar()).toEqual(green);
    fireEvent.click(screen.getByRole('button', { name: /^Saved games/ }));
    const saved = screen.getByRole('link', { name: /^Themed ·/ });
    expect(saved).toHaveAttribute('href', `/themed?id=${record.id}`);
    fireEvent.click(saved);
    await screen.findByRole('button', { name: 'Undo' });
    expect(bar()).toEqual(green);
    fireEvent.click(within(screen.getByRole('banner')).getByRole('link', { name: /^Back/ }));
    const home = await screen.findByRole('link', { name: 'Back to home' });
    expect(bar()).toEqual(green);
    fireEvent.click(home);
    await waitFor(() => expect(currentUrl()).toBe('/'));
    expect(bar()).toEqual(NEUTRAL_BAR);
  });

  it('leaves the page neutral after the game page closes', () => {
    const { unmount } = renderApp('/themed', { games });
    unmount();
    expect(document.documentElement).not.toHaveAttribute('data-scheme');
    expect(document.documentElement).not.toHaveAttribute('data-game');
    expect(themeOf(document.documentElement).surface).toBe('');
  });

  it('sets no theme for a module without one (Module without a theme)', () => {
    const { container } = open(counterGame);
    expect(undoButton()).toBeInTheDocument();
    expect(container.querySelector('[style*="--surface"]')).toBeNull();
    expect(container.querySelector('[data-scheme]')).toBeNull();
    expect(document.documentElement).not.toHaveAttribute('data-scheme');
    cleanup();
    const setup = renderApp('/counter', { games });
    expect(setup.container.querySelector('[style*="--surface"]')).toBeNull();
  });

  it('applies the theme when the game cannot be opened', () => {
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games }).create(themedGame, ['Ann', 'Bob']);
    storage.setItem(`scorecard:game:${record.id}`, '{not json');
    const { container } = renderApp(`/themed?id=${record.id}`, { storage, games });
    expect(themeOf(container.querySelector('[data-game="themed"]'))).toEqual(GREEN_THEME);
  });
});
