import { fireEvent, screen, waitFor, within } from '@testing-library/preact';
import { counterGame, tallyGame } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { currentUrl, renderApp } from '../../test/renderApp';
import type { GameEntry } from '../../games/types';
import { createRecordStore } from '../records/store';

const games = [counterGame, tallyGame];

/** Creates records with the given state, `updatedAt` one day apart in the order given. */
function seed(
  ...items: { game?: GameEntry; players?: string[]; state?: unknown; finished?: boolean }[]
) {
  const storage = new MemoryStorage();
  let time = Date.parse('2026-03-01T12:00:00.000Z');
  const store = createRecordStore({ storage, games, now: () => new Date((time += 86_400_000)) });
  const records = items.map(({ game = counterGame, players = ['Ann', 'Bob'], state, finished }) => {
    const record = store.create(game, players);
    return state === undefined && finished === undefined
      ? record
      : store.save({ ...record, state: state ?? record.state, finished: finished ?? false });
  });
  return { storage, records };
}

const toggle = () => screen.getByRole('button', { name: /^Saved games/ });
/** The saved games list, opening its section first. */
const history = () => {
  if (toggle().getAttribute('aria-expanded') === 'false') fireEvent.click(toggle());
  return screen.getByRole('list', { name: 'Saved games' });
};
/** The list without opening it, for the collapsed checks. */
const closedHistory = () => screen.getByRole('list', { name: 'Saved games', hidden: true });
const entries = () =>
  within(history())
    .getAllByRole('listitem')
    .filter((li) => li.parentElement === history());

const toggleSection = () => fireEvent.click(toggle());
const countText = () => toggle().textContent!.replace('Saved games', '');

describe('saved games section', () => {
  it('has a heading that screen readers expose, with the toggle inside it', () => {
    const { storage } = seed({});
    renderApp('/', { storage });
    const heading = screen.getByRole('heading', { level: 2, name: /^Saved games/ });
    expect(heading).toContainElement(toggle());
    expect(heading.closest('summary')).toBeNull();
  });

  it('starts collapsed and shows the count (Collapsed on open)', () => {
    const { storage } = seed({}, {}, {}, {});
    renderApp('/', { storage });
    expect(countText()).toContain('4');
    expect(toggle()).toHaveAttribute('aria-expanded', 'false');
    expect(closedHistory()).not.toBeVisible();
  });

  it('opens and closes when the title is tapped (Open and close)', () => {
    const { storage } = seed({}, {});
    renderApp('/', { storage });
    toggleSection();
    expect(toggle()).toHaveAttribute('aria-expanded', 'true');
    expect(closedHistory()).toBeVisible();
    expect(entries()[0]).toBeVisible();
    toggleSection();
    expect(closedHistory()).not.toBeVisible();
  });

  it('counts only the games of the page (Count on a game page)', () => {
    const { storage } = seed({}, {}, {}, { game: tallyGame, players: ['Solo'] });
    renderApp('/counter', { storage });
    expect(countText()).toContain('3');
    expect(countText()).not.toContain('4');
    expect(closedHistory()).not.toBeVisible();
  });

  it('is collapsed again after leaving the page (Collapsed again after leaving)', async () => {
    const { storage } = seed({});
    renderApp('/', { storage });
    toggleSection();
    expect(closedHistory()).toBeVisible();
    fireEvent.click(screen.getByRole('link', { name: 'Counter' }));
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    fireEvent.click(await screen.findByRole('link', { name: 'Back to home' }));
    await waitFor(() => expect(currentUrl()).toBe('/'));
    expect(closedHistory()).not.toBeVisible();
  });

  it('shows no section without games (No games yet)', () => {
    renderApp('/');
    expect(screen.getByText('No games yet.')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Saved games/ })).not.toBeInTheDocument();
  });
});

