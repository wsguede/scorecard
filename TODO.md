# TODO

Known issues and open questions that are not yet part of an OpenSpec change. When a change picks up an item, remove it here in that same change.

## Open questions for `add-export-import`

- [ ] Duplicate import: when an imported record has the same id as a game already in the history, does the import replace it, skip it, or add a copy?

## Deferred ideas

Agreed in the `add-scorecard-core` discovery, but left for later changes.

### Configurable winning score for Farkle

Farkle uses a fixed winning score of 10,000. Players will want to change it. This needs game-specific options on the core setup screen ([ADR 0011](documentation/decisions/0011-new-game-setup-in-the-core.md)), which the module contract does not support yet.

### Changing player order

Players will want to move players around. In Farkle, a turn belongs to the player at `turn index % player count`. If players are reordered after the first turn, past turns would move to other players. Allow reordering only before the first turn, or store a player id on each turn (a state version change with a migration).

### Tap dice to calculate Farkle points

The scorekeeper types points. A later option could let them tap the dice and fill in the points field. The stored state would not change, because it holds points, not dice.

## Known technical issues

### The game registry does not accept typed game modules

`src/games/registry.ts` types the list as `readonly GameModule[]`, which means `GameModule<unknown, unknown>`. A real module, such as `GameModule<FarkleState, FarkleAction>`, cannot be added to it. TypeScript reports that the `Board` property is not assignable: a component that needs `BoardProps<FarkleState, FarkleAction>` cannot accept `BoardProps<unknown, unknown>`. The `exactOptionalPropertyTypes` setting makes the error stricter. Tests do not catch this now, because the list is empty.

Fix this in `add-scorecard-core` when the first game is added. Options: hide the type parameters behind a registry entry type, or have the core load the board through a function that keeps the state and action types together. The fix needs a type-level test (a typed module added to the registry must compile).

### npm blocks the install scripts of esbuild and workerd

npm 11 does not run the `postinstall` scripts of `esbuild` (a dependency of Vite) and `workerd` (a dependency of Wrangler). It shows a warning on every `npm install` and `npm ci`. The build, tests, and `wrangler deploy --dry-run` all work without these scripts, so they are not approved.

If `wrangler dev` or a later tool fails because of a missing binary, review the scripts with `npm install-scripts ls`. Approve only the ones needed, with `npm install-scripts approve <package>`.

### The router needs two or more routes

The `preact-iso` type for `Router` children is an array of elements. A `Router` with one `<Route>` child fails the typecheck. `src/app/App.tsx` has a home route and a not-found route, so this does not cause a problem now. Keep the not-found route, or wrap a single route in an array.
