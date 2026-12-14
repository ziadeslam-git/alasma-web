# T005 · تأكيد books[] وitemsCount وsuggestions

Status: Done Depends on: —

## Required

From the plan, المرحلة A, row F-A5: confirm that `books[]`, `paymentStatus`, `itemsCount` and `suggestions`, which the
API sends, are wired; each "No" is wired or recorded as not wanted.

## Implemented

Done 2026-12-14.

| Field                                 | Result                                                                                                 |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `AdminOrderListItemDto.paymentStatus` | Wired: a status pill in the orders list; a dash when `null`                                            |
| `CartDto.totalQuantity`               | Wired: the header badge and the mini cart read it instead of adding the lines up                       |
| `AdminOrderListItemDto.itemsCount`    | Already wired: the «كتب» column                                                                        |
| `AdminOrderListItemDto.books`         | Not wanted: `design/AdmOrders.dc.html` shows a number in «كتب», not titles or covers                   |
| `/search/suggestions`                 | Not wanted in V1: its extra part is authors, which is V2 (V2-F06); the overlay keeps `/search/suggest` |

## Where

- `src/modules/admin-orders/components/orders-columns.tsx`
- `src/modules/cart/components/mini-cart.tsx`, `cart-count-badge.tsx`

## Acceptance

- [x] A wired / not wired table with file paths — above.
- [x] Each "No" row is wired or recorded as not wanted — above.
- [x] Gates: format, typecheck, lint, lint:css, 2393 unit tests, api:check, build; e2e `admin-orders` and `cart-dev`
      33 passed

## Notes

- Deviations from the frame: none; the pill is the existing `StatusPill` with the `admin.status.payment` words.

## Bugs

None recorded.
