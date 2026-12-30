import { useLocation } from 'preact-iso';
import type { ComponentChildren } from 'preact';
import { useEffect, useErrorBoundary, useRef, useState } from 'preact/hooks';
import type { GameEntry } from '../../games/types';
import { useCore } from '../context';
import type { RecordStore } from '../records/store';
import type { GameRecord } from '../records/types';
import { Menu } from '../../ui/Menu';
import { RulesDialog } from '../../ui/RulesDialog';
import { ThemeScope } from '../../ui/ThemeScope';
import { TopBar } from '../../ui/TopBar';
import { unreadableMessage, winnersText } from '../text';
import styles from './GameView.module.css';
import { useGameSession } from './useGameSession';

/**
 * The open game's page: top bar and content, inside the game's theme. Back goes
 * up to the game's page.
 */
function GameFrame({
  entry,
  menu,
  children,
}: {
  entry: GameEntry;
  /** Items of the top bar's game menu. */
  menu?: ComponentChildren;
  children: ComponentChildren;
}) {
  return (
    <ThemeScope id={entry.id} theme={entry.theme}>
      <TopBar
        title={entry.name}
        back={{ href: `/${entry.id}`, label: entry.name }}
        actions={
          <>
            {entry.Rules && <RulesDialog name={entry.name} Rules={entry.Rules} />}
            {menu && <Menu label="Game menu">{menu}</Menu>}
          </>
        }
      />
      <main class={`page ${styles.open}`}>{children}</main>
    </ThemeScope>
  );
}

/** Shown in place of the board when game code fails on the current state. */
function GameFailed({ canUndo }: { canUndo: boolean }) {
  return (
    <div class={styles.failed}>
      <h2>Game cannot be shown</h2>
      <p>
        {canUndo
          ? 'The game could not show this state. Undo the last step, or reload the page.'
          : 'This version of the app cannot show this game. Delete it from the game menu, or go back to the game list.'}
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

/** Loads the record once per id, so undo starts empty each time a game is opened. */
export function GameView({ entry, id }: { entry: GameEntry; id: string }) {
  const { store } = useCore();
  const [loaded] = useState(() => store.load(id, { game: entry.id }));

  if (loaded.status === 'missing') {
    return (
      <GameFrame entry={entry}>
        <section>
          <h2>Game not found</h2>
          <p>
            There is no saved game with this address. Go to{' '}
            <a class={styles.link} href={`/${entry.id}`}>
              {entry.name}
            </a>
            .
          </p>
        </section>
      </GameFrame>
    );
  }
  if (loaded.status === 'unreadable') {
    return (
      <GameFrame entry={entry}>
        <section>
          <h2>Game cannot be opened</h2>
          <p>{unreadableMessage[loaded.reason]}</p>
        </section>
      </GameFrame>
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
    <GameFrame
      entry={entry}
      menu={
        <button type="button" class="danger" onClick={remove}>
          Delete game
        </button>
      }
    >
      {session.saveError && (
        <div role="alert" class={styles.alert}>
          <p>{session.saveError.message}</p>
          {session.conflict && (
            <button type="button" onClick={() => window.location.reload()}>
              Reload
            </button>
          )}
        </div>
      )}
      <div class={styles.status}>
        <p>
          <strong class={styles.pill}>{session.finished ? 'Finished' : 'In progress'}</strong>
        </p>
        {winners.length > 0 && <p class={styles.winners}>{winnersText(winners)}</p>}
        {session.locked && result === null && (
          <p>Scores are locked. Mark the game in progress to change them.</p>
        )}
      </div>
      {/* A disabled fieldset disables every control of the board after a conflict. */}
      <fieldset class={styles.lock} disabled={session.conflict}>
        {/* Only the board: "Mark in progress" below must stay enabled to unlock it. */}
        <fieldset class={styles.lock} disabled={session.locked}>
          <div class={styles.board}>
            {session.gameError ? (
              <GameFailed canUndo={session.canUndo} />
            ) : (
              <BoardBoundary resetKey={session.version} canUndo={session.canUndo}>
                <Board
                  state={record.state}
                  dispatch={session.dispatch}
                  players={record.players}
                  finished={session.finished}
                />
              </BoardBoundary>
            )}
          </div>
        </fieldset>
        <div class={styles.controls}>
          <button type="button" onClick={session.undo} disabled={!session.canUndo}>
            Undo
          </button>
          {/* With a result the game is finished either way; Undo is how to reopen it. */}
          {result === null && (
            <button type="button" onClick={() => session.setFinished(!record.finished)}>
              {record.finished ? 'Mark in progress' : 'Mark finished'}
            </button>
          )}
          {session.finished && (
            <button
              type="button"
              class="primary"
              onClick={() => route(`/${entry.id}?from=${encodeURIComponent(record.id)}`)}
            >
              New game
            </button>
          )}
        </div>
      </fieldset>
    </GameFrame>
  );
}
