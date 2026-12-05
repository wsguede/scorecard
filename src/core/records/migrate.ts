import type { Migration } from '../../games/types';

export class MissingMigrationError extends Error {
  constructor(readonly fromVersion: number) {
    super(`No migration from version ${fromVersion}`);
    this.name = 'MissingMigrationError';
  }
}

/**
 * Applies a module's migrations in order, from `fromVersion` up to `toVersion`.
 * `migrations[n]` turns a version n state into a version n + 1 state.
 */
export function migrateState(
  state: unknown,
  fromVersion: number,
  toVersion: number,
  migrations: Readonly<Record<number, Migration>> | undefined,
): unknown {
  let current = state;
  for (let version = fromVersion; version < toVersion; version++) {
    const step = migrations?.[version];
    if (!step) throw new MissingMigrationError(version);
    current = step(current);
  }
  return current;
}
