import { useLocation } from 'preact-iso';
import type { ComponentChildren } from 'preact';
import { useErrorBoundary, useState } from 'preact/hooks';
import type { GameEntry } from '../../games/types';
import { useCore } from '../context';
import type { RecordStore } from '../records/store';
import type { GameRecord } from '../records/types';
import { unreadableMessage, winnersText } from '../text';
import { useGameSession } from './useGameSession';

/** Shown in place of the board when game code fails on the current state. */
function GameFailed() {
  return (
    <div>
      <h2>Game cannot be shown</h2>
      <p>The game could not show this state. Undo the last step, or reload the page.</p>
    </div>
  );
}

/**
 * Catches a board that fails while it renders, so the page shows `GameFailed`
 * instead of going blank. Key it on the session version: a new state gets a
 * fresh boundary, so Undo brings the board back.
 */
function BoardBoundary({ children }: { children: ComponentChildren }) {
  const [error] = useErrorBoundary();
  return error ? <GameFailed /> : <>{children}</>;
}

/** No frame or spacing until shared styles exist in `src/ui/`. */
const plainFieldset = { border: 0, padding: 0, margin: 0, minWidth: 0 };

/** Loads the record once per id, so undo starts empty each time a game is opened. */
export function GameView({ entry, id }: { entry: GameEntry; id: string }) {
  const { store } = useCore();
  const [loaded] = useState(() => store.load(id, { game: entry.id }));

  if (loaded.status === 'missing') {
    return (
      <section>
        <h2>Game not found</h2>
        <p>
          There is no saved game with this address. Go to <a href={`/${entry.id}`}>{entry.name}</a>.
        </p>
      </section>
    );
  }
  if (loaded.status === 'unreadable') {
    return (
      <section>
        <h2>Game cannot be opened</h2>
        <p>{unreadableMessage[loaded.reason]}</p>
      </section>
    );
  }
  return <OpenGame store={store} entry={entry} record={loaded.record} />;
}

function OpenGame({
  store,
  entry,
  record: initial,
}: {
  store: RecordStore;
  entry: GameEntry;
  record: GameRecord;
}) {
  const { route } = useLocation();
  const session = useGameSession(store, entry, initial);
  const { record, result } = session;
  const Board = entry.Board;

  const remove = () => {
    if (!window.confirm('Delete this game? This cannot be undone.')) return;
    store.remove(record.id);
    route(`/${entry.id}`);
  };

  const winners = result
    ? result.winners.map((index) => record.players[index] ?? `Player ${index + 1}`)
    : [];

  return (
    <section>
      {session.saveError && (
        <div role="alert">
          <p>{session.saveError.message}</p>
          {session.conflict && (
            <button type="button" onClick={() => window.location.reload()}>
              Reload
            </button>
          )}
        </div>
      )}
      <p>
        <strong>{session.finished ? 'Finished' : 'In progress'}</strong>
      </p>
      {winners.length > 0 && <p>{winnersText(winners)}</p>}
      {/* A disabled fieldset disables every control of the board after a conflict. */}
      <fieldset disabled={session.conflict} style={plainFieldset}>
        {session.gameError ? (
          <GameFailed />
        ) : (
          <BoardBoundary key={session.version}>
            <Board state={record.state} dispatch={session.dispatch} players={record.players} />
          </BoardBoundary>
        )}
        <button type="button" onClick={session.undo} disabled={!session.canUndo}>
          Undo
        </button>
        {/* With a result the game is finished either way; Undo is how to reopen it. */}
        {result === null && (
          <button type="button" onClick={() => session.setFinished(!record.finished)}>
            {record.finished ? 'Mark in progress' : 'Mark finished'}
          </button>
        )}
      </fieldset>
      <div>
        <button type="button" onClick={remove}>
          Delete game
        </button>
      </div>
    </section>
  );
}
