import { fireEvent, render, screen, within } from '@testing-library/preact';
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

  it('starts with 3 empty rows and zero totals (Three rows at the start)', () => {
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
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const ROWS_HEIGHT = 500;
  const height = (box: Element) => (box.getAttribute('data-expanded') === 'true' ? 440 : 132);

  /**
   * jsdom does no layout. The rows are 500 px tall. The window shows 132 px
   * (3 rows), or 440 px (10 rows) once grown, and clamps `scrollTop` like a browser.
   */
  function mockLayout(rowsHeight = ROWS_HEIGHT) {
    const tops = new WeakMap<Element, number>();
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(rowsHeight);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
      return height(this);
    });
    vi.spyOn(Element.prototype, 'scrollTop', 'get').mockImplementation(function (this: Element) {
      return tops.get(this) ?? 0;
    });
    vi.spyOn(Element.prototype, 'scrollTop', 'set').mockImplementation(function (
      this: Element,
      value: number,
    ) {
      tops.set(this, Math.max(0, Math.min(value, rowsHeight - height(this))));
    });
  }
  const rowWindow = () => screen.getByRole('region', { name: 'Score sheet' });
  const atBottom = () => rowWindow().scrollTop >= ROWS_HEIGHT - height(rowWindow());
  const scrollUp = () => {
    fireEvent.wheel(rowWindow(), { deltaY: -60 });
    rowWindow().scrollTop -= 60;
    fireEvent.scroll(rowWindow());
  };

  it('shows the newest rounds (Newest rounds in view)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
    expect(atBottom()).toBe(true);
    // Its own scroll to the newest rounds does not grow it.
    fireEvent.scroll(rowWindow());
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
  });

  it('grows when the user scrolls up inside it (Scrolling up shows more rounds)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    scrollUp();
    expect(rowWindow()).toHaveAttribute('data-expanded', 'true');
  });

  it('grows when the user drags the rows down with a finger (Scrolling up shows more rounds)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    fireEvent.touchStart(rowWindow(), { touches: [{ clientX: 50, clientY: 100 }] });
    fireEvent.touchMove(rowWindow(), { touches: [{ clientX: 50, clientY: 140 }] });
    expect(rowWindow()).toHaveAttribute('data-expanded', 'true');
  });

  it('grows on a slow drag, with small steps (A slow drag grows the window)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    fireEvent.touchStart(rowWindow(), { touches: [{ clientX: 50, clientY: 100 }] });
    for (const y of [102, 104, 106]) {
      fireEvent.touchMove(rowWindow(), { touches: [{ clientX: 50, clientY: y }] });
    }
    expect(rowWindow()).toHaveAttribute('data-expanded', 'true');
  });

  it('does not grow on a sideways swipe that drifts down (A sideways swipe does not grow the window)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    fireEvent.touchStart(rowWindow(), { touches: [{ clientX: 100, clientY: 100 }] });
    fireEvent.touchMove(rowWindow(), { touches: [{ clientX: 160, clientY: 106 }] });
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
  });

  it('still grows once a sideways drag has reached the oldest round (Scrolling up shows more rounds)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    rowWindow().scrollTop = 0;
    fireEvent.scroll(rowWindow());
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
    fireEvent.touchStart(rowWindow(), { touches: [{ clientX: 50, clientY: 100 }] });
    fireEvent.touchMove(rowWindow(), { touches: [{ clientX: 50, clientY: 140 }] });
    expect(rowWindow()).toHaveAttribute('data-expanded', 'true');
  });

  it('does not grow while every round is in view', () => {
    mockLayout(132);
    renderBoard([bank(50)]);
    fireEvent.wheel(rowWindow(), { deltaY: -60 });
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
  });

  it.each(['ArrowUp', 'PageUp', 'Home'])(
    'grows when the user presses %s (Scrolling up shows more rounds)',
    (key) => {
      mockLayout();
      renderBoard(Array.from({ length: 15 }, () => bank(50)));
      fireEvent.keyDown(rowWindow(), { key: 'ArrowDown' });
      expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
      fireEvent.keyDown(rowWindow(), { key });
      expect(rowWindow()).toHaveAttribute('data-expanded', 'true');
    },
  );

  /** Gives round row `index` (0-based) the height `rowHeight(index)`, fractions included. */
  function mockRows(rowHeight: (index: number) => number) {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const isRow = this instanceof HTMLTableRowElement && this.parentElement?.tagName === 'TBODY';
      return { height: isRow ? rowHeight(this.sectionRowIndex) : 0, bottom: 0 } as DOMRect;
    });
  }

  it('fits whole rows when a row is taller than the others (A tall row in the window)', () => {
    // 5 rounds with 3 players, plus the next row: 6 rows. Round 5 has wrapped parts.
    mockLayout();
    mockRows((index) => (index === 4 ? 66.5 : 48));
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    expect(rowWindow().style.maxHeight).toBe('162.5px');
    fireEvent.keyDown(rowWindow(), { key: 'Home' });
    expect(rowWindow().style.maxHeight).toBe('306.5px');
  });

  it('grows to the newest 10 rows only, with their real heights (Scrolling up shows more rounds)', () => {
    // 13 rows. Row 2 is tall but outside the newest 10. Row 6 is tall and inside.
    mockLayout();
    mockRows((index) => (index === 1 ? 200 : index === 5 ? 70 : 48));
    renderBoard(Array.from({ length: 36 }, () => bank(50)));
    expect(roundRows()).toHaveLength(13);
    fireEvent.keyDown(rowWindow(), { key: 'Home' });
    expect(rowWindow().style.maxHeight).toBe(`${9 * 48 + 70}px`);
  });

  it('fits the rows again when their size changes (A tall row in the window)', () => {
    let resized = () => {};
    const observed: Element[] = [];
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe(element: Element) {
          observed.push(element);
        }
        disconnect() {}
      },
    );
    mockLayout();
    let tall = 48;
    mockRows((index) => (index === 4 ? tall : 48));
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    expect(rowWindow().style.maxHeight).toBe('144px');
    expect(observed).toContain(sheet());
    // A turned phone or a larger text size wraps the parts of round 5.
    tall = 66;
    rowWindow().scrollTop = 0;
    resized();
    expect(rowWindow().style.maxHeight).toBe('162px');
    // Still at the newest rounds, so no row is cut off.
    expect(atBottom()).toBe(true);
  });

  // Chrome and Firefox can move the page themselves when something above shrinks.
  // Together with our own move after a turn, Bank would jump twice.
  it("turns off the browser's own scroll anchoring while the sheet is open", () => {
    const anchor = () => document.documentElement.style.getPropertyValue('overflow-anchor');
    const { unmount } = renderBoard();
    expect(anchor()).toBe('none');
    unmount();
    expect(anchor()).toBe('');
  });

  it('listens to the wheel without blocking the scroll', () => {
    const listen = vi.spyOn(HTMLElement.prototype, 'addEventListener');
    renderBoard();
    const wheel = listen.mock.calls.filter(([type]) => type === 'wheel');
    expect(wheel).toHaveLength(1);
    expect(wheel[0]![2]).toEqual({ passive: true });
  });

  it('keeps the turn box in place when it shrinks after a turn (Back to the newest rounds after a turn)', () => {
    mockLayout();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return { height: 0, top: 100, bottom: 100 + height(this) } as DOMRect;
    });
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    scrollUp();
    typePoints('50');
    tap('Bank');
    // 10 rows (440 px) down to 3 rows (132 px): the page moves up by the difference.
    expect(scrollBy).toHaveBeenCalledWith(0, -308);
  });

  it('marks that older rounds are above the window (Older rounds above)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    expect(rowWindow()).toHaveAttribute('data-older', 'true');
    rowWindow().scrollTop = 0;
    fireEvent.scroll(rowWindow());
    expect(rowWindow()).toHaveAttribute('data-older', 'false');
  });

  it('does not grow when a bounce at the end lowers the scroll position (A bounce does not grow the window)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    // A finger pushes past the end (it moves up), then the bounce scrolls back.
    fireEvent.touchStart(rowWindow(), { touches: [{ clientX: 50, clientY: 140 }] });
    fireEvent.touchMove(rowWindow(), { touches: [{ clientX: 50, clientY: 100 }] });
    rowWindow().scrollTop -= 20;
    fireEvent.scroll(rowWindow());
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
  });

  it('returns to 3 rows at the newest rounds after a turn (Back to the newest rounds after a turn)', () => {
    mockLayout();
    renderBoard(Array.from({ length: 15 }, () => bank(50)));
    scrollUp();
    expect(rowWindow()).toHaveAttribute('data-expanded', 'true');
    typePoints('50');
    tap('Bank');
    expect(rowWindow()).toHaveAttribute('data-expanded', 'false');
    expect(atBottom()).toBe(true);
  });
});
