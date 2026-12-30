import { WINNING_SCORE } from './rules';
import styles from './RulesText.module.css';

interface ScoringRoll {
  name: string;
  /** Example dice for the roll. */
  dice: string;
  points: number;
  /** The dice are one example of a pattern, so the name is shown too. */
  pattern?: boolean;
}

/** Scores from the leaflet of the Pocket Farkel game (see the change's design.md). */
const SCORES: readonly ScoringRoll[] = [
  { name: 'Single 1', dice: '⚀', points: 100 },
  { name: 'Single 5', dice: '⚄', points: 50 },
  { name: 'Three 1s', dice: '⚀⚀⚀', points: 300 },
  { name: 'Three 2s', dice: '⚁⚁⚁', points: 200 },
  { name: 'Three 3s', dice: '⚂⚂⚂', points: 300 },
  { name: 'Three 4s', dice: '⚃⚃⚃', points: 400 },
  { name: 'Three 5s', dice: '⚄⚄⚄', points: 500 },
  { name: 'Three 6s', dice: '⚅⚅⚅', points: 600 },
  { name: 'Four of a kind', dice: '⚁⚁⚁⚁', points: 1000, pattern: true },
  { name: 'Five of a kind', dice: '⚁⚁⚁⚁⚁', points: 2000, pattern: true },
  { name: 'Six of a kind', dice: '⚁⚁⚁⚁⚁⚁', points: 3000, pattern: true },
  { name: 'Straight', dice: '⚀⚁⚂⚃⚄⚅', points: 1500, pattern: true },
  { name: 'Three pairs', dice: '⚁⚁⚂⚂⚅⚅', points: 1500, pattern: true },
  { name: 'Two triplets', dice: '⚂⚂⚂⚅⚅⚅', points: 2500, pattern: true },
];

const format = (points: number) => points.toLocaleString('en-US');

/** The rules behind the info icon (`farkle` spec). Sources are in the change's design.md. */
export function RulesText() {
  return (
    <>
      <h3>Goal</h3>
      <p>Have the highest score after a player reaches {format(WINNING_SCORE)} points.</p>

      <h3>Getting into the game</h3>
      <p>
        You need at least 500 points in one turn before your points start to count. The app does not
        check this.
      </p>

      <h3>Your turn</h3>
      <ol>
        <li>Roll all six dice.</li>
        <li>Set aside at least one die or combination that scores. You may leave others.</li>
        <li>Bank your points to end your turn, or roll the remaining dice for more.</li>
      </ol>
      <p>
        If a roll has nothing that scores, you farkle: you lose all points from this turn, and your
        turn ends.
      </p>
      <p>If dice roll off the table, roll again all the dice you just rolled.</p>

      <h3>Scoring</h3>
      <table>
        <thead>
          <tr>
            <th scope="col">Dice</th>
            <th scope="col">Points</th>
          </tr>
        </thead>
        <tbody>
          {SCORES.map(({ name, dice, points, pattern }) => (
            <tr key={name}>
              <th scope="row">
                <span class={styles.dice} aria-hidden="true">
                  {dice}
                </span>
                <span class={pattern ? styles.name : 'visually-hidden'}>{name}</span>
              </th>
              <td>{format(points)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Only 1s and 5s score on their own. A combination counts only when all its dice come from the
        same roll: a fourth 6 does not add to three 6s you set aside earlier.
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

      <h3>Optional rules</h3>
      <p>Agree on these before you start:</p>
      <ul>
        <li>
          Shorter game: play to 5,000 or 7,500 points. The app always plays to{' '}
          {format(WINNING_SCORE)}, so mark the game finished yourself.
        </li>
        <li>Four of a kind and a pair count as three pairs.</li>
        <li>
          High stakes: once every player is in the game, you may roll the dice the player before you
          left over. If you score, you get that player’s points from the turn plus your own. If not,
          your turn ends. You may agree that a player must put up 500 or 1,000 points to try.
        </li>
        <li>
          Partners: add your scores together under one name. Each partner needs 500 points in one
          turn to get into the game.
        </li>
      </ul>
    </>
  );
}
