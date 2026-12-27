import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/NewGameSetup.module.css`, 'utf8');

function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`).exec(css);
  if (!match) throw new Error(`No ${selector} rule`);
  return match[1]!;
}

describe('new game setup CSS', () => {
  // --danger is for actions that lose data. The mark must read on every theme.
  it('marks an error in the text color, not in --danger', () => {
    expect(rule('.error::before')).not.toMatch(/--danger/);
  });

  // A focused field must not sit under the sticky Start bar, or under the home bar below it.
  it('keeps fields clear of the sticky Start bar (Start stays in reach)', () => {
    expect(rule('.input')).toMatch(
      /scroll-margin-bottom:\s*calc\(\d+px \+ env\(safe-area-inset-bottom\)\)/,
    );
  });
});
