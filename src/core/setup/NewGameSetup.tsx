import { useId, useRef, useState } from 'preact/hooks';
import type { GameEntry } from '../../games/types';

/** One error message per name, or `null` when the name is fine. */
export function validateNames(names: readonly string[]): (string | null)[] {
  const seen = new Set<string>();
  return names.map((raw) => {
    const name = raw.trim();
    if (name === '') return 'Enter a name.';
    const key = name.toLowerCase();
    if (seen.has(key)) return 'This name is already used.';
    seen.add(key);
    return null;
  });
}

interface Field {
  key: number;
  name: string;
}

/** The new-game setup every game uses (ADR 0011): player names within the game's limits. */
export function NewGameSetup({
  entry,
  onStart,
}: {
  entry: GameEntry;
  onStart: (players: string[]) => void;
}) {
  const { min, max } = entry.players;
  const nextKey = useRef(min);
  const [fields, setFields] = useState<Field[]>(() =>
    Array.from({ length: min }, (_, key) => ({ key, name: '' })),
  );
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
    const names = fields.map((field) => field.name);
    const found = validateNames(names);
    setErrors(found);
    if (found.every((error) => error === null)) onStart(names.map((name) => name.trim()));
  };

  return (
    <form onSubmit={submit} noValidate>
      <h2>New game</h2>
      <ol>
        {fields.map((field, index) => {
          const id = `${idPrefix}-${field.key}`;
          const error = errors[index] ?? null;
          return (
            <li key={field.key}>
              <label for={id}>Player {index + 1}</label>
              <input
                id={id}
                type="text"
                autocomplete="off"
                value={field.name}
                onInput={(event) => setName(field.key, event.currentTarget.value)}
                aria-invalid={error ? 'true' : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
              />
              {error && <span id={`${id}-error`}>{error}</span>}
              {fields.length > min && (
                <button type="button" onClick={() => removeField(field.key)}>
                  Remove player {index + 1}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {fields.length < max && (
        <button type="button" onClick={addField}>
          Add player
        </button>
      )}
      <button type="submit">Start</button>
    </form>
  );
}
