import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import styles from './Menu.module.css';

/**
 * A small `<details>` menu (design Decision 6). The items render only while it
 * is open. Escape, a tap outside, or choosing an item closes it.
 */
export function Menu({ label, children }: { label: string; children: ComponentChildren }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDetailsElement>(null);

  /** Closes the menu and puts focus back on its toggle, so it does not drop to <body>. */
  const close = () => {
    setOpen(false);
    root.current?.querySelector('summary')?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const onPointer = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <details ref={root} class={styles.menu} open={open}>
      <summary
        class={styles.toggle}
        onClick={(event) => {
          // The state, not the browser, decides whether the menu is open.
          event.preventDefault();
          setOpen((value) => !value);
        }}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="5" cy="12" r="2" fill="currentColor" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <circle cx="19" cy="12" r="2" fill="currentColor" />
        </svg>
        <span class="visually-hidden">{label}</span>
      </summary>
      {open && (
        // Clicks bubble here after the item's own handler, so choosing an item closes the menu.
        <div class={styles.panel} onClick={close}>
          {children}
        </div>
      )}
    </details>
  );
}
