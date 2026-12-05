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

  it('does not start with an empty name and marks it (Empty name blocks start)', () => {
    const onStart = vi.fn();
    render(<NewGameSetup entry={wide} onStart={onStart} />);
    const [a, b] = nameFields();
    type(a!, 'Ann');
    type(b!, '   ');
    start();
    expect(onStart).not.toHaveBeenCalled();
    expect(b).toHaveAttribute('aria-invalid', 'true');
    expect(b).toHaveAccessibleDescription('Enter a name.');
    expect(a).not.toHaveAttribute('aria-invalid', 'true');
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
});
