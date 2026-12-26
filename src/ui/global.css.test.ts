import { readFileSync } from 'node:fs';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/global.css`, 'utf8');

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
  });

  // A field focused by the keyboard or by Return must not sit under the sticky top bar.
  it('keeps focused fields clear of the sticky top bar', () => {
    expect(rule('html')).toMatch(/scroll-padding-top:\s*var\(--top-bar-height\)/);
  });

  // jsdom does not match media queries, so these check the rules for the
  // device setting and for a game theme (app-shell scenarios).
  it('follows a light device setting (Device set to light)', () => {
    const light = /@media \(prefers-color-scheme: light\) \{\n {2}:root \{([^}]*)\}/.exec(css);
    expect(light).not.toBeNull();
    expect(light![1]).toMatch(/--surface:/);
    expect(light![1]).toMatch(/--on-surface:/);
  });

  it('starts dark (Device set to dark)', () => {
    expect(rule(':root')).toMatch(/--surface:/);
    expect(rule(':root')).toMatch(/color-scheme:\s*dark/);
  });

  it('lets a game theme ignore the device setting (Game theme ignores the setting)', () => {
    expect(rule("[data-scheme='dark']")).toMatch(/color-scheme:\s*only dark/);
    expect(rule("[data-scheme='light']")).toMatch(/color-scheme:\s*only light/);
    // Outside the media query, so they apply in both device settings.
    const media = css.indexOf('@media (prefers-color-scheme: light)');
    const end = css.indexOf('\n}\n', media);
    for (const name of ['dark', 'light']) {
      const scheme = css.indexOf(`[data-scheme='${name}']`);
      expect(scheme < media || scheme > end).toBe(true);
    }
  });
});
