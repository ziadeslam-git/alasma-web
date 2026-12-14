# V2-F12 · حفظ لوقت لاحق في السلة

Status: To Do Depends on: —

## What

The «حفظ لوقت لاحق» action on a cart line (flag `save-for-later`).

## Why

- V1 Closing Plan §5 (فرونت soon): «حفظ لوقت لاحق».
- Main spec: no line asks for «حفظ لوقت لاحق». Closest (client document): «- حفظ سلة العميل إذا غادر المتجر دون إتمام
  الطلب، بالقدر الذي تسمح به آلية الموقع والحساب/الجلسة.»

## How

Not planned yet.

From code (c225f6b): `src/modules/cart/components/cart-view.tsx` wraps the action in
`FeatureGate feature="save-for-later"`.

### Screens and API

| Screen / route             | Component(s)                                             | Endpoint (METHOD path)                                                    | Fields shown (from the response)                                                                                | States                                                                          |
| -------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Cart line action · `/cart` | `cart-view.tsx` (`FeatureGate feature="save-for-later"`) | `GET /api/v1/cart`                                                        | `CartDto` `items` (`CartLineDto`: `itemId`, `productId`, `kind`, `title`, `quantity`, `unitPrice`, `lineTotal`) | soon: `save-for-later`; error (wishlist call fails, the line stays in the cart) |
|                            |                                                          | `PUT /api/v1/wishlist/{bookId}` then `DELETE /api/v1/cart/items/{itemId}` | option A of Q1 (book lines only; bundle lines have no wishlist)                                                 |                                                                                 |
|                            |                                                          | a separate saved list: no route, Q1 option B                              | —                                                                                                               |                                                                                 |

## Acceptance Criteria

- [ ] The saved line leaves the cart and appears where the design puts it.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Is saving for later the same as moving the book to the wishlist (`PUT /wishlist/{bookId}`), or a separate list?
  -> Answer: unanswered (Ziad)

## Bugs

None recorded.
