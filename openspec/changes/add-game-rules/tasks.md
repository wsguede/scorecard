# Tasks

## 1. Rules in the core (test first)

- [x] 1.1 Write failing tests for every scenario under "Optional rules"; verify they fail because there is no info control
- [x] 1.2 Add `Rules` to the module contract and `src/ui/RulesDialog.tsx`, and show it on the game's page and open games; verify the tests from 1.1 pass

## 2. Farkle rules (test first)

- [x] 2.1 Write failing tests for the scenarios under "Farkle rules"; verify they fail
- [x] 2.2 Add `src/games/farkle/RulesText.tsx`; verify the tests from 2.1 pass

## 3. Documentation and checks

- [x] 3.1 Update the PRD and AGENTS.md; verify `npx prettier --check .` passes
- [x] 3.2 Run `npm run check` and `openspec validate add-game-rules --strict`; verify both pass
- [ ] 3.3 On a phone, 320 px and 375 px wide, portrait and landscape: open the rules on `/farkle` and in an open game; verify that nothing scrolls sideways, the last line can be reached, Close stays in view, and a tap outside closes the rules
