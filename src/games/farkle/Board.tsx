import { useId, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { BoardProps } from '../types';
import {
  currentPlayer,
  finalRoundStart,
  isValidPoints,
  score,
  soleLeader,
  undonePoints,
} from './rules';
import type { FarkleAction, FarkleState } from './rules';
import styles from './Board.module.css';
import { Dice } from './Dice';
import { ScoreSheet } from './ScoreSheet';

const format = (points: number) => points.toLocaleString('en-US');

/** "500", or "500 + 350 = 850". */
function partsText(parts: readonly number[]): string {
  const total = parts.reduce((sum, part) => sum + part, 0);
  return parts.length === 1 ? format(total) : `${parts.map(format).join(' + ')} = ${format(total)}`;
}

/**
 * Up to 15 digits, or `null` for anything else (shown as not valid). An empty
 * field is `undefined`. Longer numbers can lose digits as a JavaScript number.
 * The field has no `maxLength`, because a browser would silently cut the input.
 */
function parsePoints(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  return /^\d{1,15}$/.test(trimmed) ? Number(trimmed) : null;
}

const name = (players: readonly string[], index: number) => players[index] ?? `Player ${index + 1}`;

export function Board({
  state,
  dispatch,
  players,
  finished,
}: BoardProps<FarkleState, FarkleAction>) {
  const [typed, setTyped] = useState('');
  const [invalid, setInvalid] = useState(false);
  const fieldId = useId();

  // After an undo, the points it took back go into the field again, ready to correct.
  const shown = useRef(state);
  useLayoutEffect(() => {
    const undone = undonePoints(shown.current, state);
    shown.current = state;
    if (undone === undefined) return;
    setTyped(undone === null ? '' : String(undone));
    setInvalid(false);
  }, [state]);

  const totals = score(state);
  const turn = currentPlayer(state);
  const inFinalRound = !finished && finalRoundStart(state) !== null;

  /** Valid typed points, `undefined` for an empty field, or `null` after marking the field. */
  const readPoints = (): number | null | undefined => {
    const points = parsePoints(typed);
    if (points === undefined) return undefined;
    if (points === null || !isValidPoints(points)) {
      setInvalid(true);
      return null;
    }
    return points;
  };

  const done = () => {
    setTyped('');
    setInvalid(false);
  };

  const add = () => {
    const points = readPoints();
    if (points === null || points === undefined) return;
    dispatch({ type: 'add', points });
    done();
  };

  const bank = () => {
    const points = readPoints();
    if (points === null) return;
    dispatch(points === undefined ? { type: 'bank' } : { type: 'bank', points });
    done();
  };

  const farkle = () => {
    dispatch({ type: 'farkle' });
    done();
  };

  return (
    <div class={styles.table}>
      <ScoreSheet
        state={state}
        players={players}
        totals={totals}
        current={finished ? null : turn}
        winner={finished ? soleLeader(totals) : null}
        top={
          <div class={styles.dice}>
            <Dice />
          </div>
        }
      />

      {!finished && (
        <form
          class={styles.turn}
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
          noValidate
        >
          <div>
            <p class={styles.whose}>{`${name(players, turn)}'s turn`}</p>
            {inFinalRound && (
              <p class={styles.banner} role="status">
                Final round<span class="visually-hidden">: last turn</span>
              </p>
            )}
            {state.current.length > 0 && <p class={styles.buffer}>{partsText(state.current)}</p>}
          </div>
          <input
            aria-label="Points"
            placeholder="Points"
            id={fieldId}
            class={styles.points}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autocomplete="off"
            value={typed}
            onInput={(event) => {
              setTyped(event.currentTarget.value);
              setInvalid(false);
            }}
            aria-invalid={invalid ? 'true' : undefined}
            aria-describedby={invalid ? `${fieldId}-error` : undefined}
          />
          {invalid && (
            <span class={styles.error} id={`${fieldId}-error`}>
              Enter a multiple of 50.
            </span>
          )}
          <div class={styles.buttons}>
            <button type="submit" disabled={typed.trim() === ''}>
              Add
            </button>
            <button
              type="button"
              class="primary"
              onClick={bank}
              disabled={typed.trim() === '' && state.current.length === 0}
            >
              Bank
            </button>
            <button type="button" class="danger" onClick={farkle}>
              Farkle
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
