# V2-F12 · حفظ لوقت لاحق في السلة

Status: To Do Depends on: —

## What

The «حفظ لوقت لاحق» action on a cart line (flag `save-for-later`).

## Why

- V1 Closing Plan §5 (فرونت soon): «حفظ لوقت لاحق».

## How

Not planned yet.

From code (c225f6b): `src/modules/cart/components/cart-view.tsx` wraps the action in
`FeatureGate feature="save-for-later"`.

## Acceptance Criteria

- [ ] The saved line leaves the cart and appears where the design puts it.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Is saving for later the same as moving the book to the wishlist (`PUT /wishlist/{bookId}`), or a separate list?
  -> Answer: unanswered (Ziad)

## Bugs

None recorded.
