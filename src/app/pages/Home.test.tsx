import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { createRecordStore } from '../../core/records/store';
import type { GameRecord } from '../../core/records/types';
import { counterGame, GREEN_THEME, tallyGame, themedGame, themeOf } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { currentUrl, renderApp } from '../../test/renderApp';

const HOUR = 3_600_000;

/** Saves games (tally: no result, so never finished by score) and returns a clock `hours` after the last save. */
function seedGames(...counts: number[][]) {
  const storage = new MemoryStorage();
  let time = Date.parse('2026-03-01T12:00:00.000Z');
  const store = createRecordStore({
    storage,
    games: [counterGame, tallyGame],
    now: () => new Date((time += HOUR)),
  });
  const records: GameRecord[] = counts.map((state) => {
    const record = store.create(tallyGame, ['Ann', 'Bob']);
    return store.save({ ...record, state: { counts: state } });
  });
  const after = (hours: number) => () => new Date(time + hours * HOUR);
  return { storage, records, after };
}

const continueCards = () => screen.queryAllByRole('link', { name: /^Continue/ });

const topBar = () => screen.getByRole('banner');

describe('Home', () => {
  afterEach(() => vi.restoreAllMocks());

  it('lists every registered game with a link to its page', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: 'Counter' })).toHaveAttribute('href', '/counter');
    expect(screen.getByRole('link', { name: 'Tally' })).toHaveAttribute('href', '/tally');
  });

  it('opens the game page with its setup (Start from the home page)', async () => {
    renderApp('/');
    fireEvent.click(screen.getByRole('link', { name: 'Counter' }));
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    expect(await screen.findByRole('heading', { name: 'New game' })).toBeInTheDocument();
  });

  it('shows the app name in the top bar with no back control (Home page bar)', () => {
    renderApp('/');
    expect(within(topBar()).getByRole('heading', { level: 1 })).toHaveTextContent('Scorecard');
    expect(within(topBar()).queryByRole('link', { name: /^Back/ })).not.toBeInTheDocument();
  });

  describe('Continue card', () => {
    it('shows the recent game with its players and scores, and opens it (Recent unfinished game)', async () => {
      const { storage, records, after } = seedGames([1500, 900]);
      renderApp('/', { storage, now: after(2) });
      const [card, ...rest] = continueCards();
      expect(rest).toHaveLength(0);
      expect(card).toHaveTextContent('Tally');
      expect(card).toHaveTextContent(/Ann\s*1,500/);
      expect(card).toHaveTextContent(/Bob\s*900/);
      fireEvent.click(card!);
      await waitFor(() => expect(currentUrl()).toBe(`/tally?id=${records[0]!.id}`));
    });

    it('shows one card, for the newest game (Only the newest)', () => {
      const { storage, records, after } = seedGames([1, 0], [2, 0]);
      renderApp('/', { storage, now: after(1) });
      expect(continueCards()).toHaveLength(1);
      expect(continueCards()[0]).toHaveAttribute('href', `/tally?id=${records[1]!.id}`);
    });

    it('shows no card without a recent unfinished game (Older than 72 hours)', () => {
      const { storage, after } = seedGames([1, 0]);
      renderApp('/', { storage, now: after(73) });
      expect(continueCards()).toHaveLength(0);
      expect(screen.queryByText(/^Continue/)).not.toBeInTheDocument();
    });

    it('removes the card when its game is deleted from the saved games (Continue card after a delete)', () => {
      const { storage, after } = seedGames([1, 0]);
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      renderApp('/', { storage, now: after(1) });
      expect(continueCards()).toHaveLength(1);
      fireEvent.click(screen.getByRole('button', { name: /^Saved games/ }));
      fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
      expect(continueCards()).toHaveLength(0);
    });

    it('shows no card on a game page (Not on a game page)', () => {
      const { storage, after } = seedGames([1, 0]);
      renderApp('/tally', { storage, now: after(1) });
      expect(continueCards()).toHaveLength(0);
    });
  });

  describe('game tiles', () => {
    const games = [themedGame, counterGame];

    it('themes only the tile of a themed game (Themed tile on the home page)', () => {
      const { container } = renderApp('/', { games });
      const tile = screen.getByRole('link', { name: 'Themed' });
      expect(themeOf(tile)).toEqual(GREEN_THEME);
      const themed = container.querySelectorAll('[style*="--surface"]');
      expect(themed).toHaveLength(1);
      expect(themed[0]).toBe(tile);
      expect(screen.getByRole('link', { name: 'Counter' })).not.toHaveAttribute('style');
    });

    it('shows the art in the tile, hidden from screen readers (Art in the tile and the setup header)', () => {
      renderApp('/', { games });
      const tile = screen.getByRole('link', { name: 'Themed' });
      const art = within(tile).getByTestId('art');
      expect(art.closest('[aria-hidden="true"]')).not.toBeNull();
    });

    it('shows the first letter without art (Module without art)', () => {
      renderApp('/', { games });
      const tile = screen.getByRole('link', { name: 'Counter' });
      expect(within(tile).getByText('C')).toHaveAttribute('aria-hidden', 'true');
      expect(within(tile).queryByTestId('art')).not.toBeInTheDocument();
    });

    it('shows the art in the setup header, hidden from screen readers (Art in the tile and the setup header)', () => {
      renderApp('/themed', { games });
      const art = screen.getByTestId('art');
      expect(art.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(art.closest('form')).toContainElement(
        screen.getByRole('heading', { name: 'New game' }),
      );
    });
  });

  describe('themed parts of one game', () => {
    const games = [themedGame, counterGame];

    /** One themed and one plain game, the themed one newer, and a clock an hour later. */
    function seedMixed() {
      const storage = new MemoryStorage();
      let time = Date.parse('2026-03-01T12:00:00.000Z');
      const store = createRecordStore({ storage, games, now: () => new Date((time += HOUR)) });
      store.create(counterGame, ['Cy', 'Di']);
      store.create(themedGame, ['Ann', 'Bob']);
      return { storage, now: () => new Date(time + HOUR) };
    }

    it('themes the Continue card by its game (Themed Continue card)', () => {
      const { storage, now } = seedMixed();
      renderApp('/', { storage, games, now });
      const [card] = continueCards();
      expect(card).toHaveTextContent('Themed');
      expect(themeOf(card!)).toEqual(GREEN_THEME);
    });

    it('keeps the Continue card neutral for a game without a theme', () => {
      const { storage, after } = seedGames([1, 0]);
      renderApp('/', { storage, now: after(1) });
      expect(continueCards()[0]).not.toHaveAttribute('style');
    });

    it('themes each saved games entry by its game (Themed saved games entries)', () => {
      const { storage, now } = seedMixed();
      renderApp('/', { storage, games, now });
      fireEvent.click(screen.getByRole('button', { name: /^Saved games/ }));
      const list = screen.getByRole('list', { name: 'Saved games' });
      const [themedEntry, plainEntry] = within(list)
        .getAllByRole('listitem')
        .filter((li) => li.parentElement === list);
      expect(themedEntry).toHaveTextContent('Themed');
      expect(themeOf(themedEntry!)).toEqual(GREEN_THEME);
      expect(plainEntry).toHaveTextContent('Counter');
      expect(plainEntry).not.toHaveAttribute('style');
    });
  });
});
