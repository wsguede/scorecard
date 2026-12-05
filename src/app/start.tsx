import { render } from 'preact';
import { createDefaultServices } from '../core/context';
import { SaveError } from '../core/records/types';
import { App } from './App';

/** Brings the index back in step with the records (ADR 0006), then renders the app. */
export function startApp(root: HTMLElement, storage: Storage = window.localStorage): void {
  const services = createDefaultServices(storage);
  try {
    services.store.repair();
  } catch (error) {
    // Storage is full or blocked. Show the app anyway; repair runs again next start.
    if (!(error instanceof SaveError)) throw error;
  }
  render(<App services={services} />, root);
}
