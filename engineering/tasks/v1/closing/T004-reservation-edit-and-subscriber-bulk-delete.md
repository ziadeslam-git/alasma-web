# T004 · Reservation edit shows the current period; bulk subscriber delete on mobile

Status: To Do
Depends on: none
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-A4

## What

Editing a reservation starts with its current period, and the subscriber list allows selecting and deleting several on mobile cards.

## Why

Edge cases found in review.

## How

1. Module: `admin-reservations` form default value.
2. Module: `admin-newsletter` mobile cards selection.
3. Tests for both.

## Acceptance Criteria

- [ ] The edit form shows the saved period.
- [ ] Bulk delete works on mobile cards at 390.

## Blockers

None.

## Open Questions

- Q1: `admin-newsletter` already has a bulk-delete test (`/admin/subscribers/bulk-delete`). Is only the mobile part missing? -> Answer: unanswered

## Reuse

`src/modules/admin-reservations`, `src/modules/admin-newsletter`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
