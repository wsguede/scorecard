import { themeProps } from '../../ui/ThemeScope';
import { useCore } from '../context';
import { continueItem, historyItems } from './history';
import { formatScore } from './HistoryList';
import styles from './ContinueCard.module.css';

/**
 * The home page's shortcut to the newest unfinished game of the last 72 hours
 * (`game-history` spec). Renders nothing when there is no such game.
 */
export function ContinueCard() {
  const { store, now } = useCore();
  const item = continueItem(historyItems(store), now());
  if (!item) return null;

  return (
    <a
      class={styles.card}
      href={`/${item.entry.id}?id=${encodeURIComponent(item.id)}`}
      {...themeProps(item.entry.id, item.entry.theme)}
    >
      <span class={styles.label}>
        <span class={styles.pill}>Continue</span>
      </span>
      <span class={styles.game}>{item.entry.name}</span>
      <span class={styles.scores}>
        {item.players.map((name, index) => (
          <span key={index} class={styles.player}>
            <span>{name}</span> <strong>{formatScore(item.scores[index] ?? 0)}</strong>
          </span>
        ))}
      </span>
      <svg class={styles.arrow} viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        <path
          d="M9 5l7 7-7 7"
          fill="none"
          stroke="currentColor"
          stroke-width="2.4"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </a>
  );
}
