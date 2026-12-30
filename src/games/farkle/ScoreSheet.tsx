import type { ComponentChildren, TargetedEvent } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { FarkleState, Turn } from './rules';
import styles from './ScoreSheet.module.css';

/** The sheet starts with this many round rows (`farkle` spec). */
export const START_ROWS = 3;
/** How many rounds the row window shows: 3, or 10 after the user scrolls up. */
const WINDOW_ROWS = { collapsed: START_ROWS, grown: 10 };

const format = (points: number) => points.toLocaleString('en-US');
const sum = (parts: readonly number[]) => parts.reduce((total, part) => total + part, 0);

function TurnCell({ turn }: { turn: Turn }) {
  const total = format(sum(turn.parts));
  if (turn.farkled) {
    return (
      <>
        <span class={styles.points}>Farkle</span>
        {sum(turn.parts) > 0 && <span class={styles.parts}>lost {total}</span>}
      </>
    );
  }
  return (
    <>
      <span class={styles.points}>{total}</span>
      {turn.parts.length > 1 && (
        // A no-break space before each +, so no line starts with a lone +.
        <span class={styles.parts}>{turn.parts.map(format).join('\u00a0+ ')}</span>
      )}
    </>
  );
}

/** Gives every element the same `scrollLeft`, so the strips and the rows scroll sideways together. */
function syncLeft(from: HTMLElement, others: (HTMLElement | null)[]) {
  for (const other of others) {
    if (other && other !== from && other.scrollLeft !== from.scrollLeft) {
      other.scrollLeft = from.scrollLeft;
    }
  }
}

/**
 * The paper-style sheet: one column per player, one row per round, filled from
 * the top down, totals at the bottom (design Decisions 11 and 16).
 *
 * Three parts scroll sideways together: the sticky top (`top`, then the names
 * strip), the row window, and the totals strip. The row window holds the only
 * semantic table; the strips repeat its header and totals for the eye and are
 * hidden from screen readers.
 */
