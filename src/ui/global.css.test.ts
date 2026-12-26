import { readFileSync } from 'node:fs';
import { isDark, themeContrastIssues } from './contrast';

// Read from disk: jsdom does not apply the stylesheet.
const css = readFileSync(`${import.meta.dirname}/global.css`, 'utf8');

function rule(selector: string, source = css): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(?:^|\\n)${escaped} \\{([^}]*)\\}`).exec(source);
  if (!match) throw new Error(`No ${selector} rule`);
  return match[1]!;
}

/** The device-light `:root` block, inside its media query. */
function lightRoot(): string {
  const match = /@media \(prefers-color-scheme: light\) \{\n {2}:root \{([^}]*)\}/.exec(css);
  if (!match) throw new Error('No light :root rule');
  return match[1]!;
}

/** The four theme roles of a `:root` block. */
function roles(block: string) {
  const color = (name: string) => {
    const value = new RegExp(`${name}:\\s*(#[0-9a-f]{6});`).exec(block)?.[1];
    if (!value) throw new Error(`No ${name}`);
    return value;
  };
  return {
    surface: color('--surface'),
    onSurface: color('--on-surface'),
    accent: color('--accent'),
    onAccent: color('--on-accent'),
  };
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
    const light = roles(lightRoot());
    expect(isDark(light.surface)).toBe(false);
    expect(themeContrastIssues(light)).toEqual([]);
    expect(lightRoot()).toMatch(/color-scheme:\s*light/);
  });

  it('starts dark (Device set to dark)', () => {
    const dark = roles(rule(':root'));
    expect(isDark(dark.surface)).toBe(true);
    expect(themeContrastIssues(dark)).toEqual([]);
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

// ThemeScope only changes tags that are already there, so index.html must have them.
describe('index.html', () => {
  const html = readFileSync(`${import.meta.dirname}/../../index.html`, 'utf8');
  const page = new DOMParser().parseFromString(html, 'text/html');
  const content = (selector: string) => page.querySelector(selector)?.getAttribute('content');

  it('lets the page reach under the notch, so the insets apply (Phone with a notch)', () => {
    expect(content('meta[name="viewport"]')).toMatch(/viewport-fit=cover/);
  });

  it('supports both schemes, dark first (Device set to dark) (Device set to light)', () => {
    expect(content('meta[name="color-scheme"]')).toBe('dark light');
  });

  it('colors the browser bar like the page (Device set to dark) (Device set to light)', () => {
    const bar = (scheme: string) =>
      content(`meta[name="theme-color"][media="(prefers-color-scheme: ${scheme})"]`);
    expect(bar('dark')).toBe(roles(rule(':root')).surface);
    expect(bar('light')).toBe(roles(lightRoot()).surface);
    expect(page.querySelectorAll('meta[name="theme-color"]')).toHaveLength(2);
  });
});
