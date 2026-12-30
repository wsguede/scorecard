import type { ComponentChildren, TargetedEvent } from 'preact';
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { FarkleState, Turn } from './rules';
import styles from './ScoreSheet.module.css';

/** The height of a row in rem, as `--row` in the CSS. */
const ROW_REM = 2.5;
/** How many rows to show when the window has no height, for example in tests. */
const DEFAULT_ROWS = 3;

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
  /** Whether the window shows the newest rounds. False while the user looks at older ones. */
  const atNewest = useRef(true);
  /** The height of the row window in px. */
  const [height, setHeight] = useState(0);
  const [older, setOlder] = useState(false);

  const count = state.playerCount;
  const over = current === null;
  const nextRow = Math.floor(state.turns.length / count);
  const usedRows = over ? Math.ceil(state.turns.length / count) : nextRow + 1;
  const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  /** How many whole rows fill the window. They are stretched a little, so none is cut off. */
  const fit = height > 0 ? Math.max(1, Math.floor(height / (ROW_REM * rootSize))) : DEFAULT_ROWS;
  const rowCount = Math.max(fit, usedRows);
  /** Index of each player's latest turn, or -1. */
  const latest = Array.from({ length: count }, () => -1);
  state.turns.forEach((_, index) => (latest[index % count] = index));

  const strips = () => [namesStrip.current, rowWindow.current, totalsStrip.current];

  /** `usedRows` for the observer below, which outlives the render that made it. */
  const newestRow = useRef(usedRows);

  /** How far down the newest round is at the bottom of the window. Empty rows may follow it. */
  const newestTop = (box: HTMLElement) => {
    const newest = box.querySelector('tbody')?.rows[newestRow.current - 1];
    if (!newest) return 0;
    const below = newest.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom;
    return Math.max(0, box.scrollTop + below);
  };

  /** Whether the newest round is in view. A scroll position can be a fraction of a pixel off. */
  const showsNewest = (box: HTMLElement) => box.scrollTop >= newestTop(box) - 2;

  /**
   * After the rows or the window changed size: keeps the newest round in view,
   * unless the user is looking at older ones. A taller window can bring the
   * newest round back without a scroll event, so this checks for it.
   */
  const settle = (box: HTMLElement) => {
    atNewest.current ||= showsNewest(box);
    if (atNewest.current) box.scrollTop = newestTop(box);
    setOlder(box.scrollTop > 1);
  };

  // The window takes the height that is left on the page, which changes with the
  // screen and the turn box. A row also gets taller when its parts wrap.
  useLayoutEffect(() => {
    const box = rowWindow.current;
    const table = box?.querySelector('table');
    if (!box || !table) return;
    let measured = 0;
    const measure = () => {
      // With a new height, the rows get a new size first. The effect below settles them.
      if (box.clientHeight === measured) settle(box);
      else setHeight((measured = box.clientHeight));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);

  // After every turn: the newest rounds.
  useLayoutEffect(() => {
    atNewest.current = true;
  }, [state.turns.length]);

  // Also after a new height, once the rows have their new size.
  useLayoutEffect(() => {
    newestRow.current = usedRows;
    if (rowWindow.current) settle(rowWindow.current);
  }, [state.turns.length, usedRows, height]);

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

  const onWindowScroll = (event: TargetedEvent<HTMLDivElement, Event>) => {
    const box = event.currentTarget;
    syncLeft(box, strips());
    setOlder(box.scrollTop > 1);
    atNewest.current = showsNewest(box);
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
        role="region"
        aria-label="Score sheet"
        tabIndex={0}
        style={{ '--row-fit': height > 0 ? `${height / fit}px` : undefined }}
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
                  class={player === current ? styles.current : undefined}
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
