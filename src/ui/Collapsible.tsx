import type { ComponentChildren } from 'preact';
import styles from './Collapsible.module.css';

/**
 * A native `<details>` section with a title and a count (design Decision 7).
 * It never sets `open`, so it starts collapsed every time it mounts.
 */
export function Collapsible({
  title,
  count,
  headingId,
  children,
}: {
  title: string;
  count: number;
  /** Id of the title heading, so a list inside can be labelled by it. */
  headingId?: string;
  children: ComponentChildren;
}) {
  return (
    <details class={styles.section}>
      <summary class={styles.summary}>
        <h2 id={headingId} class={styles.title}>
          {title}
        </h2>
        <span class={styles.count}>{count}</span>
        <svg class={styles.arrow} viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M6 9l6 6 6-6"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </summary>
      <div class={styles.body}>{children}</div>
    </details>
  );
}
