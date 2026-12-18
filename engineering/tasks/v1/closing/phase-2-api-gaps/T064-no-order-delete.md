# T064 · لا حذف للطلبات: «إلغاء الطلب» مكان «حذف»

Status: Done Depends on: —

## Required

### What

The orders list drew an inert «حذف» button on every row. The API has no order delete (an order is only cancelled, so the money and
stock history stay). Ziad accepted no-delete (2026-12-18).

### Acceptance Criteria

- No «حذف» button anywhere in the orders list.
- An admin with `Orders.Cancel` sees «إلغاء الطلب» in the row; it opens the order sheet, where the cancel action (with the
  mandatory reason) already exists. An admin without the permission sees nothing in its place.

## Implemented

- `orders-columns.tsx`: the disabled trash button is replaced by `OrderCancelLink` (`order-view-link.tsx`, gated by `useCan`).
- `ar.json`: `admin.orders.deleteOrder` replaced by `cancelOrder`. Tests updated.

## Deviations

- The row link opens the sheet; it does not cancel by itself, because the list has no `allowedActions` and cancel needs a reason.

## Bugs

None recorded.
