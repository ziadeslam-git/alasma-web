# V2-F22 · عناصر الطلبات المعطّلة وجرس الداشبورد

Status: To Do Depends on: —

## What

The admin orders list parts drawn inert (payment status column, edit and delete buttons) and the bell in the admin
top bar.

## Why

- Week F3 (قواعد الشل): «عناصر مفيهاش API … ما بتظهرش أو بتظهر Soon حسب `features.ts`».

## How

Not planned yet.

From code (c225f6b):

- `src/modules/admin-orders/components/orders-columns.tsx`: "the payment status (a dash for every row) and the edit and
  delete buttons (no screen yet)"; `OrderListItemDto` has no payment status.
- `src/modules/admin-shell/components/admin-shell.tsx`: "The bell has no page yet, so it is inert".

## Acceptance Criteria

- [ ] Each control is live only with API data or a screen behind it; otherwise it is removed from the frame by Ziad's
      decision.

## Blockers

- No payment status in the list DTO; no admin notifications endpoint.

## Open Questions

- Q1: What does editing or deleting an order mean, given orders move only by `allowedActions`? -> Answer: unanswered
  (Ziad)
- Q2: What does the admin bell list (open alerts, pending book requests)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
