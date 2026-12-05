import { MemoryStorage } from './memoryStorage';

describe('MemoryStorage', () => {
  it('stores, reads, and removes items', () => {
    const storage = new MemoryStorage();
    expect(storage.getItem('a')).toBeNull();
    storage.setItem('a', '1');
    expect(storage.getItem('a')).toBe('1');
    storage.removeItem('a');
    expect(storage.getItem('a')).toBeNull();
  });

  it('reports length and keys by index', () => {
    const storage = new MemoryStorage({ a: '1' });
    storage.setItem('b', '2');
    expect(storage.length).toBe(2);
    expect([storage.key(0), storage.key(1)].sort()).toEqual(['a', 'b']);
    expect(storage.key(2)).toBeNull();
  });

  it('clears everything', () => {
    const storage = new MemoryStorage({ a: '1' });
    storage.clear();
    expect(storage.length).toBe(0);
  });

  it('can throw on write, like a full localStorage', () => {
    const storage = new MemoryStorage();
    storage.failWrites = true;
    expect(() => storage.setItem('a', '1')).toThrow();
    expect(storage.getItem('a')).toBeNull();
  });
});
