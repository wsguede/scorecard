import { fireEvent, render, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { Board } from './Board';
import { initialState, reduce } from './rules';
import type { FarkleAction, FarkleState } from './rules';

const PLAYERS = ['Ann', 'Bob', 'Cy'];

function Harness({ start }: { start: FarkleState }) {
  const [state, setState] = useState(start);
  return (
    <Board
      state={state}
      players={PLAYERS}
      dispatch={(action: FarkleAction) => setState((s) => reduce(s, action))}
    />
  );
}

function renderBoard(actions: FarkleAction[] = []) {
  const start = actions.reduce(reduce, initialState(PLAYERS));
  return render(<Harness start={start} />);
}

const field = () => screen.getByRole('textbox', { name: 'Points' });
const typePoints = (value: string) => fireEvent.input(field(), { target: { value } });
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const turnText = () => screen.getByText(/'s turn$/).textContent;
const totalOf = (name: string) =>
  within(screen.getByRole('list', { name: 'Scores' }))
    .getByText(name)
    .closest('li')!;

describe('Farkle board', () => {
  it("shows each player's total and whose turn it is", () => {
    renderBoard([{ type: 'bank', points: 300 }]);
    expect(totalOf('Ann')).toHaveTextContent('300');
    expect(totalOf('Bob')).toHaveTextContent('0');
    expect(totalOf('Bob')).toHaveAttribute('aria-current', 'true');
    expect(turnText()).toBe("Bob's turn");
  });

  it('uses a numeric keypad for points', () => {
    renderBoard();
    expect(field()).toHaveAttribute('inputmode', 'numeric');
  });

  it.each(['1000000000000000', '1234567890123456789'])(
    'does not cut long input but marks %s as not valid (Long input is not shortened)',
    (value) => {
      renderBoard();
      expect(field()).not.toHaveAttribute('maxlength');
      typePoints(value);
      tap('Add');
      expect(field()).toHaveValue(value);
      expect(field()).toHaveAttribute('aria-invalid', 'true');
    },
  );

  it('banks large points (Large points accepted)', () => {
    renderBoard();
    typePoints('100000');
    tap('Bank');
    expect(field()).not.toHaveAttribute('aria-invalid');
    expect(totalOf('Ann')).toHaveTextContent('100,000');
    expect(turnText()).toBe("Bob's turn");
  });

  it('keeps the turn on Add and shows the buffer (Hot dice)', () => {
    renderBoard();
    typePoints('500');
    tap('Add');
    expect(field()).toHaveValue('');
    typePoints('350');
    tap('Add');
    expect(turnText()).toBe("Ann's turn");
    expect(screen.getByText('500 + 350 = 850')).toBeInTheDocument();
  });

  it('banks the buffer plus typed points (Bank buffer plus typed points)', () => {
    renderBoard([
      { type: 'add', points: 500 },
      { type: 'add', points: 350 },
    ]);
    typePoints('200');
    tap('Bank');
    expect(totalOf('Ann')).toHaveTextContent('1,050');
    expect(turnText()).toBe("Bob's turn");
    const turns = screen.getByRole('list', { name: 'Turns' });
    expect(within(turns).getByText('500 + 350 + 200 = 1,050')).toBeInTheDocument();
    expect(field()).toHaveValue('');
  });

  it('banks the buffer only (Bank buffer only)', () => {
    renderBoard([{ type: 'add', points: 500 }]);
    tap('Bank');
    expect(totalOf('Ann')).toHaveTextContent('500');
    expect(turnText()).toBe("Bob's turn");
  });

  it('cannot bank with an empty buffer and field', () => {
    renderBoard();
    expect(screen.getByRole('button', { name: 'Bank' })).toBeDisabled();
  });

  it.each(['35', '0'])('marks %s as not valid and changes nothing (Invalid points)', (value) => {
    renderBoard();
    typePoints(value);
    tap('Add');
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription(/multiple of 50/i);
    tap('Bank');
    expect(turnText()).toBe("Ann's turn");
    expect(totalOf('Ann')).toHaveTextContent('0');
  });

  it('shows a farkle with the points it lost (Farkle loses the buffer)', () => {
    renderBoard([
      { type: 'add', points: 500 },
      { type: 'add', points: 350 },
    ]);
    typePoints('100');
    tap('Farkle');
    expect(totalOf('Ann')).toHaveTextContent('0');
    expect(turnText()).toBe("Bob's turn");
    expect(
      within(screen.getByRole('list', { name: 'Turns' })).getByText('Farkle, lost 850'),
    ).toBeInTheDocument();
    expect(field()).toHaveValue('');
  });

  it('shows the final round banner (Final round starts)', () => {
    renderBoard([
      { type: 'bank', points: 9700 },
      { type: 'bank', points: 50 },
      { type: 'bank', points: 50 },
    ]);
    expect(screen.queryByText(/final round/i)).not.toBeInTheDocument();
    typePoints('400');
    tap('Bank');
    expect(screen.getByText(/final round/i)).toBeInTheDocument();
    expect(turnText()).toBe("Bob's turn");
  });

  it('shows no entry controls after the result (No entry after the result)', () => {
    renderBoard([
      { type: 'bank', points: 10_000 },
      { type: 'bank', points: 50 },
      { type: 'bank', points: 50 },
    ]);
    expect(screen.queryByRole('textbox', { name: 'Points' })).not.toBeInTheDocument();
    for (const name of ['Add', 'Bank', 'Farkle']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/'s turn$/)).not.toBeInTheDocument();
  });
});
