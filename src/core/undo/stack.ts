/** The most undo steps kept. The oldest step is dropped beyond this. */
export const UNDO_LIMIT = 100;

/** Earlier states, oldest first. The store keeps it for a reload (ADR 0026). Never mutated. */
export type UndoStack<State> = readonly State[];

export const emptyStack: UndoStack<never> = Object.freeze([]);

export function push<State>(stack: UndoStack<State>, state: State): UndoStack<State> {
  const next = [...stack, state];
  return next.length > UNDO_LIMIT ? next.slice(next.length - UNDO_LIMIT) : next;
}

/** The most recent state and the stack without it, or `undefined` when empty. */
export function pop<State>(
  stack: UndoStack<State>,
): { state: State; stack: UndoStack<State> } | undefined {
  if (stack.length === 0) return undefined;
  return { state: stack[stack.length - 1] as State, stack: stack.slice(0, -1) };
}
