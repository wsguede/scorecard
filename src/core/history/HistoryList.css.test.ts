import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/HistoryList.module.css`, 'utf8');

describe('saved games CSS', () => {
  // --danger is for actions that lose data. An entry that cannot be opened is only a notice.
  it('marks an entry that cannot be opened in the text color, not in --danger', () => {
    expect(css).not.toMatch(/var\(--danger\)/);
    expect(css).toMatch(/\n\.broken \{[^}]*border-left: 3px solid var\(--on-surface\)/);
  });

  it('wraps a long winner name with no spaces (Narrow phone)', () => {
    expect(css).toMatch(/\n\.status \{[^}]*overflow-wrap: anywhere/);
  });
});
