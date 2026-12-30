import { act, fireEvent, render, screen, within } from '@testing-library/preact';
import { useState } from 'preact/hooks';
import { Board } from './Board';
import { initialState, reduce, result } from './rules';
import type { FarkleAction, FarkleState } from './rules';

const PLAYERS = ['Ann', 'Bob', 'Cy'];

function Harness({
  start,
  players,
  marked,
}: {
  start: FarkleState;
  players: string[];
  marked: boolean;
}) {
  const [state, setState] = useState(start);
  return (
    <Board
      state={state}
      players={players}
      finished={marked || result(state) !== null}
      dispatch={(action: FarkleAction) => setState((s) => reduce(s, action))}
    />
  );
}

/** `marked`: the user marked the game finished. */
function renderBoard(actions: FarkleAction[] = [], players = PLAYERS, marked = false) {
  const start = actions.reduce(reduce, initialState(players));
  return render(<Harness start={start} players={players} marked={marked} />);
}

const bank = (points: number): FarkleAction => ({ type: 'bank', points });
const FARKLE: FarkleAction = { type: 'farkle' };

const field = () => screen.getByRole('textbox', { name: 'Points' });
const typePoints = (value: string) => fireEvent.input(field(), { target: { value } });
const tap = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const turnText = () => screen.getByText(/'s turn$/).textContent;
const sheet = () => screen.getByRole('table', { name: 'Score sheet' });
const rows = () => within(sheet()).getAllByRole('row');
/** Round rows only: no header row and no total row. */
const roundRows = () => rows().slice(1, -1);
const playerIndex = (name: string) =>
  within(sheet())
    .getAllByRole('columnheader')
    .findIndex((th) => th.textContent?.includes(name)) - 1;
const header = (name: string) =>
  within(sheet()).getAllByRole('columnheader')[playerIndex(name) + 1]!;
/** The cell of player `name` in round `round` (1-based). */
const cell = (round: number, name: string) =>
  within(roundRows()[round - 1]!).getAllByRole('cell')[playerIndex(name)]!;
const totalOf = (name: string) => within(rows().at(-1)!).getAllByRole('cell')[playerIndex(name)]!;
/** The three parts that scroll sideways together: the names, the row window, and the totals. */
const scrollers = () => Array.from(document.querySelectorAll('table'), (t) => t.parentElement!);
const isCrossedOut = (element: HTMLElement) => element.querySelector('s') !== null;

describe('Farkle board', () => {
  it("shows each player's total and whose turn it is", () => {
    renderBoard([{ type: 'bank', points: 300 }]);
    expect(totalOf('Ann')).toHaveTextContent('300');
    expect(totalOf('Bob')).toHaveTextContent('0');
    expect(header('Bob')).toHaveAttribute('aria-current', 'true');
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
    expect(cell(1, 'Ann')).toHaveTextContent('1,050');
    expect(cell(1, 'Ann')).toHaveTextContent('500 + 350 + 200');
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
    expect(cell(1, 'Ann')).toHaveTextContent('Farkle');
    expect(cell(1, 'Ann')).toHaveTextContent('lost 850');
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

  it('shows dice as decoration only (Dice are decoration only)', () => {
    renderBoard();
    const dice = screen.getByTestId('dice');
    expect(dice).toHaveAttribute('aria-hidden', 'true');
    expect(dice.children.length).toBeGreaterThan(0);
  });

  it('marks the current column with a visible marker and as the current item (Current player marked)', () => {
    renderBoard([bank(300)]);
    expect(header('Bob')).toHaveAttribute('aria-current', 'true');
    expect(within(header('Bob')).getByText('▶')).toBeInTheDocument();
    expect(header('Ann')).not.toHaveAttribute('aria-current');
    expect(within(header('Ann')).queryByText('▶')).not.toBeInTheDocument();
  });

  it('marks no column after the result (No mark after the game ends)', () => {
    renderBoard([bank(10_000), bank(50), bank(50)]);
    for (const name of PLAYERS) {
      expect(header(name)).not.toHaveAttribute('aria-current');
      expect(within(header(name)).queryByText('▶')).not.toBeInTheDocument();
    }
  });
});

describe('Finished Farkle board', () => {
  /** Names of the players whose total is highlighted, in the visible totals strip. */
  const highlighted = (players = PLAYERS) => {
    const totals = scrollers()[2]!.querySelectorAll('td');
    return players.filter((_, index) => totals[index]!.dataset['winner'] === 'true');
  };

  it('shows no turn when marked finished (No turn after the game is finished)', () => {
    renderBoard([bank(10_000), { type: 'add', points: 500 }], PLAYERS, true);
    expect(screen.queryByText(/'s turn$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(sheet().querySelector('[aria-current]')).toBeNull();
    expect(screen.queryByText('▶')).not.toBeInTheDocument();
  });

  it('highlights the total of the only leader (Clear winner highlighted)', () => {
    renderBoard([bank(500), bank(300), FARKLE], PLAYERS, true);
    expect(highlighted()).toEqual(['Ann']);
    expect(totalOf('Ann')).toHaveTextContent('500 (winner)');
    expect(totalOf('Bob')).toHaveTextContent(/^300$/);
  });

  it('highlights the winner of a game with a result (Clear winner highlighted)', () => {
    renderBoard([bank(10_000), bank(10_400)], ['Ann', 'Bob']);
    expect(highlighted(['Ann', 'Bob'])).toEqual(['Bob']);
  });

  it.each([
    ['two leaders', [bank(500), bank(500), bank(300)]],
    ['no points at all', []],
  ])('highlights no total with %s (Tie has no highlight)', (_, actions) => {
    renderBoard(actions, PLAYERS, true);
    expect(highlighted()).toEqual([]);
    expect(screen.queryByText(/winner/)).not.toBeInTheDocument();
  });

  it('highlights no total while the game is in progress', () => {
    renderBoard([bank(500), bank(300), FARKLE]);
    expect(highlighted()).toEqual([]);
  });
});

describe('Farkle score sheet', () => {
  afterEach(() => vi.restoreAllMocks());

  it('fills turns from the top, one row per round (Turns fill the sheet from the top)', () => {
    renderBoard([bank(500), FARKLE, bank(100), bank(750)], ['Ann', 'Bob']);
    expect(cell(1, 'Ann')).toHaveTextContent('500');
    expect(cell(1, 'Bob')).toHaveTextContent('Farkle');
    expect(cell(2, 'Ann')).toHaveTextContent('100');
    expect(cell(2, 'Bob')).toHaveTextContent('750');
    expect(totalOf('Ann')).toHaveTextContent('600');
    expect(totalOf('Bob')).toHaveTextContent('750');
  });

  it('replaces the separate score list and turn log', () => {
    renderBoard([bank(500)]);
    expect(screen.queryByRole('list', { name: 'Scores' })).not.toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Turns' })).not.toBeInTheDocument();
  });

  it("crosses out a player's earlier turns only (Earlier turns are crossed out)", () => {
    renderBoard([bank(500), FARKLE, bank(100)], ['Ann', 'Bob']);
    expect(isCrossedOut(cell(1, 'Ann'))).toBe(true);
    expect(isCrossedOut(cell(2, 'Ann'))).toBe(false);
    // Bob's only turn is his latest.
    expect(isCrossedOut(cell(1, 'Bob'))).toBe(false);
  });

  it('shows the parts of a hot-dice turn (Hot dice parts on the sheet)', () => {
    renderBoard([{ type: 'add', points: 500 }, { type: 'add', points: 350 }, bank(200)]);
    // The exact text: toHaveTextContent would turn the no-break spaces into plain
    // ones, and they keep a line from starting with a +.
    expect(cell(1, 'Ann').textContent).toBe('1,050500\u00a0+ 350\u00a0+ 200');
  });

  it('shows a single-part turn without parts', () => {
    renderBoard([bank(300)]);
    expect(cell(1, 'Ann').textContent).toBe('300');
  });

  it('shows a farkle and the points lost (Farkle cell)', () => {
    renderBoard([{ type: 'add', points: 500 }, { type: 'add', points: 350 }, FARKLE]);
    expect(cell(1, 'Ann')).toHaveTextContent('Farkle');
    expect(cell(1, 'Ann')).toHaveTextContent('lost 850');
  });

  it('shows no lost points for a farkle with an empty buffer', () => {
    renderBoard([FARKLE]);
    expect(cell(1, 'Ann').textContent).toBe('Farkle');
  });

  it('starts with empty rows and zero totals (Sheet filled at the start)', () => {
    renderBoard();
    expect(roundRows()).toHaveLength(3);
    for (const row of roundRows()) {
      for (const td of within(row).getAllByRole('cell')) expect(td.textContent).toBe('');
    }
    for (const name of PLAYERS) expect(totalOf(name).textContent).toBe('0');
  });

  it('adds a row when a new round starts (Row added for a new round)', () => {
    renderBoard(
      Array.from({ length: 5 }, () => bank(50)),
      ['Ann', 'Bob'],
    );
    expect(roundRows()).toHaveLength(3);
    typePoints('50');
    tap('Bank');
    expect(roundRows()).toHaveLength(4);
    expect(cell(4, 'Ann')).toHaveTextContent('');
    expect(cell(4, 'Bob')).toHaveTextContent('');
  });

  it('adds no row after the result (No new row after the result)', () => {
    renderBoard([bank(50), bank(50), bank(50), bank(50), bank(10_000), bank(50)], ['Ann', 'Bob']);
    expect(screen.queryByRole('textbox', { name: 'Points' })).not.toBeInTheDocument();
    expect(roundRows()).toHaveLength(3);
  });

  it('scrolls inside its own focusable area and brings the current column into view (Many players)', () => {
    // jsdom does no layout: give each column 100 px and the area 300 px.
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return this instanceof HTMLTableCellElement ? this.cellIndex * 100 : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(300);

    const ten = Array.from({ length: 10 }, (_, i) => `P${i + 1}`);
    renderBoard(
      Array.from({ length: 6 }, () => bank(50)),
      ten,
    );
    const area = screen.getByRole('region', { name: 'Score sheet' });
    expect(area).toHaveAttribute('tabindex', '0');
    expect(area).toContainElement(sheet());
    // P7 (cell index 7, after the round column) spans 700 to 800 px.
    expect(area.scrollLeft).toBeGreaterThanOrEqual(500);
    expect(area.scrollLeft).toBeLessThanOrEqual(700);

    typePoints('50');
    tap('Bank');
    expect(turnText()).toBe("P8's turn");
    // P8 spans 800 to 900 px.
    expect(area.scrollLeft).toBeGreaterThanOrEqual(600);
    expect(area.scrollLeft).toBeLessThanOrEqual(800);

    // The names above and the totals below move with the rows, whichever part the user scrolls.
    const parts = scrollers();
    expect(parts).toHaveLength(3);
    expect(parts[1]).toBe(area);
    const lefts = () => parts.map((part) => part.scrollLeft);
    expect(new Set(lefts()).size).toBe(1);
    parts.forEach((part, index) => {
      part.scrollLeft = 100 + index;
      fireEvent.scroll(part);
      expect(lefts()).toEqual([100 + index, 100 + index, 100 + index]);
    });
  });

  // The strips repeat the hidden header and totals of the table for the eye.
  it('shows the current player and the totals in the strips (Current player marked)', () => {
    renderBoard([bank(1500)], ['Ann', 'Bob']);
    const [names, , totals] = scrollers();
    const text = (part: Element) =>
      Array.from(part.querySelectorAll('th, td'), (element) => element.textContent);
    expect(text(names!)).toEqual(['', 'Ann', '▶Bob']);
    expect(text(totals!)).toEqual(['Total', '1,500', '0']);
  });
});

describe('Farkle row window', () => {
  /** The window's height, and what to call when it changes. */
  let windowHeight = 0;
  let resized = () => {};
  /** How many observers were made. */
  let observers = 0;
  const ROW = 40;

  /**
   * jsdom does no layout. Here the window is `windowHeight` px tall, each row
   * is 40 px, and `scrollTop` is clamped like in a browser.
   */
  beforeEach(() => {
    const tops = new WeakMap<Element, number>();
    const rowsHeight = (box: Element) => box.querySelectorAll('tbody tr').length * ROW;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
          observers += 1;
        }
        observe() {}
        disconnect() {}
      },
    );
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(() => windowHeight);
    vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(function (this: Element) {
      return tops.get(this) ?? 0;
    });
    vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation(function (
      this: Element,
      value: number,
    ) {
      tops.set(this, Math.max(0, Math.min(value, rowsHeight(this) - windowHeight)));
    });
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (!(this instanceof HTMLTableRowElement)) return { bottom: windowHeight } as DOMRect;
      const top = this.sectionRowIndex * ROW - this.closest('[role="region"]')!.scrollTop;
      return { top, bottom: top + ROW } as DOMRect;
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const rowWindow = () => screen.getByRole('region', { name: 'Score sheet' });
  const resize = (height: number) => {
    windowHeight = height;
    act(() => resized());
  };
  const scrollTo = (top: number) => {
    rowWindow().scrollTop = top;
    fireEvent.scroll(rowWindow());
  };
  /** 5 full rounds of 3 players, so round 6 is next. */
  const FIVE_ROUNDS = Array.from({ length: 15 }, () => bank(50));

  it('fills the window with numbered empty rows (Sheet filled at the start)', () => {
    windowHeight = 330;
    renderBoard();
    expect(roundRows()).toHaveLength(8);
    expect(within(roundRows()[7]!).getByRole('rowheader')).toHaveTextContent('8');
    // 8 rows of 41.25 px fill 330 px, so no row is cut off at the totals.
    expect(rowWindow().style.getPropertyValue('--row-fit')).toBe('41.25px');
    expect(rowWindow().scrollTop).toBe(0);
  });

  it('has more or fewer empty rows when the window changes size', () => {
    windowHeight = 330;
    renderBoard();
    resize(200);
    expect(roundRows()).toHaveLength(5);
    resize(400);
    expect(roundRows()).toHaveLength(10);
  });

  it('adds a row only when the rows are full (Row added for a new round)', () => {
    windowHeight = 6 * ROW;
    renderBoard([...FIVE_ROUNDS, bank(50), bank(50)]);
    expect(roundRows()).toHaveLength(6);
    typePoints('50');
    tap('Bank');
    expect(roundRows()).toHaveLength(7);
  });

  it('shows the newest rounds (Newest rounds in view)', () => {
    windowHeight = 3 * ROW;
    renderBoard(FIVE_ROUNDS);
    expect(roundRows()).toHaveLength(6);
    expect(rowWindow().scrollTop).toBe(3 * ROW);
  });

  it('returns to the newest rounds after a turn (Back to the newest rounds after a turn)', () => {
    windowHeight = 3 * ROW;
    renderBoard(FIVE_ROUNDS);
    scrollTo(0);
    typePoints('50');
    tap('Bank');
    expect(rowWindow().scrollTop).toBe(3 * ROW);
  });

  it('follows the newest rounds when its size changes (Newest rounds in view)', () => {
    windowHeight = 4 * ROW;
    renderBoard(FIVE_ROUNDS);
    // A message in the turn box makes the window shorter.
    resize(3 * ROW);
    expect(rowWindow().scrollTop).toBe(3 * ROW);
  });

  it('leaves the rows alone while the user looks at older rounds (Older rounds stay in view)', () => {
    windowHeight = 4 * ROW;
    renderBoard(FIVE_ROUNDS);
    scrollTo(10);
    resize(3 * ROW);
    expect(rowWindow().scrollTop).toBe(10);
  });

  // The browser sends no scroll event when a taller window shows every round.
  it('follows the newest rounds again once a taller window shows them (Newest rounds back in view)', () => {
    windowHeight = 3 * ROW;
    renderBoard(FIVE_ROUNDS);
    scrollTo(ROW);
    expect(rowWindow()).toHaveAttribute('data-older', 'true');
    resize(8 * ROW);
    expect(rowWindow()).toHaveAttribute('data-older', 'false');
    resize(3 * ROW);
    expect(rowWindow().scrollTop).toBe(3 * ROW);
    expect(rowWindow()).toHaveAttribute('data-older', 'true');
  });

  it('stays at older rounds when a taller window still hides the newest (Older rounds stay in view)', () => {
    windowHeight = 2 * ROW;
    renderBoard(FIVE_ROUNDS);
    scrollTo(0);
    resize(4 * ROW);
    resize(2 * ROW);
    expect(rowWindow().scrollTop).toBe(0);
  });

  it('keeps one observer for the whole game', () => {
    windowHeight = 3 * ROW;
    observers = 0;
    renderBoard([...FIVE_ROUNDS, bank(50), bank(50)]);
    typePoints('50');
    tap('Bank');
    expect(roundRows()).toHaveLength(7);
    expect(rowWindow().scrollTop).toBe(4 * ROW);
    expect(observers).toBe(1);
  });

  it('marks that older rounds are above the window (Older rounds above)', () => {
    windowHeight = 3 * ROW;
    renderBoard(FIVE_ROUNDS);
    expect(rowWindow()).toHaveAttribute('data-older', 'true');
    scrollTo(0);
    expect(rowWindow()).toHaveAttribute('data-older', 'false');
  });
});
