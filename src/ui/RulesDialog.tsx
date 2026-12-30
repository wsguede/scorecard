import type { ComponentType } from 'preact';
import { useEffect, useId, useRef, useState } from 'preact/hooks';
import styles from './RulesDialog.module.css';

/**
 * The info icon in the top bar and the game's rules it opens (`game-modules`
 * spec). The rules show over the page in a modal `<dialog>`, so the open game
 * stays mounted and keeps its typed points and undo history. The browser closes
 * it on Escape and puts focus back on the icon.
 */
export function RulesDialog({ name, Rules }: { name: string; Rules: ComponentType }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const title = `${name} rules`;

  useEffect(() => {
    if (open && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [open]);

  const close = () => dialog.current?.close();

  return (
    <>
      <button
        type="button"
        class={styles.icon}
        aria-label={title}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" />
          <circle cx="12" cy="7.8" r="1.3" fill="currentColor" />
          <path d="M12 11.2v5.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        class={styles.dialog}
        aria-labelledby={titleId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // The content fills the dialog, so only the backdrop has the dialog as its target.
          if (event.target === event.currentTarget) close();
        }}
      >
        {open && (
          <div class={styles.content}>
            <div class={styles.header}>
              <h2 id={titleId}>{title}</h2>
              <button type="button" onClick={close}>
                Close
              </button>
            </div>
            <div class={styles.body}>
              <Rules />
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
