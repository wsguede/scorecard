import { readFileSync } from 'node:fs';

// Read from disk: jsdom does no layout, so these tests check the cause of each look.
const read = (file: string) => readFileSync(`${import.meta.dirname}/${file}`, 'utf8');

function rule(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`).exec(source);
  if (!match) throw new Error(`No ${selector} rule`);
  return match[1]!;
}

describe('rules dialog CSS', () => {
  const css = read('RulesDialog.module.css');

  // A click on the dialog element closes it, and its own scrollbar would count as one.
  it('scrolls its content, not the dialog element', () => {
    expect(rule(css, '.dialog')).toMatch(/overflow:\s*hidden/);
    expect(rule(css, '.content')).toMatch(/overflow-y:\s*auto/);
    expect(rule(css, '.content')).toMatch(/min-height:\s*0/);
    // A `display` on the closed dialog would show it.
    expect(rule(css, '.dialog')).not.toMatch(/display:/);
  });

  it('stays clear of a notch on every side', () => {
    const dialog = rule(css, '.dialog');
    expect(dialog.replace(/\s+/g, ' ')).toContain(
      'inset: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);',
    );
    const width = /[^-]width:([^;]*);/.exec(dialog)![1]!;
    expect(width).toContain('env(safe-area-inset-left)');
    expect(width).toContain('env(safe-area-inset-right)');
  });

  it('keeps numbers whole and apart from the first column', () => {
    const last = /\.body th:last-child,\n\.body td:last-child \{([^}]*)\}/.exec(css)![1]!;
    expect(last).toMatch(/white-space:\s*nowrap/);
    expect(last).toMatch(/padding-left:\s*12px/);
  });
});

describe('top bar CSS', () => {
  const css = read('TopBar.module.css');

  it('centers the title with two icons, and never squeezes the icons', () => {
    expect(rule(css, '.inner')).toMatch(
      /grid-template-columns:\s*minmax\(var\(--tap\), 1fr\) minmax\(0, auto\) minmax\(max-content, 1fr\)/,
    );
    expect(rule(css, '.actions')).toMatch(/min-width:\s*var\(--tap\)/);
  });
});
