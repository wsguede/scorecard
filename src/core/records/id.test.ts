import { counterGame } from '../../test/counterGame';
import { MemoryStorage } from '../../test/memoryStorage';
import { newRecordId } from './id';
import { createRecordStore } from './store';

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/** Plain HTTP pages (not localhost) have `getRandomValues` but no `randomUUID`. */
function insecureCrypto(): Pick<Crypto, 'getRandomValues'> {
  const real = globalThis.crypto;
  return { getRandomValues: real.getRandomValues.bind(real) };
}

describe('newRecordId', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('uses randomUUID when the browser has it', () => {
    const id = '00000000-0000-4000-8000-000000000000' as const;
    expect(newRecordId({ ...insecureCrypto(), randomUUID: () => id })).toBe(id);
  });

  it('makes a unique version 4 UUID without randomUUID', () => {
    const ids = new Set(Array.from({ length: 50 }, () => newRecordId(insecureCrypto())));
    expect(ids.size).toBe(50);
    for (const id of ids) expect(id).toMatch(UUID_V4);
  });

  it('lets the store create a game on a plain HTTP page', () => {
    vi.stubGlobal('crypto', insecureCrypto());
    const store = createRecordStore({ storage: new MemoryStorage(), games: [counterGame] });
    expect(store.create(counterGame, ['Ann', 'Bob']).id).toMatch(UUID_V4);
  });
});
