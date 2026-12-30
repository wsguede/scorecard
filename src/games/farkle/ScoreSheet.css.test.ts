import { readFileSync } from 'node:fs';

// Read from disk: Vitest's CSS handling would turn an import of the module into class names.
const css = readFileSync(`${import.meta.dirname}/ScoreSheet.module.css`, 'utf8');
const board = readFileSync(`${import.meta.dirname}/Board.module.css`, 'utf8');

/** The declarations of one rule, `<selector> { ... }`, in a CSS file. */
function rule(selector: string, source = css): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`).exec(source);
  if (!match) throw new Error(`No ${selector} rule`);
  return match[1]!;
}

describe('row window CSS', () => {
  // jsdom does not scroll, so this checks the cause: a contained window stops
  // the page from scrolling on once the window reaches its end.
  it('lets a vertical scroll pass on to the page at the end of the window', () => {
    const window = rule('.window');
    expect(window).not.toMatch(/overscroll-behavior:\s*contain/);
    expect(window).not.toMatch(/overscroll-behavior-y:\s*(contain|none)/);
  });

  // Every level passes the height on, and the window's own rows never push the page.
  it('takes the height that is left, and at least 2 rows (No page scroll on a phone) (Screen too short)', () => {
    expect(rule('.window')).toMatch(/flex:\s*1 1 0/);
    expect(rule('.window')).toMatch(/min-height:\s*calc\(2 \* var\(--row\)\)/);
    expect(rule('.window')).not.toMatch(/max-height/);
    for (const level of [rule('.sheet'), rule('.table', board)]) {
      expect(level).toMatch(/flex:\s*1/);
      expect(level).toMatch(/flex-direction:\s*column/);
    }
  });

  // The header, the totals, and the caption for screen readers are absolutely
  // positioned. Without a positioned ancestor in the window, the window does not
  // clip them, and those of the last columns widen the page.
  it('keeps its hidden text inside, so the page does not scroll sideways (Many players) (Narrow phone)', () => {
    expect(rule('.window')).toMatch(/position:\s*relative/);
  });

  // A scrollbar in the window but not in the strips makes the window's
  // columns narrower than the names and totals above and below them.
  it('gives the window and the strips the same scrollbar setup', () => {
    for (const part of ['.window', '.strip']) {
      expect(rule(part)).toMatch(/scrollbar-width:\s*none/);
      expect(rule(part)).not.toMatch(/scrollbar-gutter/);
      expect(css).toMatch(new RegExp(`\\${part}::-webkit-scrollbar \\{\\s*display: none;`));
    }
  });
});

describe('sticky board top CSS', () => {
  // jsdom does not paint, so this checks the cause: a sticky element with
  // rounded corners lets the scrolling sheet show through outside the corners.
  it('sticks on a square backing in the page color', () => {
    const wrap = rule('.topWrap');
    expect(wrap).toMatch(/position:\s*sticky/);
    expect(wrap).toMatch(/background:\s*var\(--surface\)/);
    expect(wrap).not.toMatch(/border-radius/);
    expect(rule('.top')).not.toMatch(/position:\s*sticky/);
  });

  it('sticks just below the top bar (Names stay in view)', () => {
    expect(rule('.topWrap')).toMatch(/top:\s*var\(--top-bar-height\)/);
  });

  // The backing must reach exactly over the board's padding and side rail.
  it('reaches over the board padding and rail with the values the board sets', () => {
    expect(rule('.topWrap')).toMatch(
      /margin:\s*0 calc\(-1 \* \(var\(--board-pad\) \+ var\(--rail-width\)\)\)/,
    );
    const table = rule('.table', board);
    expect(table).toMatch(/--board-pad:/);
    expect(table).toMatch(/--rail-width:/);
    expect(table).toMatch(/padding:\s*0 var\(--board-pad\)/);
    expect(table).toMatch(/border:\s*var\(--rail-width\) solid var\(--rail\)/);
  });
});

describe('sheet colors', () => {
  // Design rule: read colors from the theme tokens. White lines vanish on a light theme.
  it('does not redefine core tokens or hard-code white', () => {
    for (const source of [css, board]) {
      expect(source).not.toMatch(/^\s*--line:/m);
      expect(source).not.toMatch(/rgb\(255 255 255/);
      expect(source).not.toMatch(/#fff\b/i);
    }
  });

  it('draws the ▶ marker in the text color, not the accent (Current player marked)', () => {
    expect(rule('.marker')).not.toMatch(/var\(--accent\)/);
  });

  it('keeps crossed-out parts readable', () => {
    const opacity = /opacity:\s*([\d.]+)/.exec(rule('.grid s'))?.[1];
    expect(Number(opacity ?? 1)).toBeGreaterThanOrEqual(0.75);
  });

  it('lets hot dice parts wrap instead of cutting them off (Hot dice parts on the sheet)', () => {
    const parts = rule('.parts');
    expect(parts).not.toMatch(/text-overflow:\s*ellipsis/);
    expect(parts).not.toMatch(/white-space:\s*nowrap/);
  });

  it('pins the round column when the sheet scrolls sideways (Many players)', () => {
    const round = rule('.round');
    expect(round).toMatch(/position:\s*sticky/);
    expect(round).toMatch(/left:\s*0/);
    expect(round).toMatch(/background:/);
  });
});

describe('board CSS', () => {
  // jsdom ignores media queries. Without this rule the page scrolls on a short phone.
  it('leaves out the dice on a short screen (Short screen)', () => {
    const short = board.slice(board.indexOf('@media (max-height: 640px) {'));
    expect(short).toMatch(/^@media [^{]*\{\s*\.dice \{\s*display: none;\s*\}/);
  });

  it('wraps a long buffer, so it does not cover the points field', () => {
    expect(rule('.buffer', board)).toMatch(/overflow-wrap:\s*anywhere/);
  });

  it('wraps a long name with no spaces in "<name>\'s turn" (Narrow phone)', () => {
    expect(rule('.whose', board)).toMatch(/overflow-wrap:\s*anywhere/);
  });

  // The sticky top's square backing is flat page color. An outer shadow around
  // the board would darken the page beside it, and the backing would show as a
  // lighter square at the corners.
  it('casts no shadow on the page around the board', () => {
    const shadow = /box-shadow:([^;]*);/.exec(rule('.table', board))?.[1] ?? '';
    for (const part of shadow.split(/,(?![^(]*\))/)) {
      if (part.trim()) expect(part).toMatch(/inset/);
    }
  });

  it('paints its own felt from the theme surface (Felt theme)', () => {
    const table = rule('.table', board);
    expect(table).toMatch(/--felt:[^;]*var\(--surface\)/);
    expect(table).toMatch(/background:[^;]*var\(--felt\)/);
    expect(rule('.top')).toMatch(/background:\s*var\(--felt\)/);
  });
});

describe('current column outline CSS (Current player marked)', () => {
  // The strips' rounded corners clip a square cell outline at the sheet's corners.
  it('rounds the corner cells to match the strips, so the outline follows the corner', () => {
    expect(rule('.top .strip th:last-child')).toMatch(/border-top-right-radius:\s*11px/);
    expect(rule('.totals td:last-child')).toMatch(/border-bottom-right-radius:\s*11px/);
  });

  // A separator drawn as the strip's border crosses the gold sides of the column.
  it('draws the separators on the cells, under the gold sides', () => {
    expect(rule('.top .strip')).not.toMatch(/border-bottom:\s*2px/);
    expect(rule('.sheet > .strip:last-child')).not.toMatch(/border-top:\s*2px/);
    for (const current of ['.top .current', '.totals .current']) {
      const shadows = /box-shadow:([^;]*);/.exec(rule(current))![1]!.split(/,(?![^(]*\))/);
      const separator = shadows.findIndex((s) => s.includes('--sheet-strong-line'));
      const side = shadows.findIndex((s) => /inset 2px 0 0 var\(--accent\)/.test(s));
      // Earlier shadows paint on top: the gold side must come before the separator.
      expect(separator).toBeGreaterThan(-1);
      expect(side).toBeGreaterThan(-1);
      expect(side).toBeLessThan(separator);
    }
  });
});

describe('totals label CSS', () => {
  // Uppercase with letter spacing made "TOTAL" wider than the round column.
  it('fits "Total" in the round column', () => {
    const label = rule('.totals .round');
    expect(label).not.toMatch(/text-transform:\s*uppercase/);
    expect(label).not.toMatch(/letter-spacing/);
  });

  // The column line is the first player cell's left border, which slides under
  // the pinned column. The pinned column draws its own, in every strip.
  it('draws a divider on the pinned round column (Many players)', () => {
    for (const selector of ['.round', '.top .round', '.totals .round']) {
      expect(rule(selector)).toMatch(/inset -1px 0 0 var\(--sheet-strong-line\)/);
    }
  });

  it('backs the pinned column with the same shading as the rows', () => {
    expect(rule('.sheet')).toMatch(/--sheet-tint:\s*rgb\(0 0 0 \/ 24%\)/);
    expect(rule('.sheet')).toMatch(
      /--sheet-solid:\s*color-mix\(in srgb, var\(--surface\), black 24%\)/,
    );
  });

  // Every scrollbar is hidden, so nothing else shows that older rounds are above.
  it('fades the top of the window while older rounds are above it', () => {
    expect(rule(".window[data-older='true']::before")).toMatch(/opacity:\s*1/);
    expect(rule('.window::before')).toMatch(/position:\s*sticky/);
    expect(rule('.window::before')).toMatch(/rgb\(0 0 0/);
  });
});

describe('winner CSS', () => {
  // The registry test checks the contrast of this pair for every theme.
  it('shows the highlighted total in the accent pair (Clear winner highlighted)', () => {
    // The board test checks this attribute, so the style and the test use the same hook.
    const winner = rule(".totals [data-winner='true']");
    expect(winner).toMatch(/background:\s*var\(--accent\)/);
    expect(winner).toMatch(/color:\s*var\(--on-accent\)/);
  });
});
