import { useState } from 'preact/hooks';
import { useCore } from '../../core/context';
import { ContinueCard } from '../../core/history/ContinueCard';
import { HistoryList } from '../../core/history/HistoryList';
import { themeProps } from '../../ui/ThemeScope';
import { TopBar } from '../../ui/TopBar';
import styles from './Home.module.css';

export function Home() {
  const { games } = useCore();
  // A delete in the saved games can remove the game the Continue card shows.
  const [, setRevision] = useState(0);
  const refresh = () => setRevision((n) => n + 1);
  return (
    <>
      <TopBar title="Scorecard" />
      <main class="page">
        <ContinueCard />
        <section class={styles.games} aria-labelledby="pick-a-game">
          <h2 id="pick-a-game">Pick a game</h2>
          <ul class={styles.tiles}>
            {games.map(({ id, name, theme, Art }) => (
              <li key={id}>
                <a
                  class={`${styles.tile} ${theme ? styles.themed : ''}`}
                  href={`/${id}`}
                  {...themeProps(id, theme)}
                >
                  {Art ? (
                    <span class={styles.art} aria-hidden="true">
                      <Art />
                    </span>
                  ) : (
                    <span class={styles.badge} aria-hidden="true">
                      {name.charAt(0)}
                    </span>
                  )}
                  <span class={styles.name}>{name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
        <HistoryList onChange={refresh} />
      </main>
    </>
  );
}
