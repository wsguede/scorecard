# 0001. Record decisions as ADRs

- Status: Accepted
- Date: 2026-12-05

## Context

The product and its architecture were designed in one discussion. Later changes, often made by coding agents, need to know why things are the way they are, so they do not undo a choice by accident.

## Decision

We record each important decision as a short architecture decision record (ADR) in `documentation/decisions/`, using the template and rules in [README.md](README.md).

## Alternatives considered

- Decisions inside the PRD: the PRD describes what to build and changes often. Mixing in the "why" makes both harder to read.
- Decisions only in OpenSpec `design.md` files: those are archived with each change and are hard to find later.

## Consequences

- A reader can find the reason for a choice in one place.
- Each change that makes a lasting decision must also add an ADR.
