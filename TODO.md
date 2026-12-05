# TODO

Known issues and open questions that are not yet part of an OpenSpec change. When a change picks up an item, remove it here in that same change.

## Open questions for `add-scorecard-core`

Answer these before writing the proposal. They are product questions, so the answers also go into the [PRD](documentation/prd.md#91-for-the-core-answer-in-add-scorecard-core).

- [ ] Scope: one change, or several (core with Farkle, then export and import, then offline)?
- [ ] Undo after refresh: keep the undo history, or start empty?
- [ ] Duplicate import: replace, skip, or add a copy?
- [ ] Farkle entry: type points per turn, or tap dice?
- [ ] Farkle win: detect the winning score and mark the game finished?
- [ ] Delete: confirm first, or offer "undo delete"?

## Known technical issues

### The game registry does not accept typed game modules

`src/games/registry.ts` types the list as `readonly GameModule[]`, which means `GameModule<unknown, unknown>`. A real module, such as `GameModule<FarkleState, FarkleAction>`, cannot be added to it. TypeScript reports that the `Board` property is not assignable: a component that needs `BoardProps<FarkleState, FarkleAction>` cannot accept `BoardProps<unknown, unknown>`. The `exactOptionalPropertyTypes` setting makes the error stricter. Tests do not catch this now, because the list is empty.

Fix this in `add-scorecard-core` when the first game is added. Options: hide the type parameters behind a registry entry type, or have the core load the board through a function that keeps the state and action types together. The fix needs a type-level test (a typed module added to the registry must compile).

### npm blocks the install scripts of esbuild and workerd

npm 11 does not run the `postinstall` scripts of `esbuild` (a dependency of Vite) and `workerd` (a dependency of Wrangler). It shows a warning on every `npm install` and `npm ci`. The build, tests, and `wrangler deploy --dry-run` all work without these scripts, so they are not approved.

If `wrangler dev` or a later tool fails because of a missing binary, review the scripts with `npm install-scripts ls`. Approve only the ones needed, with `npm install-scripts approve <package>`.

### The router needs two or more routes

The `preact-iso` type for `Router` children is an array of elements. A `Router` with one `<Route>` child fails the typecheck. `src/app/App.tsx` has a home route and a not-found route, so this does not cause a problem now. Keep the not-found route, or wrap a single route in an array.
