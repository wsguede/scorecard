import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { createRecordStore } from '../../core/records/store';
import { counterGame, themedGame } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { currentUrl, renderApp } from '../../test/renderApp';

const topBar = () => screen.getByRole('banner');
const backLink = () => within(topBar()).getByRole('link', { name: /^Back to / });

describe('GamePage setup', () => {
  it('shows the new-game setup at /<game>', () => {
    renderApp('/counter');
    expect(screen.getByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('saves the game on start and opens it (Game saved on start)', async () => {
    const { store } = renderApp('/counter');
    const [a, b] = screen.getAllByRole('textbox', { name: /^Player \d+$/ });
    fireEvent.input(a!, { target: { value: 'Ann' } });
    fireEvent.input(b!, { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    const [saved] = store.list();
    expect(saved).toMatchObject({ game: 'counter', players: ['Ann', 'Bob'] });
    await waitFor(() => expect(currentUrl()).toBe(`/counter?id=${saved!.id}`));
  });
});

describe('GamePage after New game', () => {
  const values = () =>
    screen.getAllByRole('textbox').map((field) => (field as HTMLInputElement).value);

  it('fills in the players of the earlier game, also after a reload (New game with the same players)', () => {
    const storage = new MemoryStorage();
    const { id } = createRecordStore({ storage, games: [counterGame] }).create(counterGame, [
      'Ann',
      'Bob',
      'Cy',
    ]);
    renderApp(`/counter?from=${id}`, { storage });
    expect(screen.getByRole('heading', { name: 'New game' })).toBeInTheDocument();
    expect(values()).toEqual(['Ann', 'Bob', 'Cy']);
  });

  it('shows an empty setup when the earlier game is gone (Earlier game deleted)', () => {
    renderApp('/counter?from=missing');
    expect(values()).toEqual(['', '']);
  });
});

describe('GamePage from one game straight to another', () => {
  /** Browser back or forward to `url`: the page changes with no click in the app. */
  const goTo = (url: string) => {
    window.history.pushState(null, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  it('starts a fresh setup and collapses the saved games (Collapsed again after leaving)', async () => {
    const storage = new MemoryStorage();
    const games = [counterGame, themedGame];
    const store = createRecordStore({ storage, games });
    for (const game of games) store.create(game, ['Ann', 'Bob']);
    renderApp('/counter', { storage, games });
    fireEvent.input(screen.getByRole('textbox', { name: 'Player 1' }), {
      target: { value: 'Cy' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));
    fireEvent.click(screen.getByRole('button', { name: /^Saved games/ }));

    goTo('/themed');
    await screen.findByRole('heading', { level: 1, name: 'Themed' });
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
    expect(screen.getByRole('textbox', { name: 'Player 1' })).toHaveValue('');
    expect(screen.getByRole('button', { name: /^Saved games/ })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('looks up the game again when only the game in the address changes (Id belongs to another game)', async () => {
    const storage = new MemoryStorage();
    const games = [counterGame, themedGame];
    const record = createRecordStore({ storage, games }).create(counterGame, ['Ann', 'Bob']);
    renderApp(`/counter?id=${record.id}`, { storage, games });
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
    goTo(`/themed?id=${record.id}`);
    expect(await screen.findByRole('heading', { name: 'Game not found' })).toBeInTheDocument();
  });
});

describe('GamePage top bar', () => {
  it('shows the game name and a back control (Game page bar)', () => {
    renderApp('/counter');
    expect(within(topBar()).getByRole('heading', { level: 1 })).toHaveTextContent('Counter');
    expect(backLink()).toHaveAccessibleName('Back to home');
  });

  it('goes to the home page from a game page (From a game page)', async () => {
    renderApp('/counter');
    fireEvent.click(backLink());
    await waitFor(() => expect(currentUrl()).toBe('/'));
    expect(within(topBar()).getByRole('heading', { level: 1 })).toHaveTextContent('Scorecard');
  });
});
