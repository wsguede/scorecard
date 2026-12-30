import { act, fireEvent, screen } from '@testing-library/preact';
import { createRecordStore } from '../core/records/store';
import { games } from '../games/registry';
import { defineGame } from '../games/types';
import { counterGame, counterModule, GREEN_THEME, themeOf } from '../test/counterGame';
import { MemoryStorage } from '../test/memoryStorage';
import { renderApp } from '../test/renderApp';

const ruledGame = defineGame({
  ...counterModule,
  id: 'ruled',
  name: 'Ruled',
  Rules: () => <p>First to 3 wins.</p>,
});

const icon = (name = 'Ruled rules') => screen.getByRole('button', { name });
const dialog = () => screen.queryByRole('dialog');

/** Renders the open game of a new record. */
function openGame(game: typeof counterGame, all = [game]) {
  const storage = new MemoryStorage();
  const record = createRecordStore({ storage, games: all }).create(game, ['Ann', 'Bob']);
  renderApp(`/${game.id}?id=${record.id}`, { storage, games: all });
}

describe('Game rules', () => {
  it("opens from the game's page (Rules on the game's page)", () => {
    renderApp('/ruled', { games: [ruledGame] });
    expect(dialog()).not.toBeInTheDocument();
    fireEvent.click(icon());
    expect(screen.getByRole('dialog', { name: 'Ruled rules' })).toHaveTextContent(
      'First to 3 wins.',
    );
  });

  it('keeps the open game and the typed points (Rules during a game)', () => {
    openGame(
      games.find((game) => game.id === 'farkle')!,
      [...games],
    );
    const points = screen.getByRole('textbox', { name: 'Points' });
    fireEvent.input(points, { target: { value: '350' } });
    fireEvent.click(icon('Farkle rules'));
    expect(dialog()).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(dialog()).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Points' })).toBe(points);
    expect(points).toHaveValue('350');
  });

  it.each([
    ['Close', () => fireEvent.click(screen.getByRole('button', { name: 'Close' }))],
    // On Escape the browser closes the dialog itself. The app must follow.
    ['Escape', () => act(() => (dialog() as HTMLDialogElement).close())],
    // A tap on the backdrop has the dialog element itself as its target.
    ['a tap outside', () => fireEvent.click(dialog()!)],
  ])('closes with %s and opens again (Close the rules)', (_, close) => {
    renderApp('/ruled', { games: [ruledGame] });
    fireEvent.click(icon());
    fireEvent.click(screen.getByText('First to 3 wins.'));
    expect(dialog()).toBeInTheDocument();
    void close();
    expect(dialog()).not.toBeInTheDocument();
    fireEvent.click(icon());
    expect(screen.getByText('First to 3 wins.')).toBeInTheDocument();
  });

  it("shows the rules in the game's theme (Rules during a game)", () => {
    openGame(defineGame({ ...counterModule, id: 'green', theme: GREEN_THEME, Rules: () => <p /> }));
    fireEvent.click(icon('Counter rules'));
    expect(themeOf(dialog()!.closest('[data-game]'))).toEqual(GREEN_THEME);
  });

  // A real browser throws when a modal dialog is opened twice.
  it('does not open a dialog that is already open', () => {
    renderApp('/ruled', { games: [ruledGame] });
    const element = screen.getByRole<HTMLDialogElement>('dialog', { hidden: true });
    element.showModal();
    const showModal = vi.spyOn(element, 'showModal');
    fireEvent.click(icon());
    expect(screen.getByText('First to 3 wins.')).toBeInTheDocument();
    expect(showModal).not.toHaveBeenCalled();
  });

  it('shows no icon without rules (Module without rules)', () => {
    renderApp('/counter');
    expect(screen.queryByRole('button', { name: /rules$/ })).not.toBeInTheDocument();
  });

  it('shows no icon in an open game without rules (Module without rules)', () => {
    openGame(counterGame);
    expect(screen.queryByRole('button', { name: /rules$/ })).not.toBeInTheDocument();
  });
});
