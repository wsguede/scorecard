import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { Collapsible } from '../../ui/Collapsible';
import { themeProps } from '../../ui/ThemeScope';
import { useCore } from '../context';
import { unreadableMessage, winnersText } from '../text';
import { historyItems } from './history';
import type { HistoryItem } from './history';
import styles from './HistoryList.module.css';

export const formatScore = (score: number) => score.toLocaleString('en-US');

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Saved games, newest first. All games, or only those of `game`. `onChange`
 * runs after a delete, so the page can refresh parts that read the same
 * records, such as the Continue card.
 */
export function HistoryList({ game, onChange }: { game?: string; onChange?: () => void }) {
  const { store } = useCore();
  const [, refresh] = useState(0);
  const titleId = useId();
  const items = historyItems(store, game);

  const list = useRef<HTMLUListElement>(null);
  /** After a delete: the entry whose Delete button gets focus, or null. */
  const focusEntry = useRef<number | null>(null);
  const empty = useRef<HTMLParagraphElement>(null);

  const remove = (item: HistoryItem, index: number) => {
    if (!window.confirm('Delete this game? This cannot be undone.')) return;
    store.remove(item.id);
    focusEntry.current = index;
    refresh((n) => n + 1);
    onChange?.();
  };

  // The removed Delete button took focus with it. Give it to the next entry, or
  // to the one before when the last entry went, or to the "No games yet." text
  // when none is left, so focus does not drop to <body>.
  useLayoutEffect(() => {
    const index = focusEntry.current;
    focusEntry.current = null;
    if (index === null) return;
    const entries = list.current?.children;
    if (!entries?.length) {
      empty.current?.focus();
      return;
    }
    const entry = entries[Math.min(index, entries.length - 1)];
    entry?.querySelector<HTMLButtonElement>(':scope > button')?.focus();
  });

  if (items.length === 0) {
    return (
      <p class="muted" ref={empty} tabIndex={-1}>
        No games yet.
      </p>
    );
  }

  return (
    <Collapsible title="Saved games" count={items.length} titleId={titleId}>
      <ul class={styles.list} aria-labelledby={titleId} ref={list}>
        {items.map((item, index) => (
          <li
            key={item.id}
            class={styles.entry}
            {...(item.kind === 'game' && themeProps(item.entry.id, item.entry.theme))}
          >
            <Entry item={item} />
            <button
              type="button"
              class={`danger ${styles.delete}`}
              onClick={() => remove(item, index)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </Collapsible>
  );
}

function Entry({ item }: { item: HistoryItem }) {
  const date = (
    <time class={styles.date} dateTime={item.updatedAt}>
      {formatDate(item.updatedAt)}
    </time>
  );
  if (item.kind === 'unreadable') {
    return (
      <div class={styles.body}>
        <p class={styles.head}>
          <strong>{item.game || 'Unknown game'}</strong> · {date}
        </p>
        {item.players.length > 0 && <p class="muted">{item.players.join(', ')}</p>}
        <p class={styles.broken}>Cannot be opened. {unreadableMessage[item.reason]}</p>
      </div>
    );
  }
  return (
    <div class={styles.body}>
      <a class={styles.head} href={`/${item.entry.id}?id=${encodeURIComponent(item.id)}`}>
        <strong>{item.entry.name}</strong> · {date}
      </a>
      <ul class={styles.scores}>
        {item.players.map((name, index) => (
          <li key={index}>
            <span>{name}</span> <strong>{formatScore(item.scores[index] ?? 0)}</strong>
          </li>
        ))}
      </ul>
      <p class={styles.status}>
        <span class={`${styles.pill} ${item.finished ? styles.finished : ''}`}>
          {item.finished ? 'Finished' : 'In progress'}
        </span>
        {item.winners.length > 0 && ` · ${winnersText(item.winners)}`}
      </p>
    </div>
  );
}
