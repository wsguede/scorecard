import { useId, useState } from 'preact/hooks';
import type { BoardProps } from '../types';
import { currentPlayer, finalRoundStart, isValidPoints, result, score } from './rules';
import type { FarkleAction, FarkleState } from './rules';

const format = (points: number) => points.toLocaleString('en-US');

/** "500", or "500 + 350 = 850". */
function partsText(parts: readonly number[]): string {
  const total = parts.reduce((sum, part) => sum + part, 0);
  return parts.length === 1 ? format(total) : `${parts.map(format).join(' + ')} = ${format(total)}`;
}

/**
 * Up to 6 digits, or `null` for anything else (shown as not valid). An empty
 * field is `undefined`. The field has no `maxLength`: a browser would silently
 * cut `100000` to the valid `10000`.
 */
function parsePoints(text: string): number | null | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  return /^\d{1,6}$/.test(trimmed) ? Number(trimmed) : null;
}

const name = (players: readonly string[], index: number) => players[index] ?? `Player ${index + 1}`;

export function Board({ state, dispatch, players }: BoardProps<FarkleState, FarkleAction>) {
  const [typed, setTyped] = useState('');
  const [invalid, setInvalid] = useState(false);
  const fieldId = useId();

  const totals = score(state);
  const over = result(state) !== null;
  const turn = currentPlayer(state);
  const inFinalRound = !over && finalRoundStart(state) !== null;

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
    <div>
      <h2 id={`${fieldId}-scores`}>Scores</h2>
      <ul aria-labelledby={`${fieldId}-scores`}>
        {totals.map((total, player) => (
          <li key={player} aria-current={!over && player === turn ? 'true' : undefined}>
            <span>{name(players, player)}</span> <strong>{format(total)}</strong>
          </li>
        ))}
      </ul>

      {inFinalRound && <p role="status">Final round: everyone else gets one more turn.</p>}

      {!over && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            add();
          }}
          noValidate
        >
          <p>{`${name(players, turn)}'s turn`}</p>
          {state.current.length > 0 && <p>{partsText(state.current)}</p>}
          <label for={fieldId}>Points</label>
          <input
            id={fieldId}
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
            <span id={`${fieldId}-error`}>
              Enter a multiple of 50 from 50 to 10,000, such as 350.
            </span>
          )}
          <div>
            <button type="submit" disabled={typed.trim() === ''}>
              Add
            </button>
            <button
              type="button"
              onClick={bank}
              disabled={typed.trim() === '' && state.current.length === 0}
            >
              Bank
            </button>
            <button type="button" onClick={farkle}>
              Farkle
            </button>
          </div>
        </form>
      )}

      <h2 id={`${fieldId}-turns`}>Turns</h2>
      {state.turns.length === 0 ? (
        <p>No turns yet.</p>
      ) : (
        <ol aria-labelledby={`${fieldId}-turns`} reversed>
          {state.turns
            .map((t, index) => ({ ...t, index }))
            .reverse()
            .map((t) => (
              <li key={t.index}>
                <span>{name(players, t.index % state.playerCount)}</span>{' '}
                <span>
                  {t.farkled
                    ? `Farkle, lost ${format(t.parts.reduce((sum, part) => sum + part, 0))}`
                    : partsText(t.parts)}
                </span>
              </li>
            ))}
        </ol>
      )}
    </div>
  );
}
