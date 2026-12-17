# T050 · تفريغ المفضلة وأضف المتاح إلى السلة

Status: Blocked Depends on: AlAsmaPro bulk endpoints (to be requested)

## Required

### What

Turn on the two wishlist actions that are «قريباً» today (`wishlist-clear`, `wishlist-add-available`):

- «تفريغ المفضلة»: asks «متأكد؟» in a dialog, then clears the whole list.
- «أضف المتاح إلى السلة»: adds only the books that are in stock and says how many were added and how many were skipped.

### Why

- Asked by Ziad on 2026-12-17. The committed contract has no bulk call for either: the wishlist has only
  `GET /wishlist`, `GET /wishlist/ids`, `PUT`/`DELETE /wishlist/{bookId}`; the cart adds one line per
  `POST /cart/items`. A loop of one request per book (up to 500 books) is not acceptable (owner rule from the coordinator:
  no per-item loops), so the actions stay behind their flags.

### Backend request (AlAsmaPro)

- `DELETE /api/v1/wishlist` → 204: removes every saved book of the caller.
- `POST /api/v1/wishlist/add-available-to-cart` → `{ added: number, skipped: number }` (and the cart is updated): adds one
  copy of every saved book that is in stock and not already in the cart, skips the rest; the API decides stock, the
  frontend shows the two numbers.

### Backend contract (relayed 2026-12-17, code done, not yet in the committed openapi.json)

Both behind `Catalog.Wishlist`, no-store:

- `DELETE /api/v1/wishlist` → 204 (also when the list is empty).
- `POST /api/v1/wishlist/add-available-to-cart` (confirmed email required) → 200
  `{ added, skipped, skippedItems: [{ bookId, reason }] }`, reasons `out_of_stock` | `unavailable` | `already_in_cart`;
  quantity 1 each; a book already in the cart is skipped and left unchanged; the wishlist itself is not modified.

This answers the open question about books already in the cart (skipped, unchanged). Implement after `pnpm api:sync` once
the backend commit is pushed.

### Frontend work after the contract lands

- `pnpm api:sync`, both actions in `wishlist-view.tsx` behind `wishlist-clear` and `wishlist-add-available` (flip to `live`),
  confirm dialog for the clear, toast with «أضيف N وتخطّينا M», `notifyCartChanged()` after the add, hearts store reset
  after the clear, tests and screenshots at 390 and 1280.

## Open Questions

- Should the clear also be limited to the current page? (assumed: no, the whole list)

## Bugs

None recorded.
