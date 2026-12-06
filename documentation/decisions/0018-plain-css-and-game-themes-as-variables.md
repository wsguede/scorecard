# 0018. Plain CSS with custom properties; game themes as variables

- Status: Accepted
- Date: 2026-12-06

## Context

The app had no styles. The PRD asks each scorecard to look like its game, and the app is mostly used on a phone. Every later game will copy the pattern set by the first styled pages, so the approach must be cheap to follow and must not let one game break the look of the core or of another game.

The core never imports a specific game ([ADR 0004](0004-game-modules-and-shared-core.md)). The planned PNG export snapshots the board's DOM ([ADR 0009](0009-png-export-by-dom-snapshot.md)), so web fonts and some CSS effects may not show in the picture.

## Decision

Style the app with plain CSS. A global stylesheet (`src/ui/global.css`) holds a small reset, the system font stack, the color tokens, and base element styles. A component that needs more has a CSS Module (`*.module.css`) next to it. Vite supports CSS Modules with no setup.

Every core part reads its colors from four custom properties: `--surface`, `--on-surface`, `--accent`, and `--on-accent`. Lines, muted text, and raised cards are derived from them with `color-mix()`. The neutral values are dark on `:root` and light under `prefers-color-scheme: light`.

A game module may give a `theme`: those four colors as `#rrggbb` strings. On the game's page and while one of its games is open, the core sets them as inline custom properties on a wrapper around the whole page, including the top bar and the core's own controls, and on the `<html>` element, so the footer and the area shown when the user pulls past the end of the page match. On the home page, the core sets them on each part that belongs to one game: the game's tile, the Continue card, and that game's saved games entries. A test checks that each theme's two text pairs reach a contrast ratio of 4.5 to 1. Anything richer than flat colors (for example a felt texture) the board paints itself, in its own CSS Module.

## Alternatives considered

- Tailwind: a new build dependency and a second styling language in every component. Long class lists make game boards harder to read.
- CSS-in-JS (for example styled-components or vanilla-extract): runtime or build cost and a dependency. Custom properties already give runtime theming.
- One global stylesheet only: class names from different games and core parts would clash as games are added.
- A theme as a CSS class or stylesheet that the core loads: the core could not check contrast, and a game could restyle core parts by accident.
- A token for each component (bar background, button background, and so on): each game would have to set dozens of values.

## Consequences

- No new dependency. Each game adds one small object and its own CSS Module.
- Core parts fit any theme without changes, as long as they use only the four roles and shades derived from them.
- A game cannot restyle core parts beyond those four colors. This is intended.
- `color-mix()` needs a 2023 or later browser. An older browser shows the base color with no derived shade, which is still readable.
- Tests run in jsdom, which does not lay out or paint. The look and the mobile layout are checked by hand on a phone.
