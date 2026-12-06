import type { ComponentChildren } from 'preact';
import { useId, useState } from 'preact/hooks';
import styles from './Collapsible.module.css';

/**
 * A section with a title and a count that opens and closes (design Decision 7).
 * The title is a heading with a disclosure button inside it, so screen readers
 * expose both; a heading inside `<summary>` is often hidden. It starts
 * collapsed every time it mounts.
 */
export function Collapsible({
  title,
  count,
  titleId,
  children,
}: {
  title: string;
  count: number;
  /** Id of the title text (without the count), so a list inside can be labelled by it. */
  titleId?: string;
  children: ComponentChildren;
}) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  return (
    <section class={styles.section} data-open={open ? 'true' : 'false'}>
      <h2 class={styles.heading}>
        <button
          type="button"
          class={styles.summary}
          aria-expanded={open ? 'true' : 'false'}
          aria-controls={bodyId}
          onClick={() => setOpen((value) => !value)}
        >
          <span id={titleId} class={styles.title}>
            {title}
          </span>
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
        </button>
      </h2>
      <div class={styles.body} id={bodyId} hidden={!open}>
        {children}
      </div>
    </section>
  );
}
