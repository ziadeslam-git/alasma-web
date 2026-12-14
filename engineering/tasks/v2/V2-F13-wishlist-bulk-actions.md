# V2-F13 · مسح المفضلة وإضافة المتاح للسلة

Status: To Do Depends on: —

## What

The clear-all and add-available-to-cart actions on the wishlist page (flags `wishlist-clear`,
`wishlist-add-available`).

## Why

- `features.ts`: clear "the API has no bulk delete"; add available "no bulk endpoint".

## How

Not planned yet.

From code (c225f6b): `src/modules/wishlist/components/wishlist-view.tsx` wraps both in `FeatureGate`. Contract:
`/wishlist`, `/wishlist/ids`, `/wishlist/{bookId}`; no bulk route.

## Acceptance Criteria

- [ ] Each action is one API call with a confirmation, and the list refreshes after it.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Bulk endpoints, or loop the single calls on the client? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
