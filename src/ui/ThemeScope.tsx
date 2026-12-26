import type { ComponentChildren } from 'preact';
import { useLayoutEffect } from 'preact/hooks';
import type { GameTheme } from '../games/types';
import { isDark } from './contrast';
import styles from './ThemeScope.module.css';

/**
 * Attributes that apply a game's theme to one element (ADR 0018): `data-game`,
 * and for a game with a theme, the four custom properties and `data-scheme`.
 * `data-scheme` sets `color-scheme` from the surface (in global.css), so form
 * controls match the theme.
 */
export function themeProps(id: string, theme: GameTheme | undefined) {
  if (!theme) return { 'data-game': id };
  return {
    'data-game': id,
    'data-scheme': isDark(theme.surface) ? 'dark' : 'light',
    style: {
      '--surface': theme.surface,
      '--on-surface': theme.onSurface,
      '--accent': theme.accent,
      '--on-accent': theme.onAccent,
    },
  };
}

const ROLES = ['--surface', '--on-surface', '--accent', '--on-accent'] as const;

/**
 * A whole page in a game's theme: top bar and content. While it is mounted, the
 * theme is also set on `<html>`, so the footer and the color shown when the
 * user pulls past the top or bottom of the page match the game. The
 * `theme-color` meta tags get the surface, so the browser bar matches too.
 *
 * Only one ThemeScope is mounted at a time: each page has its own, and the
 * router swaps pages in one render, so the old page's cleanup runs before the
 * new page's setup. If pages ever load lazily or overlap, a cleanup could
 * remove the next page's theme; then keep a count or a stack here.
 */
export function ThemeScope({
  id,
  theme,
  children,
}: {
  id: string;
  theme: GameTheme | undefined;
  children: ComponentChildren;
}) {
  useLayoutEffect(() => {
    const { 'data-scheme': scheme, style } = themeProps(id, theme);
    if (!scheme) return;
    const root = document.documentElement;
    root.dataset['game'] = id;
    root.dataset['scheme'] = scheme;
    for (const role of ROLES) root.style.setProperty(role, style[role]);
    /** Each `theme-color` tag with its own color, to put back on cleanup. */
    const metas = Array.from(
      document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
      (meta) => [meta, meta.content] as const,
    );
    for (const [meta] of metas) meta.content = style['--surface'];
    return () => {
      delete root.dataset['game'];
      delete root.dataset['scheme'];
      for (const role of ROLES) root.style.removeProperty(role);
      for (const [meta, content] of metas) meta.content = content;
    };
  }, [id, theme]);

  return (
    <div class={styles.scope} {...themeProps(id, theme)}>
      {children}
    </div>
  );
}
