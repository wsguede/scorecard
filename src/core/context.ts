import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import { games as registeredGames } from '../games/registry';
import type { GameEntry } from '../games/types';
import { createRecordStore } from './records/store';
import type { RecordStore } from './records/store';

/** What core pages need: the record store, the registered games, and a clock. Tests inject their own. */
export interface CoreServices {
  store: RecordStore;
  games: readonly GameEntry[];
  /** The current time, for rules such as the Continue card's 72 hours. */
  now: () => Date;
}

/** Reading `sessionStorage` throws when the browser blocks it. Undo then ends with the page. */
function sessionStorageOrNull(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function createDefaultServices(storage: Storage = window.localStorage): CoreServices {
  return {
    store: createRecordStore({ storage, session: sessionStorageOrNull(), games: registeredGames }),
    games: registeredGames,
    now: () => new Date(),
  };
}

export const CoreContext = createContext<CoreServices | null>(null);

export function useCore(): CoreServices {
  const services = useContext(CoreContext);
  if (!services) throw new Error('useCore needs a CoreContext provider (see App)');
  return services;
}
