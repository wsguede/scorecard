import {
  currentPlayer,
  finalRoundStart,
  initialState,
  isState,
  isValidPoints,
  reduce,
  result,
  score,
  soleLeader,
  undonePoints,
  WINNING_SCORE,
} from './rules';
import type { FarkleAction, FarkleState } from './rules';

const ANN = 0;
const BOB = 1;

/** Applies actions in order, freezing every state so a mutation would throw. */
function play(state: FarkleState, ...actions: FarkleAction[]): FarkleState {
  return actions.reduce((s, action) => reduce(deepFreeze(s), action), state);
}

function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

const bank = (points?: number): FarkleAction =>
  points === undefined ? { type: 'bank' } : { type: 'bank', points };
const add = (points: number): FarkleAction => ({ type: 'add', points });
const farkle: FarkleAction = { type: 'farkle' };

const three = () => initialState(['Ann', 'Bob', 'Cy']);

describe('farkle initialState', () => {
  it('starts with an empty buffer and the first player (First turn)', () => {
    const state = three();
    expect(state).toEqual({ playerCount: 3, turns: [], current: [] });
    expect(currentPlayer(state)).toBe(ANN);
  });
});

describe('farkle turn order', () => {
  it('wraps back to the first player (Turn order wraps)', () => {
    const state = play(three(), bank(50), bank(50), bank(50));
    expect(currentPlayer(state)).toBe(ANN);
  });
});

describe('farkle points entry', () => {
  it.each([50, 100, 350, 1000])('accepts %i', (points) => {
    expect(isValidPoints(points)).toBe(true);
  });

  it.each([0, 35, -50, 50.5, NaN, Infinity])('refuses %d', (points) => {
    expect(isValidPoints(points)).toBe(false);
  });

  it.each([add(35), add(0), bank(35), bank(0)])(
    'ignores invalid points (Invalid points): %o',
    (action) => {
      const state = three();
      expect(play(state, action)).toBe(state);
    },
  );
});

describe('farkle add', () => {
  it('keeps the turn and buffers the points (Hot dice)', () => {
    const state = play(three(), add(500), add(350));
    expect(currentPlayer(state)).toBe(ANN);
    expect(state.current).toEqual([500, 350]);
    expect(state.turns).toEqual([]);
  });
});

describe('farkle bank', () => {
  it('banks typed points only (Bank typed points only)', () => {
    const state = play(three(), bank(300));
    expect(score(state)[ANN]).toBe(300);
    expect(currentPlayer(state)).toBe(BOB);
  });

  it('banks the buffer plus typed points (Bank buffer plus typed points)', () => {
    const state = play(three(), add(500), add(350), bank(200));
    expect(score(state)[ANN]).toBe(1050);
    expect(state.turns[0]).toEqual({ parts: [500, 350, 200], farkled: false });
    expect(state.current).toEqual([]);
    expect(currentPlayer(state)).toBe(BOB);
  });

  it('banks the buffer only (Bank buffer only)', () => {
    const state = play(three(), add(500), bank());
    expect(score(state)[ANN]).toBe(500);
    expect(currentPlayer(state)).toBe(BOB);
  });

  it('does nothing when the buffer and the field are empty', () => {
    const state = three();
    expect(play(state, bank())).toBe(state);
  });
});

describe('farkle farkle', () => {
  it('ends the turn with no points and keeps the lost parts (Farkle loses the buffer)', () => {
    const state = play(three(), add(500), add(350), farkle);
    expect(score(state)[ANN]).toBe(0);
    expect(state.turns[0]).toEqual({ parts: [500, 350], farkled: true });
    expect(state.current).toEqual([]);
    expect(currentPlayer(state)).toBe(BOB);
  });

  it('can farkle with an empty buffer', () => {
    const state = play(three(), farkle);
    expect(state.turns[0]).toEqual({ parts: [], farkled: true });
    expect(currentPlayer(state)).toBe(BOB);
  });
});

describe('farkle score', () => {
  it('sums banked turns only (Score from turns)', () => {
    // Ann banks 300, Bob and Cy pass with 50, Ann farkles 850, then banks 1,050.
    const state = play(
      three(),
      bank(300),
      bank(50),
      bank(50),
      add(500),
      add(350),
      farkle,
      bank(50),
      bank(50),
      add(500),
      add(350),
      bank(200),
    );
    expect(score(state)).toEqual([1350, 100, 100]);
  });

  it('does not count the buffer', () => {
    expect(score(play(three(), add(500)))).toEqual([0, 0, 0]);
  });
});

/** Gives Ann `annPoints` and the others 50 per turn, in `rounds` full rounds. */
function rounds(state: FarkleState, count: number, annPoints: number): FarkleState {
  let s = state;
  for (let i = 0; i < count; i++) {
    s = play(s, bank(annPoints));
    for (let p = 1; p < s.playerCount; p++) s = play(s, bank(50));
  }
  return s;
}

