import type { ComponentChildren, TargetedEvent } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { FarkleState, Turn } from './rules';
import styles from './ScoreSheet.module.css';

/** The sheet starts with this many round rows (`farkle` spec). */
export const START_ROWS = 3;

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
        <span class={styles.parts}>{turn.parts.map(format).join(' + ')}</span>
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
  top,
}: {
  state: FarkleState;
  players: readonly string[];
  totals: readonly number[];
  /** The current player's index, or `null` when the game is over. */
  current: number | null;
  /** Shown above the names in the sticky top, for example the dice. */
  top?: ComponentChildren;
}) {
  const namesStrip = useRef<HTMLDivElement>(null);
  const rowWindow = useRef<HTMLDivElement>(null);
  const totalsStrip = useRef<HTMLDivElement>(null);
  const roundHeader = useRef<HTMLTableCellElement>(null);
  const touchY = useRef<number | null>(null);
  const toNewest = useRef(true);
  const [expanded, setExpanded] = useState(false);

  const count = state.playerCount;
  const over = current === null;
  const nextRow = Math.floor(state.turns.length / count);
  const usedRows = over ? Math.ceil(state.turns.length / count) : nextRow + 1;
  const rowCount = Math.max(START_ROWS, usedRows);
  /** Index of each player's latest turn, or -1. */
  const latest = Array.from({ length: count }, () => -1);
  state.turns.forEach((_, index) => (latest[index % count] = index));

  const strips = () => [namesStrip.current, rowWindow.current, totalsStrip.current];

  // After every turn: back to 3 rows, then scrolled to the newest round.
  useLayoutEffect(() => {
    toNewest.current = true;
    setExpanded(false);
  }, [state.turns.length]);

  // Scrolls only once the window is 3 rows tall again. While it is still 10
  // rows tall, the bottom is a different scroll position.
  useLayoutEffect(() => {
    const box = rowWindow.current;
    if (!box || expanded || !toNewest.current) return;
    toNewest.current = false;
    box.scrollTop = box.scrollHeight;
  }, [state.turns.length, expanded]);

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
    if (box && box.scrollTop > 0) setExpanded(true);
  };
  const onWheel = (event: WheelEvent) => {
    if (event.deltaY < 0) grow();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (['ArrowUp', 'PageUp', 'Home'].includes(event.key)) grow();
  };
  const onTouchStart = (event: TouchEvent) => {
    touchY.current = event.touches[0]?.clientY ?? null;
  };
  const onTouchMove = (event: TouchEvent) => {
    const y = event.touches[0]?.clientY;
    if (y === undefined || touchY.current === null) return;
    if (y > touchY.current + 4) grow();
    touchY.current = y;
  };

  const onWindowScroll = (event: TargetedEvent<HTMLDivElement, Event>) =>
    syncLeft(event.currentTarget, strips());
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
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        role="region"
        aria-label="Score sheet"
        tabIndex={0}
        data-expanded={expanded ? 'true' : 'false'}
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
                  <span class="visually-hidden">{format(totals[player] ?? 0)}</span>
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
                <td key={player} class={player === current ? styles.current : undefined}>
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
