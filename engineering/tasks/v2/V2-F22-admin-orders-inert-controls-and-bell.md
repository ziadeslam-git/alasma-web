# V2-F22 · عناصر الطلبات المعطّلة وجرس الداشبورد

Status: To Do Depends on: —

## What

The admin orders list parts drawn inert (payment status column, edit and delete buttons) and the bell in the admin
top bar.

## Why

- Week F3 (قواعد الشل): «عناصر مفيهاش API … ما بتظهرش أو بتظهر Soon حسب `features.ts`».
- Main spec: no line names these controls or the bell. The source is the Week F3 shell rule above.

## How

Not planned yet.

From code (c225f6b):

- `src/modules/admin-orders/components/orders-columns.tsx`: "the payment status (a dash for every row) and the edit and
  delete buttons (no screen yet)". The list DTO `AdminOrderListItemDto` now has `paymentStatus` (contract
  synced at a693eae), so the column can be wired; the code still draws a dash.
- `src/modules/admin-shell/components/admin-shell.tsx`: "The bell has no page yet, so it is inert".

### Screens and API

| Screen / route                | Component(s)         | Endpoint (METHOD path)            | Fields shown (from the response)                                                                                                                                                                                                                                                            | States                                                                          |
| ----------------------------- | -------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Orders list · `/admin/orders` | `orders-columns.tsx` | `GET /api/v1/admin/orders`        | `AdminOrderListItemDto`: `orderNumber`, `recipientName`, `phone`, `governorate`, `books`, `itemsCount`, `total`, `status`, `paymentMethod`, `paymentStatus` (`PaymentStatus`, nullable; in the contract since a693eae, the column still shows a dash), `hasProof`, `createdAt`, `expiresAt` | loading; empty; error; edit and delete buttons inert; permission: `Orders.View` |
|                               |                      | `GET /api/v1/admin/orders/counts` | `AdminOrderCountsDto`: `total`, `byStatus`                                                                                                                                                                                                                                                  |                                                                                 |
|                               |                      | edit and delete: no route, Q1     | —                                                                                                                                                                                                                                                                                           |                                                                                 |

| Screen / route       | Component(s)      | Endpoint (METHOD path)            | Fields shown (from the response) | States      |
| -------------------- | ----------------- | --------------------------------- | -------------------------------- | ----------- |
| Bell · admin top bar | `admin-shell.tsx` | admin notifications: no route, Q2 | —                                | inert today |

## Acceptance Criteria

- [ ] Each control is live only with API data or a screen behind it; otherwise it is removed from the frame by Ziad's
      decision.

## Blockers

- No admin notifications endpoint; no edit or delete route for orders. The payment status column is unblocked
  (`AdminOrderListItemDto.paymentStatus`).

## Open Questions

- Q1: What does editing or deleting an order mean, given orders move only by `allowedActions`? -> Answer: unanswered
  (Ziad)
- Q2: What does the admin bell list (open alerts, pending book requests)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
