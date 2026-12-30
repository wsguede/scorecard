import { useLocation, useRoute } from 'preact-iso';
import { useCore } from '../../core/context';
import { HistoryList } from '../../core/history/HistoryList';
import { GameView } from '../../core/session/GameView';
import { NewGameSetup } from '../../core/setup/NewGameSetup';
import { RulesDialog } from '../../ui/RulesDialog';
import { ThemeScope } from '../../ui/ThemeScope';
import { TopBar } from '../../ui/TopBar';
import { NotFound } from './NotFound';

/**
 * `/<game>`: setup and history. `/<game>?from=<id>`: the same, with the players
 * of that game filled in. `/<game>?id=<id>`: the open game.
 */
export function GamePage() {
  const { params, query } = useRoute();
  const { route } = useLocation();
  const { games, store } = useCore();
  const entry = games.find((game) => game.id === params.game);
  if (!entry) return <NotFound />;

  // The keys start each game afresh. The router keeps this page mounted from one
  // game to another (browser back or forward), and names or errors would stay.
  // The open game renders its own top bar, inside the game's theme.
  if (query.id) return <GameView key={`${entry.id}:${query.id}`} entry={entry} id={query.id} />;

  const start = (players: string[]) => {
    const record = store.create(entry, players);
    route(`/${entry.id}?id=${encodeURIComponent(record.id)}`);
  };

  const earlier = query.from ? store.load(query.from, { game: entry.id }) : null;

  return (
    <ThemeScope key={entry.id} id={entry.id} theme={entry.theme}>
      <TopBar
        title={entry.name}
        back={{ href: '/', label: 'home' }}
        actions={entry.Rules && <RulesDialog name={entry.name} Rules={entry.Rules} />}
      />
      <main class="page">
        <NewGameSetup
          key={query.from ?? ''}
          entry={entry}
          players={earlier?.status === 'ok' ? earlier.record.players : []}
          onStart={start}
        />
        <HistoryList game={entry.id} />
      </main>
    </ThemeScope>
  );
}
