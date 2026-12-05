import { render } from '@testing-library/preact';
import { App } from '../app/App';
import { createRecordStore } from '../core/records/store';
import type { GameEntry } from '../games/types';
import { counterGame, tallyGame } from './counterGame';
import { MemoryStorage } from './memoryStorage';

/** Renders the whole app at `url` over an in-memory storage, with test games by default. */
export function renderApp(
  url: string,
  {
    storage = new MemoryStorage(),
    games = [counterGame, tallyGame],
  }: { storage?: MemoryStorage; games?: readonly GameEntry[] } = {},
) {
  window.history.replaceState(null, '', url);
  let time = Date.parse('2026-03-01T12:00:00.000Z');
  const store = createRecordStore({ storage, games, now: () => new Date((time += 1000)) });
  const view = render(<App services={{ store, games }} />);
  return { ...view, storage, store, games };
}

export const currentUrl = () => `${window.location.pathname}${window.location.search}`;
