import { useId, useRef, useState } from 'preact/hooks';
import type { GameEntry } from '../../games/types';
import styles from './NewGameSetup.module.css';

/** The name a field gets when it is left empty: "Player N" for the field at `index`. */
export const defaultName = (index: number) => `Player ${index + 1}`;

/** Trimmed names, with the default name for each empty or blank field (`game-setup` spec). */
export function resolveNames(names: readonly string[]): string[] {
  return names.map((raw, index) => raw.trim() || defaultName(index));
}

/** One error message per resolved name, or `null` when the name is fine. */
export function validateNames(names: readonly string[]): (string | null)[] {
  const seen = new Set<string>();
  return names.map((raw) => {
    const name = raw.trim();
    const key = name.toLowerCase();
    if (seen.has(key)) return 'This name is already used.';
    seen.add(key);
    return null;
  });
}

/** "For 2 to 10 players", or "For 1 player" when the count is fixed. */
export function playerRange(min: number, max: number): string {
  if (min === max) return `For ${min} ${min === 1 ? 'player' : 'players'}`;
  return `For ${min} to ${max} players`;
}

/** One field per player of an earlier game, within the game's limits. A default name stays a placeholder. */
function firstFields(players: readonly string[], min: number, max: number): Field[] {
  const count = Math.min(max, Math.max(min, players.length));
  return Array.from({ length: count }, (_, key) => {
    const name = players[key] ?? '';
    return { key, name: name === defaultName(key) ? '' : name };
  });
}

interface Field {
  key: number;
  name: string;
}

/** The new-game setup every game uses (ADR 0011): player names within the game's limits. */
export function NewGameSetup({
  entry,
  players = [],
  onStart,
}: {
  entry: GameEntry;
  /** Names to start with, from an earlier game. Only the first render reads them. */
  players?: readonly string[];
  onStart: (players: string[]) => void;
}) {
  const { min, max } = entry.players;
  const [fields, setFields] = useState<Field[]>(() => firstFields(players, min, max));
  const nextKey = useRef(fields.length);
  const [errors, setErrors] = useState<(string | null)[]>([]);
  const idPrefix = useId();

  const setName = (key: number, name: string) =>
    setFields((list) => list.map((field) => (field.key === key ? { ...field, name } : field)));

  const addField = () => {
    setFields((list) => [...list, { key: nextKey.current++, name: '' }]);
    setErrors([]);
  };

  const removeField = (key: number) => {
    setFields((list) => list.filter((field) => field.key !== key));
    setErrors([]);
  };

  const submit = (event: Event) => {
    event.preventDefault();
    const names = resolveNames(fields.map((field) => field.name));
    // An empty field that clashes gets a message that names its default.
    const found = validateNames(names).map((error, index) =>
      error && fields[index]!.name.trim() === ''
        ? `${names[index]} is already used. Enter a name.`
        : error,
    );
    setErrors(found);
    if (found.every((error) => error === null)) onStart(names);
  };

  const list = useRef<HTMLOListElement>(null);

  /**
   * Return in any field but the last goes to the next field. Return in the last
   * field starts the game. The Return that confirms a word in an input method
   * (Japanese, Chinese, Korean) does neither. Safari sends that Return with
   * `isComposing` false, and only the old `keyCode` 229 marks it (WebKit bug 165004).
   */
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    // A Return held down counts once.
    if (event.repeat) return;
    if (index === fields.length - 1) {
      list.current?.closest('form')?.requestSubmit();
      return;
    }
    list.current?.querySelectorAll('input')[index + 1]?.focus();
  };

  const Art = entry.Art;

  return (
    <form class={styles.form} onSubmit={submit} noValidate>
      <div class={styles.header}>
        {Art && (
          <div class={styles.art} aria-hidden="true">
            <Art />
          </div>
        )}
        <h2 class={styles.title}>New game</h2>
        <p class={styles.range}>{playerRange(min, max)}</p>
      </div>
      <ol class={styles.fields} ref={list}>
        {fields.map((field, index) => {
          const id = `${idPrefix}-${field.key}`;
          const error = errors[index] ?? null;
          return (
            <li key={field.key} class={styles.field}>
              <input
                class={styles.input}
                id={id}
                type="text"
                autocomplete="off"
                aria-label={defaultName(index)}
                placeholder={defaultName(index)}
                enterkeyhint={index === fields.length - 1 ? 'go' : 'next'}
                onKeyDown={(event) => onKeyDown(event, index)}
                value={field.name}
                onInput={(event) => setName(field.key, event.currentTarget.value)}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
              />
              {fields.length > min && (
                <button
                  type="button"
                  class={styles.remove}
                  aria-label={`Remove player ${index + 1}`}
                  onClick={() => removeField(field.key)}
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
              {error && (
                <span class={styles.error} id={`${id}-error`}>
                  {error}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {fields.length < max && (
        <button type="button" class={styles.add} onClick={addField}>
          <span aria-hidden="true">+</span> Add player
        </button>
      )}
      {/* Sticky, not fixed: in reach while the list is on screen, never over the saved games. */}
      <div class={styles.startBar}>
        <button type="submit" class={`primary ${styles.start}`}>
          Start
        </button>
      </div>
    </form>
  );
}
