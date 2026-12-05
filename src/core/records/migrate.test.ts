import { migrateState, MissingMigrationError } from './migrate';

const migrations = {
  1: (s: unknown) => ({ ...(s as object), b: 2 }),
  2: (s: unknown) => ({ ...(s as object), c: 3 }),
};

describe('migrateState', () => {
  it('applies a chain of migrations in order (1 to 2 to 3)', () => {
    const calls: number[] = [];
    const tracked = {
      1: (s: unknown) => (calls.push(1), migrations[1](s)),
      2: (s: unknown) => (calls.push(2), migrations[2](s)),
    };
    expect(migrateState({ a: 1 }, 1, 3, tracked)).toEqual({ a: 1, b: 2, c: 3 });
    expect(calls).toEqual([1, 2]);
  });

  it('starts from the given version', () => {
    expect(migrateState({ a: 1, b: 2 }, 2, 3, migrations)).toEqual({ a: 1, b: 2, c: 3 });
  });

  it('returns the state unchanged at the current version', () => {
    const state = { a: 1 };
    expect(migrateState(state, 3, 3, migrations)).toBe(state);
  });

  it('throws when a step is missing', () => {
    expect(() => migrateState({}, 1, 3, { 1: migrations[1] })).toThrow(MissingMigrationError);
    expect(() => migrateState({}, 1, 2, undefined)).toThrow(/from version 1/);
  });
});