describe('farkle final round', () => {
  it('uses a winning score of 10,000', () => {
    expect(WINNING_SCORE).toBe(10_000);
  });

  it('starts when a player reaches the winning score (Final round starts)', () => {
    // Ann: 9,700 after the rounds, then banks 400.
    let state = rounds(three(), 1, 9700);
    expect(finalRoundStart(state)).toBeNull();
    state = play(state, bank(400));
    expect(score(state)[ANN]).toBe(10_100);
    expect(finalRoundStart(state)).toBe(3);
    expect(currentPlayer(state)).toBe(BOB);
    expect(result(state)).toBeNull();
  });

  it('ends after every other player has one more turn (Final round ends)', () => {
    let state = play(rounds(three(), 1, 9700), bank(400), bank(50));
    expect(result(state)).toBeNull();
    state = play(state, bank(50));
    expect(result(state)).not.toBeNull();
  });

  it('counts the first player to reach the score, even later in the order', () => {
    // Bob reaches 10,000 first; the round ends after Cy and Ann.
    let state = play(three(), bank(50), bank(10_000));
    expect(finalRoundStart(state)).toBe(1);
    state = play(state, bank(50));
    expect(result(state)).toBeNull();
    state = play(state, bank(50));
    expect(result(state)).toEqual({ winners: [BOB] });
  });
});

describe('farkle winner', () => {
  it('is the highest score (Highest score wins)', () => {
    // Ann 10,100, Bob 10,400, Cy 8,000.
    const state = play(three(), bank(9700), bank(5000), bank(8000), bank(400), bank(5400), farkle);
    expect(score(state)).toEqual([10_100, 10_400, 8000]);
    expect(result(state)).toEqual({ winners: [BOB] });
  });

  it('gives more than one winner on a tie (Tie)', () => {
    const two = initialState(['Ann', 'Bob']);
    // Ann 10,100 and Bob 10,100: 100 each, then 10,000 each.
    const state = play(two, bank(100), bank(100), bank(10_000), bank(10_000));
    expect(score(state)).toEqual([10_100, 10_100]);
    expect(result(state)).toEqual({ winners: [ANN, BOB] });
  });

  it('accepts no action after a result', () => {
    const two = initialState(['Ann', 'Bob']);
    const finished = play(two, bank(10_000), bank(50));
    expect(result(finished)).not.toBeNull();
    for (const action of [add(50), bank(50), farkle]) {
      expect(play(finished, action)).toBe(finished);
    }
  });
});

describe('farkle points limit', () => {
  it('has no upper limit (Large points accepted)', () => {
    expect(isValidPoints(WINNING_SCORE + 50)).toBe(true);
    expect(isValidPoints(50_000)).toBe(true);
  });

  it('banks a large entry', () => {
    const state = play(three(), bank(50_000));
    expect(score(state)[ANN]).toBe(50_000);
  });
});

describe('farkle isState', () => {
  const names = ['Ann', 'Bob', 'Cy'];

  it('accepts new and played states', () => {
    expect(isState(three(), names)).toBe(true);
    expect(isState(play(three(), add(500), bank(200), farkle), names)).toBe(true);
  });

  it('rejects a player count that does not match the names', () => {
    expect(isState(three(), ['Ann', 'Bob'])).toBe(false);
  });

  it.each([
    ['null', null],
    ['an empty object', {}],
    ['a null buffer', { playerCount: 2, turns: [], current: null }],
    ['a turn without parts', { playerCount: 2, turns: [{ farkled: true }], current: [] }],
    ['no players', { playerCount: 0, turns: [], current: [] }],
    ['too many players', { playerCount: 11, turns: [], current: [] }],
    ['text points', { playerCount: 2, turns: [], current: ['500'] }],
  ])('rejects %s', (_label, state) => {
    expect(isState(state, names)).toBe(false);
  });
});

describe('soleLeader', () => {
  it.each([
    [[500, 300, 0], 0],
    [[300, 0, 500], 2],
    [[500, 300, 500], null],
    [[0, 0], null],
    [[], null],
    [[NaN, 100], null],
  ])('of %j is %j', (totals, leader) => {
    expect(soleLeader(totals)).toBe(leader);
  });
});

describe('undonePoints', () => {
  const turn = (parts: number[], farkled = false) => ({ parts, farkled });
  const state = (turns: ReturnType<typeof turn>[], current: number[] = []): FarkleState => ({
    playerCount: 2,
    turns,
    current,
  });

  it.each([
    ['a Bank of typed points', state([turn([300])]), state([]), 300],
    ['a Bank with a buffer', state([turn([500, 200])]), state([], [500]), 200],
    ['a Bank of the buffer only', state([turn([500])]), state([], [500]), null],
    ['an Add', state([], [500, 350]), state([], [500]), 350],
    ['a Farkle', state([turn([500], true)]), state([], [500]), null],
    ['a new Bank', state([]), state([turn([300])]), undefined],
    ['a new Add', state([]), state([], [300]), undefined],
    ['no change', state([turn([300])]), state([turn([300])]), undefined],
  ])('after %s', (_, before, after, expected) => {
    expect(undonePoints(before, after)).toBe(expected);
  });
});
