# T048 · تغيير كمية السلة بدون وميض

Status: Done Depends on: —

## Required

### What

On the cart page every + or − press made the whole cart disappear and come back (a skeleton flash) before the number
changed. Reported by Ziad on 2026-12-17. Expected: nothing leaves the screen, the number changes at once, only that line
shows a light pending state, the totals follow when the API answers, and a refusal puts the old number back with the
Arabic reason.

### Why

- `useCart().refresh()` set `isLoading: true` on every change event, and the page and the mini cart show a skeleton for
  `isLoading`, so each press swapped the content for a skeleton and back.
- The UI never computes money (AGENTS.md): the new quantity is shown at once, the totals stay the API's and show as
  pending until the refreshed cart arrives.

### Acceptance Criteria

- No full-cart loading state on a change: the page and the mini cart keep the current cart while it refreshes.
- The quantity shown changes at once; only that line is marked pending (`aria-busy`) with its buttons disabled; the other
  lines stay usable; the subtotal and total show dimmed (old values) until the API's arrive.
- A refusal (for example `409 stock_insufficient`) restores the number and shows the Arabic message.
- Results cannot arrive out of order: one request per line at a time, and a refresh that is not the latest is ignored.
- The mini cart and the header count behave the same. Screenshots at 390 and 1280; tests for the rollback path.

## Implemented

- `use-cart.ts`: `isLoading` is only for a cart that has not arrived; a refresh sets `isRefreshing` and keeps the cart; a
  failed refresh keeps the cart on screen instead of replacing it with the error.
- `cart-view.tsx`: per-line pending state (`changeLine`), the optimistic quantity, rollback with the Arabic error, the old
  totals and the line total dimmed while pending (`aria-busy` on the line and on the summary). Clear-cart and coupon stay
  global and wait while a line is pending. `CartPageClient` passes `isRefreshing`.
- `cart-view.module.css`: `.pendingValue` and the `aria-busy` line.
- Tests: `cart-view.test.tsx` (+2: optimistic and per-line pending; rollback with the Arabic reason), `use-cart.test.tsx`
  (+1: the cart stays through a refresh and a failed refresh), `e2e/cart-quantity-pending.spec.ts` (+2).

## Where

- `src/modules/cart/components/use-cart.ts`, `cart-view.tsx`, `cart-view.module.css`, `cart-page-client.tsx`
- `e2e/cart-quantity-pending.spec.ts`

## Acceptance

- [x] No skeleton on a change — evidence: `keeps the cart on screen while it refreshes…`, e2e `a quantity change keeps the cart on screen…` (`getByRole('status')` count 0).
- [x] Number at once, line-only pending, totals dimmed — evidence: `shows the new quantity at once…`, screenshots at 390 and 1280 (held request).
- [x] Rollback with the Arabic reason — evidence: `rolls the quantity back…`, e2e `a refused change puts the old number back and says why`.
- [x] No out-of-order results — evidence: one request per line (its buttons are disabled), the latest refresh wins (`requestVersion`).
- [x] Mini cart — it reads the same `useCart`, so the drawer keeps its list during a refresh; its count follows the API's cart when it arrives.

## Notes

- Decided: the header count and mini cart are not optimistic (they follow the API's cart); only the cart page number is.
- Not changed: the checkout page also reads `useCart`, so it no longer flashes on a refresh either.
- Ziad's real-API e2e: not run.

## Bugs

None recorded.
