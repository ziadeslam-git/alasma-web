# T003 · Review the home and event flags

Status: To Do
Depends on: none
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-A3

## What

For each of `home-banners`, `home-quotes`, `where-to-find` and `event-register`: wire it if a public endpoint exists, otherwise keep it `soon`.

## Why

The backend delivered Week 5 while these flags stayed `soon`.

## How

1. Contract: check each endpoint in `openapi.json`.
2. Report wired / not wired per flag; change only the flags whose endpoint exists and whose place is approved (see T019).

## Acceptance Criteria

- [ ] A table of the four flags with the endpoint found and the decision.

## Blockers

Banners and quote of the day wait on T019 (placement).

## Open Questions

- Q1: `event-register`: the API has no registration endpoint. Keep it `soon` for V1? -> Answer: unanswered

## Reuse

`src/shared/config/features.ts`, `FeatureGate`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
