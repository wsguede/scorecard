import { useLocation, useRoute } from 'preact-iso';
import { useCore } from '../../core/context';
import { HistoryList } from '../../core/history/HistoryList';
import { GameView } from '../../core/session/GameView';
import { NewGameSetup } from '../../core/setup/NewGameSetup';
import { NotFound } from './NotFound';

/** `/<game>`: setup and history. `/<game>?id=<id>`: the open game. */
export function GamePage() {
  const { params, query } = useRoute();
  const { route } = useLocation();
  const { games, store } = useCore();
  const entry = games.find((game) => game.id === params.game);
  if (!entry) return <NotFound />;

  const start = (players: string[]) => {
    const record = store.create(entry, players);
    route(`/${entry.id}?id=${encodeURIComponent(record.id)}`);
  };

  return (
    <section>
      <nav>
        <a href="/">Home</a>
        {query.id && <a href={`/${entry.id}`}>{`All ${entry.name} games`}</a>}
      </nav>
      <h1>{entry.name}</h1>
      {query.id ? (
        <GameView key={query.id} entry={entry} id={query.id} />
      ) : (
        <>
          <NewGameSetup entry={entry} onStart={start} />
          <HistoryList game={entry.id} />
        </>
      )}
    </section>
  );
}
