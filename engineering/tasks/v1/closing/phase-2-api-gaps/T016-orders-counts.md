# T016 · كروت الطلبات من /admin/orders/counts (F-B5)

Status: Ready Depends on: —

## What

From the plan, المرحلة B, row B-5 ← F-B5: `/admin/orders/counts` يتربط. Why: الكروت لسه من نداءات القايمة. How: الفرونت
بس لو الـ endpoint موجود. Location: admin-orders/hooks. Validation: unit.

## Why

Four list calls fill four cards.

## How

Already in place: `/admin/orders/counts` is in `src/shared/lib/api/openapi.json`. At a693eae
`src/modules/admin-orders/hooks/use-order-kpis.ts` still reads "four counts from the list endpoint" (Preparing,
PaymentReview, Shipped, ...).

Steps: one call to `/admin/orders/counts` with the same date filter; map its counts to the cards; unit tests.

## Acceptance Criteria

- [ ] One call fills the cards.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
