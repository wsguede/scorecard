/** The smallest contrast ratio a theme's text pairs must reach (WCAG 2, AA for normal text). */
export const MIN_CONTRAST = 4.5;

const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

/** WCAG 2 relative luminance of a `#rrggbb` color. */
function luminance(color: string): number {
  const match = HEX.exec(color);
  if (!match) throw new Error(`Expected a #rrggbb color, got "${color}"`);
  const [r, g, b] = match.slice(1).map((hex) => {
    const channel = parseInt(hex, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2 contrast ratio of two `#rrggbb` colors, from 1 to 21. The order does not matter. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Whether text on this `#rrggbb` background should use a dark color scheme. */
export function isDark(color: string): boolean {
  return contrastRatio(color, '#ffffff') > contrastRatio(color, '#000000');
}

/** One message for each text pair of a theme that is below `MIN_CONTRAST`. */
export function themeContrastIssues(theme: {
  surface: string;
  onSurface: string;
  accent: string;
  onAccent: string;
}): string[] {
  const pairs: [string, string, string][] = [
    ['onSurface on surface', theme.onSurface, theme.surface],
    ['onAccent on accent', theme.onAccent, theme.accent],
  ];
  return pairs.flatMap(([label, text, background]) => {
    const ratio = contrastRatio(text, background);
    return ratio >= MIN_CONTRAST ? [] : [`${label}: ${ratio.toFixed(2)} to 1`];
  });
}
