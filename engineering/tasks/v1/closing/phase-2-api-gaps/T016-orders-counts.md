# T016 · كروت الطلبات من /admin/orders/counts

Status: Done Depends on: —

## Required

From the plan, المرحلة B, row B-5 ← F-B5: connect `/admin/orders/counts`; the four cards were filled by four list
calls. Acceptance in the plan: "One call fills the cards."

## Implemented

Done 2026-12-14. The cards now read `GET /api/v1/admin/orders/counts` (`byStatus`, `total`), in two calls instead of
four.

- Call 1, with today's period (`from`, `to`): `total` fills «طلبات اليوم».
- Call 2, no filter: `byStatus` fills «بانتظار مراجعة الدفع», «قيد التجهيز», «في الطريق» (all orders, as before).
- A failing call leaves a dash on its own cards only; the list is unaffected.

## Where

- `src/modules/admin-orders/api/admin-orders-api.ts` — `getAdminOrderCounts`
- `src/modules/admin-orders/hooks/use-order-kpis.ts`
- Tests: `admin-orders-page.test.tsx`, `e2e/admin-orders.spec.ts`

## Acceptance

- [x] The cards are filled from `/admin/orders/counts` — evidence: `admin-orders-page.test.tsx`
- [ ] One call fills the cards — not possible: today's total needs a period and the three status cards count every
      order, and the endpoint takes one period per call. Two calls keep the meaning of every card.
- [x] Gates: format, typecheck, lint, lint:css, api:check, 2393 unit tests, build; e2e `admin-orders` 15 passed

## Notes

- Decided: two calls rather than one (the safest reading; changing the status cards to "today only" would change what
  they mean). Open for Ziad if he wants that instead.
- Deviations from the frame: none.

## Bugs

None recorded.
