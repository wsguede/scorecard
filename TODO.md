# TODO

Known issues and open questions that are not yet part of an OpenSpec change. When a change picks up an item, remove it here in that same change.

## Open questions for `add-export-import`

- [ ] Duplicate import: when an imported record has the same id as a game already in the history, does the import replace it, skip it, or add a copy?
- [ ] PNG of a Farkle game: the shade at the top of the row window (`.window::before` with `data-older`) can show up in the picture. Hide it during the capture.

## Deferred ideas

Agreed in the `add-scorecard-core` discovery, but left for later changes.

### Configurable winning score for Farkle

Farkle uses a fixed winning score of 10,000. Players will want to change it. This needs game-specific options on the core setup screen ([ADR 0011](documentation/decisions/0011-new-game-setup-in-the-core.md)), which the module contract does not support yet.

### Changing player order

Players will want to move players around. In Farkle, a turn belongs to the player at `turn index % player count`. If players are reordered after the first turn, past turns would move to other players. Allow reordering only before the first turn, or store a player id on each turn (a state version change with a migration).

### In-app light and dark switch

The neutral app look follows the device's light or dark setting (`app-shell` spec). Some users will want to choose it in the app. This needs a stored setting outside the game records and a way to override `prefers-color-scheme`. Left out of `add-site-design`.

### Tap dice to calculate Farkle points

The scorekeeper types points. A later option could let them tap the dice and fill in the points field. The stored state would not change, because it holds points, not dice.

## Known technical issues

### The ruleset for `main` protects no branch

The GitHub ruleset "Main" is active, but it names no target branch, so it applies to nothing. A direct push to `main` deploys to production. In the repository settings, add the default branch as its target, and add the rule "Require a pull request before merging" ([ADR 0020](documentation/decisions/0020-agents-never-merge-or-deploy.md)).

### Start gives no message when storage is full

When `localStorage` cannot be written, the open game shows "could not save" and keeps playing. Start on the setup screen does not handle this yet: `store.create` raises `SaveError`, and nothing visible happens. (Delete is fine: a failed index write is left for index repair, and the history skips records that no longer exist.)

Decide what the user sees (for example, a message on the setup screen), add it to the `game-setup` spec, then handle `SaveError` in the setup.

### npm blocks the install scripts of esbuild and workerd

npm 11 does not run the `postinstall` scripts of `esbuild` (a dependency of Vite) and `workerd` (a dependency of Wrangler). It shows a warning on every `npm install` and `npm ci`. The build, tests, and `wrangler deploy --dry-run` all work without these scripts, so they are not approved.

If `wrangler dev` or a later tool fails because of a missing binary, review the scripts with `npm install-scripts ls`. Approve only the ones needed, with `npm install-scripts approve <package>`.

### The router needs two or more routes

The `preact-iso` type for `Router` children is an array of elements. A `Router` with one `<Route>` child fails the typecheck. `src/app/App.tsx` has a home route and a not-found route, so this does not cause a problem now. Keep the not-found route, or wrap a single route in an array.
