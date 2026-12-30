import { WINNING_SCORE } from './rules';

/** Common base scores. Groups differ, so the text below names the usual house rules. */
const SCORES: readonly (readonly [roll: string, points: number])[] = [
  ['Single 1', 100],
  ['Single 5', 50],
  ['Three 1s', 1000],
  ['Three 2s', 200],
  ['Three 3s', 300],
  ['Three 4s', 400],
  ['Three 5s', 500],
  ['Three 6s', 600],
  ['Three pairs', 1000],
  ['Straight (1 to 6)', 1500],
];

const format = (points: number) => points.toLocaleString('en-US');

/** The rules behind the info icon (`farkle` spec). Sources are in the change's design.md. */
export function RulesText() {
  return (
    <>
      <h3>Goal</h3>
      <p>Have the highest score after a player reaches {format(WINNING_SCORE)} points.</p>

      <h3>Your turn</h3>
      <ol>
        <li>Roll all six dice.</li>
        <li>Set aside at least one die or combination that scores.</li>
        <li>Bank your points to end your turn, or roll the remaining dice for more.</li>
      </ol>
      <p>
        If a roll has nothing that scores, you farkle: you lose all points from this turn, and your
        turn ends.
      </p>

      <h3>Scoring</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">Dice</th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          {SCORES.map(([roll, points]) => (
            <tr key={roll}>
              <th scope="row">{roll}</th>
              <td>{format(points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        A combination counts only when all its dice come from the same roll. You cannot add to dice
        you set aside earlier.
      </p>

      <h3>Hot dice</h3>
      <p>
        When all six dice have scored, you may roll all six again and keep adding to the same turn.
      </p>

      <h3>Final round</h3>
      <p>
        When a player reaches {format(WINNING_SCORE)} points, every other player gets one more turn.
        The highest score wins. Players who tie for it share the win.
      </p>

      <h3>House rules</h3>
      <p>Farkle has no single official rule set. Agree on these before you start:</p>
      <ul>
        <li>Three 1s may score 300.</li>
        <li>Three pairs and a straight may have other values, or no value.</li>
        <li>Four, five, or six of a kind may score extra.</li>
        <li>Your first banked turn may need at least 500 points.</li>
      </ul>
    </>
  );
}
