import { useLocation } from 'preact-iso';
import type { ComponentChildren } from 'preact';
import { useEffect, useErrorBoundary, useRef, useState } from 'preact/hooks';
import type { GameEntry } from '../../games/types';
import { useCore } from '../context';
import type { RecordStore } from '../records/store';
import type { GameRecord } from '../records/types';
import { unreadableMessage, winnersText } from '../text';
import { useGameSession } from './useGameSession';

/** Shown in place of the board when game code fails on the current state. */
function GameFailed({ canUndo }: { canUndo: boolean }) {
  return (
    <div>
      <h2>Game cannot be shown</h2>
      <p>
        {canUndo
          ? 'The game could not show this state. Undo the last step, or reload the page.'
          : 'This version of the app cannot show this game. Delete it below, or go back to the game list.'}
      </p>
    </div>
  );
}

/**
 * Catches a board that fails while it renders, so the page shows `GameFailed`
 * instead of going blank. The board stays mounted between actions, so its
 * fields keep focus. After a failure, the next state (`resetKey` changes, for
 * example after Undo) clears the error and shows the board again.
 */
function BoardBoundary({
  resetKey,
  canUndo,
  children,
}: {
  resetKey: number;
  canUndo: boolean;
  children: ComponentChildren;
}) {
  const [error, resetError] = useErrorBoundary();
  const failedAt = useRef<number | null>(null);
  if (error && failedAt.current === null) failedAt.current = resetKey;
  useEffect(() => {
    if (error && failedAt.current !== resetKey) {
      failedAt.current = null;
      resetError();
    }
  }, [error, resetKey, resetError]);
  return error ? <GameFailed canUndo={canUndo} /> : <>{children}</>;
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
          <GameFailed canUndo={session.canUndo} />
        ) : (
          <BoardBoundary resetKey={session.version} canUndo={session.canUndo}>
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
