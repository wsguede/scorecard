import type { ComponentChildren } from 'preact';
import styles from './TopBar.module.css';

export interface BackTarget {
  href: string;
  /** What the link goes to, for example "home" or "Farkle". The link is named "Back to <label>". */
  label: string;
}

/**
 * The bar at the top of every page (`app-shell` spec). Back is a plain link one
 * level up, not `history.back()`: a page opened from a bookmark has no history
 * entry to go back to.
 */
export function TopBar({
  title,
  back,
  actions,
}: {
  title: string;
  back?: BackTarget;
  /** Controls at the end of the bar, for example the game menu. */
  actions?: ComponentChildren;
}) {
  return (
    <header class={styles.bar}>
      <div class={styles.inner}>
        {back ? (
          <a class={styles.back} href={back.href} aria-label={`Back to ${back.label}`}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                stroke-width="2.4"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </a>
        ) : (
          <span class={styles.spacer} aria-hidden="true" />
        )}
        <h1 class={styles.title}>{title}</h1>
        <div class={styles.actions}>{actions}</div>
      </div>
    </header>
  );
}