describe('HistoryList', () => {
  afterEach(() => vi.restoreAllMocks());

  it('says there are no games yet (No games yet)', () => {
    renderApp('/');
    expect(screen.getByText('No games yet.')).toBeInTheDocument();
  });

  it('lists every game, newest first (All games, newest first)', () => {
    const { storage, records } = seed({ players: ['Old', 'One'] }, { players: ['New', 'One'] });
    renderApp('/', { storage });
    const items = entries();
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('New');
    expect(items[1]).toHaveTextContent('Old');
    expect(within(items[0]!).getByRole('link')).toHaveAttribute(
      'href',
      `/counter?id=${records[1]!.id}`,
    );
  });

  it('lists only games of one type on a game page (Only one type)', () => {
    const { storage } = seed({ players: ['Ann', 'Bob'] }, { game: tallyGame, players: ['Solo'] });
    renderApp('/tally', { storage });
    expect(entries()).toHaveLength(1);
    expect(entries()[0]).toHaveTextContent('Solo');
  });

  it('shows name, date, players, scores, and in progress (In-progress entry)', () => {
    const { storage, records } = seed({ state: { counts: [2, 1] }, players: ['Ann', 'Bob'] });
    renderApp('/', { storage });
    const item = entries()[0]!;
    expect(item).toHaveTextContent('Counter');
    expect(within(item).getByText(/2026/).closest('time')).toHaveAttribute(
      'datetime',
      records[0]!.updatedAt,
    );
    expect(item).toHaveTextContent('Ann 2');
    expect(item).toHaveTextContent('Bob 1');
    expect(item).toHaveTextContent('In progress');
  });

  it('formats scores with thousands separators', () => {
    const { storage } = seed({ game: tallyGame, players: ['Ann'], state: { counts: [1500] } });
    renderApp('/', { storage });
    expect(entries()[0]).toHaveTextContent('Ann 1,500');
  });

  it('recalculates scores from the state, not the index', () => {
    const { storage, records } = seed({ state: { counts: [1, 0] } });
    storage.setItem(
      `scorecard:game:${records[0]!.id}`,
      JSON.stringify({ ...records[0], state: { counts: [2, 0] } }),
    );
    renderApp('/', { storage });
    expect(entries()[0]).toHaveTextContent('Ann 2');
  });

  it('shows finished and the winner (Finished entry with a winner)', () => {
    const { storage } = seed({ state: { counts: [3, 1] } });
    renderApp('/', { storage });
    expect(entries()[0]).toHaveTextContent('Finished');
    expect(entries()[0]).toHaveTextContent('Winner: Ann');
  });

  it('shows a game marked finished without a result', () => {
    const { storage } = seed({ game: tallyGame, players: ['Solo'], finished: true });
    renderApp('/', { storage });
    expect(entries()[0]).toHaveTextContent('Finished');
    expect(entries()[0]).not.toHaveTextContent('Winner');
  });

  it('lists a record of an unknown game as one that cannot be opened (Unknown game in the list)', () => {
    const { storage, records } = seed({});
    storage.setItem(
      `scorecard:game:${records[0]!.id}`,
      JSON.stringify({ ...records[0], game: 'qwixx' }),
    );
    const index = JSON.parse(storage.getItem('scorecard:index')!);
    storage.setItem('scorecard:index', JSON.stringify([{ ...index[0], game: 'qwixx' }]));
    renderApp('/', { storage });
    const item = entries()[0]!;
    expect(item).toHaveTextContent(/cannot be opened/i);
    expect(within(item).queryByRole('link')).not.toBeInTheDocument();
    expect(within(item).getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });

  it('opens a game from the list (Reopen a finished game)', async () => {
    const { storage, records } = seed({ state: { counts: [3, 1] } });
    renderApp('/', { storage });
    fireEvent.click(within(entries()[0]!).getByRole('link'));
    await waitFor(() => expect(currentUrl()).toBe(`/counter?id=${records[0]!.id}`));
    expect(await screen.findByText('Count 3')).toBeInTheDocument();
  });

  it('opens a game marked finished with its scores locked (Reopen a finished game)', async () => {
    const { storage } = seed({ state: { counts: [2, 1] }, finished: true });
    renderApp('/', { storage });
    fireEvent.click(within(entries()[0]!).getByRole('link'));
    expect(await screen.findByText(/scores are locked/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add for player 1' })).toBeDisabled();
  });

  it('deletes after confirming (Confirm delete)', () => {
    const { storage, records } = seed({ players: ['Ann', 'Bob'] }, { players: ['Cy', 'Di'] });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp('/', { storage });
    fireEvent.click(within(entries()[1]!).getByRole('button', { name: /delete/i }));
    expect(entries()).toHaveLength(1);
    expect(storage.getItem(`scorecard:game:${records[0]!.id}`)).toBeNull();
    const index = JSON.parse(storage.getItem('scorecard:index')!) as { id: string }[];
    expect(index.map((e) => e.id)).toEqual([records[1]!.id]);
  });

  it('moves focus to the next entry after a delete, or the one before at the end (Delete with the keyboard)', () => {
    const { storage } = seed({ players: ['Ann'] }, { players: ['Bob'] }, { players: ['Cy'] });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp('/', { storage });
    const remove = (index: number) =>
      within(entries()[index]!).getByRole('button', { name: /delete/i });
    remove(1).focus();
    fireEvent.click(remove(1));
    expect(remove(1)).toHaveFocus();
    fireEvent.click(remove(1));
    expect(remove(0)).toHaveFocus();
  });

  it('moves focus to "No games yet." after the only game is deleted (Delete the only game)', () => {
    const { storage } = seed({});
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    renderApp('/', { storage });
    fireEvent.click(within(entries()[0]!).getByRole('button', { name: /delete/i }));
    expect(screen.getByText('No games yet.')).toHaveFocus();
  });

  it('leaves focus alone when the page opens with no games', () => {
    renderApp('/');
    expect(screen.getByText('No games yet.')).not.toHaveFocus();
  });

  it('changes nothing when delete is cancelled (Cancel delete)', () => {
    const { storage, records } = seed({});
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderApp('/', { storage });
    const before = storage.getItem(`scorecard:game:${records[0]!.id}`);
    fireEvent.click(within(entries()[0]!).getByRole('button', { name: /delete/i }));
    expect(entries()).toHaveLength(1);
    expect(storage.getItem(`scorecard:game:${records[0]!.id}`)).toBe(before);
  });

  it('lists a started game on its game page (Game saved on start)', async () => {
    renderApp('/counter');
    const [a, b] = screen.getAllByRole('textbox', { name: /^Player \d+$/ });
    fireEvent.input(a!, { target: { value: 'Ann' } });
    fireEvent.input(b!, { target: { value: 'Bob' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    fireEvent.click(await screen.findByRole('link', { name: 'Back to Counter' }));
    await waitFor(() => expect(currentUrl()).toBe('/counter'));
    expect(entries()).toHaveLength(1);
  });

  it('lists a game whose state cannot be read as one that cannot be opened (Broken state in the list)', () => {
    const { storage, records } = seed({});
    storage.setItem(
      `scorecard:game:${records[0]!.id}`,
      JSON.stringify({ ...records[0], state: { counts: null } }),
    );
    renderApp('/', { storage });
    const item = entries()[0]!;
    expect(item).toHaveTextContent(/cannot be opened/i);
    expect(within(item).getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });

  it('lists a game whose score function fails as one that cannot be opened', () => {
    const { storage } = seed({});
    const failing = {
      ...counterGame,
      score: () => [] as number[],
      result: () => {
        throw new Error('broken');
      },
    };
    renderApp('/', { storage, games: [failing, tallyGame] });
    expect(entries()[0]).toHaveTextContent(/cannot be opened/i);
  });
});
