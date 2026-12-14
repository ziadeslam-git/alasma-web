# T006 · "إصدار الدار" badge on the house's own books

Status: Blocked
Depends on: none
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-A6

## What

A badge built from tokens shows on book cards and the book page when `isOwn` is true. Text in `ar.json`.

## Why

Owner decision 2026-12-09: a gold medal badge in the cover corner, with the golden feather from the logo instead of a star.

## How

1. Component in `src/shared/ui` or `catalog` (Q1).
2. Use on the card and the book page.
3. Tests and screens at 390 and 1280.

## Acceptance Criteria

- [ ] The badge shows only for `isOwn = true`.

## Blockers

Waits for the owner's go-ahead ("نفّذ").

## Open Questions

- Q1: `isOwn` is already read in `catalog/components/book-details-view.tsx`. Is part of the badge already built? -> Answer: unanswered

## Reuse

`book-cover`, `catalog` components.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
