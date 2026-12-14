# T001 · Offers form picks books with BookOptionPicker

Status: To Do
Depends on: none
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-A1

## What

The offers form lets an admin search and pick several books through `/admin/books/options` (300 ms search), instead of loading only the first 100 books.

## Why

The current form loads the first 100 books only, so later books cannot be picked.

## How

1. Contract: confirm `/admin/books/options` in `openapi.json`.
2. Module: reuse `BookOptionPicker` from `@/modules/admin-books` in the offers form named in Q1.
3. Tests: picker search, multi-select, submit payload.

## Acceptance Criteria

- [ ] Any book can be found by search and picked, not only the first 100.
- [ ] Gates pass; screens at 390 and 1280.

## Blockers

None.

## Open Questions

- Q1: Which form is "the offers form": bundles (`admin-bundles`), discounts or coupons? `BookOptionPicker` is already used in coupon targets, reservations and quotes, not in `admin-bundles` (checked 2026-12-14). -> Answer: unanswered

## Reuse

`src/modules/admin-books/components/book-option-picker.tsx` and its test.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
