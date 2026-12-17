# T050 · تفريغ المفضلة وأضف المتاح إلى السلة

Status: Done Depends on: AlAsmaPro T040 (the two bulk endpoints)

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

## Implemented

- `pnpm api:sync` + `api:types` against AlAsmaPro T040: `DELETE /api/v1/wishlist` (204) and
  `POST /api/v1/wishlist/add-available-to-cart` (`WishlistToCartResult`).
- `wishlist-api.ts`: `clearWishlist`, `addAvailableToCart`; `wishlist-store.ts`: `clearWishlisted` empties every heart after
  the answer. No per-book loop anywhere.
- `wishlist-view.tsx`: «تفريغ المفضلة» opens an alert dialog first («هل تريد تفريغ المفضلة؟»), then one request, the page shows
  the empty state and a toast. «أضف المتاح إلى السلة» sends one request, shows a summary («أُضيف N وتخطّينا M» with one line
  per reason: نفد المخزون، غير متاح للشراء، موجود في السلة) with a link to the cart, and calls `notifyCartChanged()` so the
  header count refreshes. `403 email_not_confirmed` shows the confirm-email banner; `409 cart_busy` and the other codes show
  their Arabic text (`apiErrors.codes.cart_busy` added). Both buttons wait while a request runs.
- Flags `wishlist-clear` and `wishlist-add-available` are now `live`.
- Tests: `wishlist-view.test.tsx` (+4: confirm then clear, cancel, add summary with reasons, unconfirmed email and busy cart).

## Where

- `src/modules/wishlist/api/wishlist-api.ts`, `state/wishlist-store.ts`, `components/wishlist-view.tsx`, `wishlist.module.css`
- `src/shared/config/features.ts`, `features.test.ts`

## Acceptance

- [x] Clear asks first, then clears with one request — evidence: `asks first, then clears the whole list…`, `does not clear when the dialog is cancelled`.
- [x] Add-available sends one request and shows added, skipped and the reasons; the cart count refreshes — evidence: `adds what can be bought in one request…`.
- [x] Unconfirmed email and a busy cart are handled in Arabic — evidence: `shows the confirm-email banner, and the Arabic reason for a busy cart`.
- [x] Flags flipped only now that both work end to end; screenshots at 390 and 1280 (dialog, summary).

## Notes

- Decided: the skip reasons come from `skippedItems` (counted per reason), the summary stays until dismissed.
- The wishlist itself is not changed by the add (the API's rule); the books stay saved.
- Ziad's real-API e2e for both actions: not run.

## Bugs

None recorded.
