import { emptyStack, pop, push, UNDO_LIMIT } from './stack';

describe('undo stack', () => {
  it('starts empty', () => {
    expect(emptyStack.length).toBe(0);
    expect(pop(emptyStack)).toBeUndefined();
  });

  it('pops the most recent state first', () => {
    const stack = push(push(emptyStack, 'a'), 'b');
    const first = pop(stack);
    expect(first?.state).toBe('b');
    const second = pop(first!.stack);
    expect(second?.state).toBe('a');
    expect(second?.stack).toHaveLength(0);
  });

  it('never changes the stack it receives', () => {
    const stack = Object.freeze(push(emptyStack, 'a'));
    const pushed = push(stack, 'b');
    expect(stack).toEqual(['a']);
    expect(pushed).toEqual(['a', 'b']);
    pop(pushed);
    expect(pushed).toEqual(['a', 'b']);
  });

  it(`keeps at most ${UNDO_LIMIT} states and drops the oldest`, () => {
    let stack = emptyStack as readonly number[];
    for (let i = 0; i < UNDO_LIMIT + 5; i++) stack = push(stack, i);
    expect(stack).toHaveLength(UNDO_LIMIT);
    expect(stack[0]).toBe(5);
    expect(stack.at(-1)).toBe(UNDO_LIMIT + 4);
  });

  it('allows at least 100 steps', () => {
    expect(UNDO_LIMIT).toBeGreaterThanOrEqual(100);
  });
});
