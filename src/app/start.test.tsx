import { fireEvent, screen } from '@testing-library/preact';
import { render } from 'preact';
import { createRecordStore } from '../core/records/store';
import { games } from '../games/registry';
import { farkle } from '../games/farkle';
import { MemoryStorage } from '../test/memoryStorage';
import { startApp } from './start';

describe('startApp', () => {
  let root: HTMLElement;

  beforeEach(() => {
    window.history.replaceState(null, '', '/');
    root = document.createElement('div');
    document.body.append(root);
  });

  afterEach(() => {
    render(null, root);
    root.remove();
  });

  it('repairs the index, so a game whose index entry was missing is listed', () => {
    const storage = new MemoryStorage();
    createRecordStore({ storage, games }).create(farkle, ['Ann', 'Bob']);
    storage.setItem('scorecard:index', '[]');

    startApp(root, storage);
    fireEvent.click(screen.getByRole('button', { name: /^Saved games/ }));

    expect(screen.getByRole('link', { name: /Farkle ·/ })).toBeInTheDocument();
    expect(screen.queryByText('No games yet.')).not.toBeInTheDocument();
  });

  it('keeps undo when the page is reloaded (Reload keeps undo)', () => {
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games }).create(farkle, ['Ann', 'Bob']);
    window.history.replaceState(null, '', `/farkle?id=${record.id}`);
    startApp(root, storage);
    fireEvent.click(screen.getByRole('button', { name: 'Farkle' }));
    render(null, root);
    startApp(root, storage);
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText("Ann's turn")).toBeInTheDocument();
  });

  it('still starts when the repaired index cannot be written', () => {
    const storage = new MemoryStorage();
    createRecordStore({ storage, games }).create(farkle, ['Ann', 'Bob']);
    storage.setItem('scorecard:index', '[]');
    storage.failWrites = true;

    startApp(root, storage);

    expect(screen.getByRole('heading', { level: 1, name: 'Scorecard' })).toBeInTheDocument();
  });

  it('starts and lists a game whose state cannot be read (State the game cannot read)', () => {
    const storage = new MemoryStorage();
    const record = createRecordStore({ storage, games }).create(farkle, ['Ann', 'Bob']);
    storage.setItem(`scorecard:game:${record.id}`, JSON.stringify({ ...record, state: {} }));
    storage.removeItem('scorecard:index');

    startApp(root, storage);
    fireEvent.click(screen.getByRole('button', { name: /^Saved games/ }));

    expect(screen.getByText(/cannot be opened/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });
});
