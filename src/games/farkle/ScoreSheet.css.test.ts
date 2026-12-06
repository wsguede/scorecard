import { readFileSync } from 'node:fs';

// Read from disk: Vitest's CSS handling would turn an import of the module into class names.
const css = readFileSync(`${import.meta.dirname}/ScoreSheet.module.css`, 'utf8');

/** The declarations of one rule, `.name { ... }`, in the sheet's CSS Module. */
function rule(name: string): string {
  const match = new RegExp(`(?:^|\\n)\\.${name} \\{([^}]*)\\}`).exec(css);
  if (!match) throw new Error(`No .${name} rule`);
  return match[1]!;
}

describe('row window CSS', () => {
  // jsdom does not scroll, so this checks the cause: a contained window stops
  // the page from scrolling on once the window reaches its end.
  it('lets a vertical scroll pass on to the page at the end of the window', () => {
    const window = rule('window');
    expect(window).not.toMatch(/overscroll-behavior:\s*contain/);
    expect(window).not.toMatch(/overscroll-behavior-y:\s*(contain|none)/);
  });
});

describe('sticky board top CSS', () => {
  // jsdom does not paint, so this checks the cause: a sticky element with
  // rounded corners lets the scrolling sheet show through outside the corners.
  it('sticks on a square backing in the page color', () => {
    const wrap = rule('topWrap');
    expect(wrap).toMatch(/position:\s*sticky/);
    expect(wrap).toMatch(/background:\s*var\(--surface\)/);
    expect(wrap).not.toMatch(/border-radius/);
    expect(rule('top')).not.toMatch(/position:\s*sticky/);
  });
});

describe('board CSS', () => {
  const board = readFileSync(`${import.meta.dirname}/Board.module.css`, 'utf8');

  // The sticky top's square backing is flat page color. An outer shadow around
  // the board would darken the page beside it, and the backing would show as a
  // lighter square at the corners.
  it('casts no shadow on the page around the board', () => {
    const table = /(?:^|\n)\.table \{([^}]*)\}/.exec(board)![1]!;
    const shadow = /box-shadow:([^;]*);/.exec(table)?.[1] ?? '';
    for (const part of shadow.split(/,(?![^(]*\))/)) {
      if (part.trim()) expect(part).toMatch(/inset/);
    }
  });
});
