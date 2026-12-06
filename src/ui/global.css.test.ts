import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/global.css`, 'utf8');
const setup = readFileSync(`${import.meta.dirname}/../core/setup/NewGameSetup.module.css`, 'utf8');

function rule(selector: string, source = css): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`).exec(source);
  if (!match) throw new Error(`No ${selector} rule`);
  return match[1]!;
}

describe('global CSS', () => {
  // --danger is for actions that lose data, and red on a green felt is about
  // 1.8 to 1. The mark must read on every theme.
  it('marks an invalid field in the text color, not in --danger', () => {
    const invalid = rule("input[aria-invalid='true']");
    expect(invalid).not.toMatch(/--danger/);
    expect(invalid).toMatch(/var\(--on-surface\)/);
    expect(rule('.error::before', setup)).not.toMatch(/--danger/);
  });

  // A field focused by the keyboard or by Return must not sit under the sticky top bar.
  it('keeps focused fields clear of the sticky top bar', () => {
    expect(rule('html')).toMatch(/scroll-padding-top:\s*var\(--top-bar-height\)/);
  });

  // And not under the setup page's sticky Start bar.
  it('keeps setup fields clear of the sticky Start bar (Start stays in reach)', () => {
    expect(rule('.input', setup)).toMatch(/scroll-margin-bottom:/);
  });
});
