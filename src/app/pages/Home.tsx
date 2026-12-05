import { useCore } from '../../core/context';
import { HistoryList } from '../../core/history/HistoryList';

export function Home() {
  const { games } = useCore();
  return (
    <section>
      <h1>Scorecard</h1>
      <h2>Pick a game</h2>
      <ul>
        {games.map((game) => (
          <li key={game.id}>
            <a href={`/${game.id}`}>{game.name}</a>
          </li>
        ))}
      </ul>
      <HistoryList />
    </section>
  );
}
