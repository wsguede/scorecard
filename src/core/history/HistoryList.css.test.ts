import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/HistoryList.module.css`, 'utf8');

describe('saved games CSS', () => {
  // --danger is for actions that lose data. An entry that cannot be opened is only a notice.
  it('marks an entry that cannot be opened in the text color, not in --danger', () => {
    expect(css).not.toMatch(/var\(--danger\)/);
    expect(css).toMatch(/\n\.broken \{[^}]*border-left: 3px solid var\(--on-surface\)/);
  });

  // One rule on the entry's body covers every row in it, whether the game opens or not:
  // the game's name, the players, the scores, and the winners.
  it('wraps long text with no spaces in every kind of entry (Narrow phone)', () => {
    expect(css).toMatch(/\n\.body \{[^}]*min-width: 0;[^}]*overflow-wrap: anywhere/);
    expect(css).toMatch(/\n\.head strong \{[^}]*min-width: 0/);
    expect(css).not.toMatch(/overflow-wrap: (?!anywhere)|white-space: nowrap/);
  });
});