export function ScoreSheet({
  state,
  players,
  totals,
  current,
  winner,
  top,
}: {
  state: FarkleState;
  players: readonly string[];
  totals: readonly number[];
  /** The current player's index, or `null` when the game is finished. */
  current: number | null;
  /** The player whose total is highlighted, or `null` for none. */
  winner: number | null;
  /** Shown above the names in the sticky top, for example the dice. */
  top?: ComponentChildren;
}) {
  const namesStrip = useRef<HTMLDivElement>(null);
  const rowWindow = useRef<HTMLDivElement>(null);
  const totalsStrip = useRef<HTMLDivElement>(null);
  const roundHeader = useRef<HTMLTableCellElement>(null);
  const toNewest = useRef(true);
  /** The window's bottom edge on screen before it shrinks, or null. */
  const bottomBefore = useRef<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [older, setOlder] = useState(false);

  const count = state.playerCount;
  const over = current === null;
  const nextRow = Math.floor(state.turns.length / count);
  const usedRows = over ? Math.ceil(state.turns.length / count) : nextRow + 1;
  const rowCount = Math.max(START_ROWS, usedRows);
  /** Index of each player's latest turn, or -1. */
  const latest = Array.from({ length: count }, () => -1);
  state.turns.forEach((_, index) => (latest[index % count] = index));

  /**
   * Sizes the window to whole rows: the newest 3, or 10 once grown. A row with
   * wrapped hot dice parts is taller than the others, so the CSS height alone
   * would cut the oldest row in view.
   */
  const fitRows = () => {
    const box = rowWindow.current;
    const body = box?.querySelector('tbody');
    if (!box || !body) return;
    const shown = expanded ? WINDOW_ROWS.grown : WINDOW_ROWS.collapsed;
    // Not offsetHeight: it rounds, and a few rounded rows would show a sliver of the next one.
    const heights = Array.from(body.rows, (row) => row.getBoundingClientRect().height);
    const total = sum(heights.slice(-shown));
    // No layout (for example in tests): keep the CSS height.
    box.style.maxHeight = total > 0 ? `${total}px` : '';
  };

  const strips = () => [namesStrip.current, rowWindow.current, totalsStrip.current];

  // After every turn: back to 3 rows, then scrolled to the newest round.
  useLayoutEffect(() => {
    const box = rowWindow.current;
    toNewest.current = true;
    bottomBefore.current = expanded && box ? box.getBoundingClientRect().bottom : null;
    setExpanded(false);
    // Only a new turn starts this, not a change of `expanded`.
  }, [state.turns.length]);

  useLayoutEffect(fitRows);

  // A turned phone or a larger text size can wrap the parts differently, with no
  // new render. The table changes size then, but not when the window does.
  useLayoutEffect(() => {
    const box = rowWindow.current;
    const table = box?.querySelector('table');
    if (!box || !table) return;
    const observer = new ResizeObserver(() => {
      fitRows();
      // The 3-row window always shows the newest rounds.
      if (!expanded) box.scrollTop = box.scrollHeight;
    });
    observer.observe(table);
    return () => observer.disconnect();
  }, [expanded]);

  // Scrolls only once the window is 3 rows tall again. While it is still 10
  // rows tall, the bottom is a different scroll position.
  useLayoutEffect(() => {
    const box = rowWindow.current;
    if (!box || expanded || !toNewest.current) return;
    toNewest.current = false;
    box.scrollTop = box.scrollHeight;
    setOlder(box.scrollTop > 0);
    // The window lost up to 7 rows. Move the page by the same amount, so the
    // turn box below (Bank, the points field) stays under the user's finger.
    if (bottomBefore.current !== null) {
      const moved = box.getBoundingClientRect().bottom - bottomBefore.current;
      bottomBefore.current = null;
      if (moved !== 0) window.scrollBy(0, moved);
    }
  }, [state.turns.length, expanded]);

  // The move above is the only one: with the browser's own scroll anchoring
  // (Chrome, Firefox; not Safari), Bank could move twice.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('overflow-anchor', 'none');
    return () => root.style.removeProperty('overflow-anchor');
  }, []);

  // Keeps the current player's column in view. Sets scrollLeft, not
  // scrollIntoView, so the page does not jump up or down.
  useLayoutEffect(() => {
    const box = rowWindow.current;
    const th = box?.querySelector<HTMLTableCellElement>('th[aria-current]');
    if (!box || !th) return;
    const pinned = roundHeader.current?.offsetWidth ?? 0;
    const left = th.offsetLeft - pinned;
    const right = th.offsetLeft + th.offsetWidth - box.clientWidth;
    if (box.scrollLeft > left) box.scrollLeft = left;
    else if (box.scrollLeft < right) box.scrollLeft = right;
    syncLeft(box, strips());
  }, [current, count]);

  /*
   * Only the user's own move toward older rounds grows the window: a wheel or
   * key up, or a finger dragging the rows down. A drop in scrollTop alone is
   * not enough: on iOS the bounce at the end of the rows also lowers it.
   */
  const grow = () => {
    const box = rowWindow.current;
    // Not scrollTop > 0: a sideways drag can reach the oldest round without growing the window.
    if (box && box.scrollHeight > box.clientHeight) setExpanded(true);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (['ArrowUp', 'PageUp', 'Home'].includes(event.key)) grow();
  };

  /*
   * A finger dragging the rows down grows the window. The move counts from
   * where the drag started, so a slow drag in small steps also counts. It is
   * reset when the finger turns back up. A mostly sideways swipe does not count.
   * Passive listeners, the wheel's too: none of them blocks the browser's own scrolling.
   */
  useEffect(() => {
    const box = rowWindow.current;
    if (!box) return;
    let start: { x: number; y: number } | null = null;
    let lastY = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY < 0) grow();
    };
    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      start = touch ? { x: touch.clientX, y: touch.clientY } : null;
      lastY = start?.y ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || !start) return;
      if (touch.clientY < lastY) start = { x: touch.clientX, y: touch.clientY };
      lastY = touch.clientY;
      const down = touch.clientY - start.y;
      const sideways = Math.abs(touch.clientX - start.x);
      if (down > 4 && down > sideways) grow();
    };
    box.addEventListener('wheel', onWheel, { passive: true });
    box.addEventListener('touchstart', onTouchStart, { passive: true });
    box.addEventListener('touchmove', onTouchMove, { passive: true });
    return () => {
      box.removeEventListener('wheel', onWheel);
      box.removeEventListener('touchstart', onTouchStart);
      box.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  const onWindowScroll = (event: TargetedEvent<HTMLDivElement, Event>) => {
    syncLeft(event.currentTarget, strips());
    setOlder(event.currentTarget.scrollTop > 0);
  };
  const onStripScroll = (event: TargetedEvent<HTMLDivElement, Event>) =>
    syncLeft(event.currentTarget, strips());

  const name = (index: number) => players[index] ?? `Player ${index + 1}`;
  const columns = Array.from({ length: count }, (_, player) => player);
  const widths = (
    <colgroup>
      <col class={styles.roundCol} />
      {columns.map((player) => (
        <col key={player} />
      ))}
    </colgroup>
  );
  const marker = (player: number) =>
    player === current && (
      <span class={styles.marker} aria-hidden="true">
        ▶
      </span>
    );

  return (
    <div class={styles.sheet} style={{ '--cols': String(count) }}>
      {/* A square backing in the page color, so nothing shows through the rounded corners. */}
      <div class={styles.topWrap} aria-hidden="true">
        <div class={styles.top}>
          {top}
          <div class={styles.strip} ref={namesStrip} onScroll={onStripScroll}>
            <table class={styles.grid}>
              {widths}
              <thead>
                <tr>
                  <th class={styles.round} />
                  {columns.map((player) => (
                    <th key={player} class={player === current ? styles.current : undefined}>
                      <span class={styles.head}>
                        {marker(player)}
                        <span class={styles.name}>{name(player)}</span>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
            </table>
          </div>
        </div>
      </div>

      <div
        class={styles.window}
        ref={rowWindow}
        onScroll={onWindowScroll}
        onKeyDown={onKeyDown}
        role="region"
        aria-label="Score sheet"
        tabIndex={0}
        data-expanded={expanded ? 'true' : 'false'}
        data-older={older ? 'true' : 'false'}
      >
        <table class={styles.grid}>
          <caption class="visually-hidden">Score sheet</caption>
          {widths}
          {/* For screen readers: the names strip above shows these to the eye. */}
          <thead class={styles.hiddenRow}>
            <tr>
              <th scope="col" ref={roundHeader}>
                <span class="visually-hidden">Round</span>
              </th>
              {columns.map((player) => (
                <th key={player} scope="col" aria-current={player === current ? 'true' : undefined}>
                  <span class="visually-hidden">
                    {marker(player)}
                    {name(player)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rowCount }, (_, row) => (
              <tr key={row}>
                <th scope="row" class={styles.round}>
                  {row + 1}
                </th>
                {columns.map((player) => {
                  const index = row * count + player;
                  const turn = state.turns[index];
                  const next = player === current && row === nextRow;
                  return (
                    <td
                      key={player}
                      class={next ? styles.next : player === current ? styles.current : undefined}
                    >
                      {turn &&
                        (index === latest[player] ? (
                          <TurnCell turn={turn} />
                        ) : (
                          <s>
                            <TurnCell turn={turn} />
                          </s>
                        ))}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          {/* For screen readers: the totals strip below shows these to the eye. */}
          <tfoot class={styles.hiddenRow}>
            <tr>
              <th scope="row">
                <span class="visually-hidden">Total</span>
              </th>
              {columns.map((player) => (
                <td key={player}>
                  <span class="visually-hidden">
                    {format(totals[player] ?? 0)}
                    {player === winner && ' (winner)'}
                  </span>
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      <div class={styles.strip} ref={totalsStrip} onScroll={onStripScroll} aria-hidden="true">
        <table class={`${styles.grid} ${styles.totals}`}>
          {widths}
          <tbody>
            <tr>
              <th class={styles.round}>Total</th>
              {columns.map((player) => (
                <td
                  key={player}
                  class={
                    player === winner
                      ? styles.winner
                      : player === current
                        ? styles.current
                        : undefined
                  }
                  data-winner={player === winner ? 'true' : undefined}
                >
                  {format(totals[player] ?? 0)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
