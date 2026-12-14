# T007 · Show average rating and subscriber count cards

Status: To Do
Depends on: none
Pair: backend B-1, B-2 (delivered)
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-B1, F-B2

## What

The admin cards show `averageRating` (with `formatNumber`) and `subscribedCount` instead of a dash.

## Why

The cards are empty.

## How

1. `pnpm api:sync` and `pnpm api:types`.
2. Wire the two cards.
3. Tests.

## Acceptance Criteria

- [ ] Both cards show API values; numbers use the Latin-digit helper.

## Blockers

None.

## Open Questions

- Q1: `averageRating` and `subscribedCount` already appear in `admin-reviews` and `admin-users` (checked 2026-12-14). Is this done? -> Answer: unanswered

## Reuse

`src/shared/lib/format`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
