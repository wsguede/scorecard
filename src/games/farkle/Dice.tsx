import styles from './Dice.module.css';

/** Pip positions on a 3 by 3 grid, numbered 1 to 9 from the top left. */
const PIPS: Record<number, number[]> = {
  1: [5],
  2: [3, 7],
  3: [3, 5, 7],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
};

/** Decoration only: hidden from screen readers (`farkle` spec). */
export function Dice({
  faces = [5, 1, 3, 6, 2],
  small = false,
}: {
  faces?: number[];
  small?: boolean;
}) {
  return (
    <div
      class={`${styles.dice} ${small ? styles.small : ''}`}
      aria-hidden="true"
      data-testid="dice"
    >
      {faces.map((face, index) => (
        <span key={index} class={styles.die}>
          {(PIPS[face] ?? []).map((spot) => (
            <span
              key={spot}
              class={styles.pip}
              style={{ gridRow: Math.ceil(spot / 3), gridColumn: ((spot - 1) % 3) + 1 }}
            />
          ))}
        </span>
      ))}
    </div>
  );
}

/** Farkle's art for the home tile and the setup header: three small dice. */
export function DiceArt() {
  return <Dice faces={[5, 1, 6]} small />;
}
