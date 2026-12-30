import { render } from '@testing-library/preact';
import { App } from '../app/App';
import { createRecordStore } from '../core/records/store';
import type { GameEntry } from '../games/types';
import { counterGame, tallyGame } from './counterGame';
import { MemoryStorage } from './memoryStorage';

/**
 * Renders the whole app at `url` over an in-memory storage, with test games by
 * default. Undo history goes to the real `sessionStorage`, so rendering again
 * with the same storage acts like a reload. Pass `now` to fix the clock the pages read (not the store's save times).
 */
export function renderApp(
  url: string,
  {
    storage = new MemoryStorage(),
    games = [counterGame, tallyGame],
    now = () => new Date(),
  }: { storage?: MemoryStorage; games?: readonly GameEntry[]; now?: () => Date } = {},
) {
  window.history.replaceState(null, '', url);
  let time = Date.parse('2026-03-01T12:00:00.000Z');
  const store = createRecordStore({
    storage,
    session: window.sessionStorage,
    games,
    now: () => new Date((time += 1000)),
  });
  const view = render(<App services={{ store, games, now }} />);
  return { ...view, storage, store, games };
}

export const currentUrl = () => `${window.location.pathname}${window.location.search}`;
