# V2-F13 · مسح المفضلة وإضافة المتاح للسلة

Status: To Do Depends on: —

> 2026-12-17: moved to V1 closing and delivered, see [T050](../v1/closing/phase-2-api-gaps/T050-wishlist-bulk-actions.md).

## What

The clear-all and add-available-to-cart actions on the wishlist page (flags `wishlist-clear`,
`wishlist-add-available`).

## Why

- `features.ts`: clear "the API has no bulk delete"; add available "no bulk endpoint".
- Main spec (client document, قائمة المفضلة للعملاء): «- إتاحة قائمة مفضلة للعملاء المسجلين والزوار دون حساب.» No
  main-spec line asks for clear-all or add-available.

## How

Not planned yet.

From code (c225f6b): `src/modules/wishlist/components/wishlist-view.tsx` wraps both in `FeatureGate`. Contract:
`/wishlist`, `/wishlist/ids`, `/wishlist/{bookId}`; no bulk route.

### Screens and API

| Screen / route                 | Component(s)        | Endpoint (METHOD path)                        | Fields shown (from the response)                                                                                                         | States                                                                                              |
| ------------------------------ | ------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Wishlist · `/account/wishlist` | `wishlist-view.tsx` | `GET /api/v1/wishlist` (`page`, `pageSize`)   | `WishlistItemDto`: `id`, `title`, `slug`, `authors`, `coverImageUrl`, `price`, `finalPrice`, `discountPercent`, `stockStatus`, `addedAt` | loading; empty; error (partial failure on a loop); soon: `wishlist-clear`, `wishlist-add-available` |
|                                |                     | `DELETE /api/v1/wishlist/{bookId}` (per book) | clear all = loop (Q1)                                                                                                                    |                                                                                                     |
|                                |                     | `POST /api/v1/cart/items` (per book)          | body `AddCartItemRequest` `bookId`, `quantity`; add available = loop over `stockStatus` ≠ `OutOfStock` (Q1)                              |                                                                                                     |

## Acceptance Criteria

- [ ] Each action is one API call with a confirmation, and the list refreshes after it.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Bulk endpoints, or loop the single calls on the client? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
