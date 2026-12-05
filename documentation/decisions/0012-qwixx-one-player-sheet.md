# 0012. Qwixx is a one-player sheet

- Status: Accepted
- Date: 2026-12-05

## Context

In Qwixx, every player marks their own sheet at the same time. One phone cannot be passed around fast enough. Farkle and Rummy are different: one person keeps score for the whole table.

## Decision

A Qwixx record holds exactly one player. Each player uses their own phone. Farkle and Rummy records hold the whole table. All records keep the same shape (a `players` list), so the core does not need special cases.

## Alternatives considered

- One phone holding every player's Qwixx sheet, with tabs: possible, but it does not match how the game is played.

## Consequences

- A Qwixx history entry shows only that player's score, not the winner.
- Qwixx player limits are a minimum of 1 and a maximum of 1.
