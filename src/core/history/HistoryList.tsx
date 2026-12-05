import { useId, useState } from 'preact/hooks';
import { useCore } from '../context';
import { unreadableMessage, winnersText } from '../text';
import { historyItems } from './history';
import type { HistoryItem } from './history';

const formatScore = (score: number) => score.toLocaleString('en-US');

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

/** Saved games, newest first. All games, or only those of `game`. */
export function HistoryList({ game }: { game?: string }) {
  const { store } = useCore();
  const [, refresh] = useState(0);
  const headingId = useId();
  const items = historyItems(store, game);

  const remove = (item: HistoryItem) => {
    if (!window.confirm('Delete this game? This cannot be undone.')) return;
    store.remove(item.id);
    refresh((n) => n + 1);
  };

  return (
    <section>
      <h2 id={headingId}>Saved games</h2>
      {items.length === 0 ? (
        <p>No games yet.</p>
      ) : (
        <ul aria-labelledby={headingId}>
          {items.map((item) => (
            <li key={item.id}>
              <Entry item={item} />
              <button type="button" onClick={() => remove(item)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Entry({ item }: { item: HistoryItem }) {
  const date = <time dateTime={item.updatedAt}>{formatDate(item.updatedAt)}</time>;
  if (item.kind === 'unreadable') {
    return (
      <div>
        <p>
          <strong>{item.game || 'Unknown game'}</strong> · {date}
        </p>
        {item.players.length > 0 && <p>{item.players.join(', ')}</p>}
        <p>Cannot be opened. {unreadableMessage[item.reason]}</p>
      </div>
    );
  }
  return (
    <div>
      <a href={`/${item.entry.id}?id=${encodeURIComponent(item.id)}`}>
        <strong>{item.entry.name}</strong> · {date}
      </a>
      <ul>
        {item.players.map((name, index) => (
          <li key={index}>
            {name} {formatScore(item.scores[index] ?? 0)}
          </li>
        ))}
      </ul>
      <p>
        {item.finished ? 'Finished' : 'In progress'}
        {item.winners.length > 0 && ` · ${winnersText(item.winners)}`}
      </p>
    </div>
  );
}
