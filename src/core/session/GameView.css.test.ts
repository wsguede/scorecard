import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/GameView.module.css`, 'utf8');

describe('open game CSS', () => {
  // --danger is for actions that lose data, and red on a green felt is about 1.8 to 1.
  it('marks notices in the text color, not in --danger', () => {
    expect(css).not.toMatch(/var\(--danger\)/);
    expect(css).toMatch(/\.alert,\n\.failed \{[^}]*border-left: 4px solid var\(--on-surface\)/);
  });

  it('gives the link to the game page a full tap target (Narrow phone)', () => {
    const link = /\n\.link \{([^}]*)\}/.exec(css)?.[1];
    expect(link).toMatch(/display: inline-flex/);
    expect(link).toMatch(/min-width: var\(--tap\)/);
    expect(link).toMatch(/min-height: var\(--tap\)/);
  });

  it('wraps a long winner name with no spaces (Narrow phone)', () => {
    const winners = /\n\.winners \{([^}]*)\}/.exec(css)?.[1];
    expect(winners).toMatch(/min-width: 0/);
    expect(winners).toMatch(/overflow-wrap: anywhere/);
  });

  // The core passes the height that is left on to the board.
  it('lets the board grow to fill the screen (No page scroll on a phone)', () => {
    const body = (name: string) => new RegExp(`\\n\\.${name} \\{([^}]*)\\}`).exec(css)?.[1];
    expect(body('board')).toMatch(/flex: 1/);
    expect(body('board')).toMatch(/flex-direction: column/);
    // A fieldset does not pass its height on in every browser.
    expect(body('lock')).toMatch(/display: contents/);
  });
});
