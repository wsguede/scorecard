import { fireEvent, render, screen } from '@testing-library/preact';
import { counterGame, tallyGame } from '../../test/counterGame';
import { defineGame } from '../../games/types';
import { NewGameSetup } from './NewGameSetup';

const wide = defineGame<number, never>({
  id: 'wide',
  name: 'Wide',
  version: 1,
  players: { min: 2, max: 10 },
  initialState: () => 0,
  reduce: (s) => s,
  score: () => [],
  Board: () => null,
});

const nameFields = () => screen.getAllByRole('textbox', { name: /^Player \d+$/ });
const type = (field: HTMLElement, value: string) => fireEvent.input(field, { target: { value } });
const start = () => fireEvent.click(screen.getByRole('button', { name: 'Start' }));

describe('NewGameSetup', () => {
  it('shows as many empty fields as the minimum (Minimum fields shown)', () => {
    render(<NewGameSetup entry={wide} onStart={vi.fn()} />);
    expect(nameFields()).toHaveLength(2);
    for (const field of nameFields()) expect(field).toHaveValue('');
  });

  it('cannot remove fields below the minimum (Cannot go below the minimum)', () => {
    render(<NewGameSetup entry={wide} onStart={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /remove/i })).not.toBeInTheDocument();
  });

  it('adds fields up to the maximum and removes down to the minimum', () => {
    render(<NewGameSetup entry={counterGame} onStart={vi.fn()} />);
    const addButton = () => screen.queryByRole('button', { name: 'Add player' });
    fireEvent.click(addButton()!);
    fireEvent.click(addButton()!);
    expect(nameFields()).toHaveLength(4);
    expect(addButton()).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove player 3' }));
    expect(nameFields()).toHaveLength(3);
  });

  it('keeps the other names when a field is removed', () => {
    render(<NewGameSetup entry={counterGame} onStart={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));
    const [a, b, c] = nameFields();
    type(a!, 'Ann');
    type(b!, 'Bob');
    type(c!, 'Cy');
    fireEvent.click(screen.getByRole('button', { name: 'Remove player 2' }));
    expect(nameFields().map((f) => (f as HTMLInputElement).value)).toEqual(['Ann', 'Cy']);
  });

  it('shows one field and no way to add for a maximum of 1 (Cannot go above the maximum)', () => {
    render(<NewGameSetup entry={tallyGame} onStart={vi.fn()} />);
    expect(nameFields()).toHaveLength(1);
    expect(screen.queryByRole('button', { name: 'Add player' })).not.toBeInTheDocument();
  });

  it.each([
    ['fills in the names', ['Ann', 'Bob', 'Cy'], ['Ann', 'Bob', 'Cy']],
    ['leaves a default name as the placeholder', ['Ann', 'Player 2'], ['Ann', '']],
    ['adds fields up to the minimum', ['Ann'], ['Ann', '']],
  ])('%s of an earlier game (New game with the same players)', (_, players, values) => {
    render(<NewGameSetup entry={wide} players={players} onStart={vi.fn()} />);
    expect(nameFields().map((field) => (field as HTMLInputElement).value)).toEqual(values);
  });

  it('takes no more players than the game allows', () => {
    render(<NewGameSetup entry={tallyGame} players={['Ann', 'Bob']} onStart={vi.fn()} />);
    expect(nameFields()).toHaveLength(1);
  });

  it('can add, change, and remove players that were filled in (New game with the same players)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} players={['Ann', 'Bob', 'Cy']} onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remove player 2' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));
    type(nameFields()[2]!, 'Di');
    start();
    expect(onStart).toHaveBeenCalledWith(['Ann', 'Cy', 'Di']);
  });

  it('shows each default name as a placeholder (Minimum fields shown) (Placeholders)', () => {
    render(<NewGameSetup entry={wide} onStart={vi.fn()} />);
    expect(nameFields().map((f) => f.getAttribute('placeholder'))).toEqual([
      'Player 1',
      'Player 2',
    ]);
  });

  it('starts with default names when no name is typed (Start without names)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    start();
    expect(onStart).toHaveBeenCalledWith(['Player 1', 'Player 2']);
  });

  it('uses the default name for an empty or blank field (Some names typed)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));
    const [a, b, c] = nameFields();
    type(a!, 'Ann');
    type(b!, '');
    type(c!, '   ');
    start();
    expect(onStart).toHaveBeenCalledWith(['Ann', 'Player 2', 'Player 3']);
  });

  it('numbers defaults by position after a field is removed (Default after a removed field)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove player 2' }));
    expect(nameFields().map((f) => f.getAttribute('placeholder'))).toEqual([
      'Player 1',
      'Player 2',
    ]);
    start();
    expect(onStart).toHaveBeenCalledWith(['Player 1', 'Player 2']);
  });

  it('refuses a typed name that equals a default name (Typed name equals a default)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [a, b] = nameFields();
    type(a!, 'player 2');
    start();
    expect(onStart).not.toHaveBeenCalled();
    expect(b).toHaveAttribute('aria-invalid', 'true');
    expect(b).toHaveAccessibleDescription('Player 2 is already used. Enter a name.');
  });

  it('refuses duplicate names, ignoring case and spaces (Same name twice)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [a, b] = nameFields();
    type(a!, 'Ann');
    type(b!, 'ann ');
    start();
    expect(onStart).not.toHaveBeenCalled();
    expect(b).toHaveAttribute('aria-invalid', 'true');
    expect(b).toHaveAccessibleDescription('This name is already used.');
  });

  it('starts with trimmed names', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [a, b] = nameFields();
    type(a!, '  Ann ');
    type(b!, 'Bob');
    start();
    expect(onStart).toHaveBeenCalledWith(['Ann', 'Bob']);
  });

  it('shows no visible title on a field but keeps its name (No visible titles)', () => {
    render(<NewGameSetup entry={wide} onStart={vi.fn()} />);
    expect(screen.queryByText('Player 1')).not.toBeInTheDocument();
    expect(screen.queryByText('Player 2')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Player 1' })).toBeInTheDocument();
  });

  it('states the player range in the header (Header states the player range)', () => {
    render(<NewGameSetup entry={wide} onStart={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'New game' })).toBeInTheDocument();
    expect(screen.getByText('For 2 to 10 players')).toBeInTheDocument();
  });

  it('states a fixed player count in the header (Header for a fixed player count)', () => {
    render(<NewGameSetup entry={tallyGame} onStart={vi.fn()} />);
    expect(screen.getByText('For 1 player')).toBeInTheDocument();
  });

  it('states a fixed count of several players (Header for a fixed player count)', () => {
    render(<NewGameSetup entry={{ ...wide, players: { min: 4, max: 4 } }} onStart={vi.fn()} />);
    expect(screen.getByText('For 4 players')).toBeInTheDocument();
  });

  it('shows no player number in a row (No player numbers)', () => {
    render(<NewGameSetup entry={wide} onStart={vi.fn()} />);
    const rows = screen.getAllByRole('listitem');
    expect(rows).toHaveLength(2);
    // Any visible number, such as "1", "1." or "#1". The fields themselves hold no text.
    for (const row of rows) expect(row.textContent).not.toMatch(/\d/);
  });

  it('moves to the next field on Return instead of starting (Return in the first field) (Return in the last field)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add player' }));
    const [first, second, third] = nameFields();
    expect(first).toHaveAttribute('enterkeyhint', 'next');
    expect(second).toHaveAttribute('enterkeyhint', 'next');
    expect(third).toHaveAttribute('enterkeyhint', 'go');
    type(first!, 'Ann');
    first!.focus();
    // fireEvent returns false when the handler stops the browser's default: here, submitting the form.
    expect(fireEvent.keyDown(first!, { key: 'Enter' })).toBe(false);
    expect(second).toHaveFocus();
    expect(onStart).not.toHaveBeenCalled();
    // In the last field, Return starts the game.
    fireEvent.keyDown(third!, { key: 'Enter' });
    expect(onStart).toHaveBeenCalledWith(['Ann', 'Player 2', 'Player 3']);
  });

  it('ignores the Return that confirms a word in an input method (Return in an input method)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [first, second] = nameFields();
    first!.focus();
    fireEvent.keyDown(first!, { key: 'Enter', isComposing: true });
    expect(first).toHaveFocus();
    fireEvent.keyDown(second!, { key: 'Enter', isComposing: true });
    expect(onStart).not.toHaveBeenCalled();
  });

  // Safari ends the composition before this keydown: isComposing is false, and
  // only keyCode 229 tells it apart (WebKit bug 165004).
  it('ignores the Return that confirms a word in Safari (Return in an input method)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [first, second] = nameFields();
    first!.focus();
    fireEvent.keyDown(first!, { key: 'Enter', keyCode: 229, isComposing: false });
    expect(first).toHaveFocus();
    fireEvent.keyDown(second!, { key: 'Enter', keyCode: 229, isComposing: false });
    expect(onStart).not.toHaveBeenCalled();
  });

  it('does nothing more while Return is held down (Return in the last field)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [first, second] = nameFields();
    first!.focus();
    // Not passed on to the browser either: its own Return would submit the form.
    expect(fireEvent.keyDown(first!, { key: 'Enter', repeat: true })).toBe(false);
    expect(first).toHaveFocus();
    expect(fireEvent.keyDown(second!, { key: 'Enter', repeat: true })).toBe(false);
    expect(onStart).not.toHaveBeenCalled();
  });
});
