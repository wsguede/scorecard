import { cleanup, fireEvent, screen, within } from '@testing-library/preact';
import { contrastRatio, MIN_CONTRAST } from '../../ui/contrast';
import { games } from '../registry';
import { MemoryStorage } from '../../test/memoryStorage';
import { renderApp } from '../../test/renderApp';
import { createRecordStore } from '../../core/records/store';
import { farkle } from '.';

function openFarkle(storage = new MemoryStorage()) {
  const store = createRecordStore({ storage, games });
  const record = store.create(farkle, ['Ann', 'Bob', 'Cy']);
  renderApp(`/farkle?id=${record.id}`, { storage, games });
  return { storage, record };
}

const typePoints = (value: string) =>
  fireEvent.input(screen.getByRole('textbox', { name: 'Points' }), { target: { value } });
const points = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Points' }).value;
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const turnText = () => screen.getByText(/'s turn$/).textContent;

describe('Farkle theme (Felt theme)', () => {
  it('has a felt green theme with readable text, and dice art', () => {
    const theme = farkle.theme!;
    expect(theme).toBeDefined();
    expect(contrastRatio(theme.onSurface, theme.surface)).toBeGreaterThanOrEqual(MIN_CONTRAST);
    expect(contrastRatio(theme.onAccent, theme.accent)).toBeGreaterThanOrEqual(MIN_CONTRAST);
    expect(farkle.Art).toEqual(expect.any(Function));
  });

  it('themes the Farkle page in a dark scheme, whatever the device setting', () => {
    const { container } = renderApp('/farkle', { games });
    const page = container.querySelector<HTMLElement>('[data-game="farkle"]');
    expect(page).toHaveAttribute('data-scheme', 'dark');
    expect(page?.style.getPropertyValue('--surface')).toBe(farkle.theme!.surface);
  });

  it('shows the dice in the home tile, hidden from screen readers', () => {
    renderApp('/', { games });
    const tile = screen.getByRole('link', { name: 'Farkle' });
    expect(within(tile).getByTestId('dice').closest('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe('Farkle module', () => {
  it('is registered and provides the contract (Module provides the contract)', () => {
    expect(games).toContain(farkle);
    expect(farkle).toMatchObject({
      id: 'farkle',
      name: 'Farkle',
      version: 1,
      players: { min: 2, max: 10 },
    });
    for (const member of ['initialState', 'reduce', 'score', 'result', 'Board'] as const) {
      expect(farkle[member]).toEqual(expect.any(Function));
    }
  });

  it('keeps the buffer after a reload (Reload keeps the buffer)', () => {
    const { storage, record } = openFarkle();
    typePoints('500');
    tap('Add');
    cleanup();
    renderApp(`/farkle?id=${record.id}`, { storage, games });
    expect(turnText()).toBe("Ann's turn");
    expect(screen.getByText('500')).toBeInTheDocument();
  });

  it('undoes the last turn of a finished game after a reload (Undo a result after a reload)', () => {
    const { storage, record } = openFarkle();
    for (const points of ['10000', '50', '100']) {
      typePoints(points);
      tap('Bank');
    }
    expect(screen.getByText('Winner: Ann')).toBeInTheDocument();
    cleanup();
    renderApp(`/farkle?id=${record.id}`, { storage, games });
    expect(screen.getByText('Winner: Ann')).toBeInTheDocument();
    tap('Undo');
    expect(screen.queryByText('Winner: Ann')).not.toBeInTheDocument();
    expect(turnText()).toBe("Cy's turn");
  });

  it('undoes a Bank back to the buffer (Undo a Bank)', () => {
    openFarkle();
    typePoints('500');
    tap('Add');
    typePoints('200');
    tap('Bank');
    expect(turnText()).toBe("Bob's turn");
    tap('Undo');
    expect(turnText()).toBe("Ann's turn");
    expect(screen.getByText('500')).toBeInTheDocument();
    // Only the typed part: the 500 is still in the buffer.
    expect(points()).toBe('200');
    tap('Undo');
    expect(points()).toBe('500');
    expect(screen.queryByText('500')).not.toBeInTheDocument();
  });

  it('puts the last score of a finished game back in the field, also after a reload (Undone points can be corrected)', () => {
    const { storage, record } = openFarkle();
    for (const value of ['10000', '50', '100']) {
      typePoints(value);
      tap('Bank');
    }
    cleanup();
    renderApp(`/farkle?id=${record.id}`, { storage, games });
    tap('Undo');
    expect(turnText()).toBe("Cy's turn");
    expect(points()).toBe('100');
    typePoints('150');
    tap('Bank');
    expect(screen.getByText('Winner: Ann')).toBeInTheDocument();
    tap('Undo');
    expect(points()).toBe('150');
  });

  it('clears points of another turn when a farkle is undone (Undo a Farkle)', () => {
    openFarkle();
    tap('Farkle');
    typePoints('300');
    tap('Bank');
    tap('Undo');
    expect(points()).toBe('300');
    tap('Undo');
    expect(turnText()).toBe("Ann's turn");
    expect(points()).toBe('');
  });

  it('leaves the field empty when only the finished mark is undone (Undo the finished mark)', () => {
    openFarkle();
    typePoints('300');
    tap('Bank');
    tap('Mark finished');
    tap('Undo');
    expect(turnText()).toBe("Bob's turn");
    expect(points()).toBe('');
    tap('Undo');
    expect(points()).toBe('300');
  });

  it('keeps the same points field, with focus, after Add (Keyboard stays open)', () => {
    openFarkle();
    const field = screen.getByRole('textbox', { name: 'Points' });
    field.focus();
    typePoints('500');
    tap('Add');
    expect(screen.getByRole('textbox', { name: 'Points' })).toBe(field);
    expect(document.activeElement).toBe(field);
  });

  it('saves a bank at once (Action saved at once)', () => {
    const { storage, record } = openFarkle();
    typePoints('300');
    tap('Bank');
    const stored = JSON.parse(storage.getItem(`scorecard:game:${record.id}`)!);
    expect(stored.state.turns).toEqual([{ parts: [300], farkled: false }]);
  });

  it('shows the winner on the game page when the final round ends', () => {
    openFarkle();
    for (const points of ['10000', '50', '50']) {
      typePoints(points);
      tap('Bank');
    }
    expect(screen.getByText('Winner: Ann')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Bank' })).not.toBeInTheDocument();
    tap('Undo');
    expect(screen.queryByText(/Winner/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bank' })).toBeInTheDocument();
  });
});

describe('Farkle module with a broken state', () => {
  it.each([
    ['a null buffer', { playerCount: 3, turns: [], current: null }],
    ['a turn without parts', { playerCount: 3, turns: [{ farkled: true }], current: [] }],
    ['more players than names', { playerCount: 4, turns: [], current: [] }],
  ])('shows that a game with %s cannot be opened (State the game cannot read)', (_label, state) => {
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games }).create(farkle, ['Ann', 'Bob', 'Cy']);
    storage.setItem(`scorecard:game:${record.id}`, JSON.stringify({ ...record, state }));
    renderApp(`/farkle?id=${record.id}`, { storage, games });
    expect(screen.getByRole('heading', { name: 'Game cannot be opened' })).toBeInTheDocument();
  });
});

describe('Finished Farkle game', () => {
  it('shows no turn while marked finished, and the same turn after (Board follows the mark)', () => {
    openFarkle();
    typePoints('300');
    tap('Bank');
    expect(turnText()).toBe("Bob's turn");
    typePoints('500');
    tap('Add');
    tap('Mark finished');
    expect(screen.queryByText(/'s turn$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Points' })).not.toBeInTheDocument();
    tap('Mark in progress');
    expect(turnText()).toBe("Bob's turn");
    expect(screen.getByText('500')).toBeInTheDocument();
  });
});
