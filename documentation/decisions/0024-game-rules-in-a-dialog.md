# 0024. Modules give their rules; the core shows them in a dialog

- Status: Accepted
- Date: 2026-12-30

## Context

Players forget what a roll or a card is worth, and leave the scorecard to look it up. The rules belong to a game, but every game needs the same way to open them. An open game also holds things that leaving the page would lose: the undo history is only in memory ([ADR 0014](0014-undo-history-in-memory-only.md)), and typed points are not saved until the user adds them.

## Decision

A game module may provide `Rules`, a component with plain elements (headings, paragraphs, lists, and tables). The core shows an info icon in the top bar of that game's page and of its open games. The icon opens the rules in a native modal `<dialog>` over the page, in the game's theme. A game without `Rules` has no icon.

The rules are text to read. The app does not enforce them.

## Alternatives considered

- A separate rules page: simple to link to, but leaving the open game loses the undo history and the typed points.
- Each game builds its own button and dialog: more freedom, but repeated work, and closing or focus could differ from game to game.
- Rules as Markdown or plain data: needs a parser or a format of our own, and could not show things like example dice as easily.

## Consequences

- A new game gets the icon, the dialog, and its styles by adding one component.
- The open game stays in place under the dialog, so nothing is lost.
- The browser handles Escape, focus, and the layer above the page. jsdom does not have `showModal`, so the test setup has a small stand-in, and the real behavior needs a check in a browser.
- The rules have no address of their own, so they cannot be linked to.
