# T040 · تاريخ التسليم المتوقع

Status: Done Depends on: — Track: V1 closing · Phase 2 (API gaps) · FE-9

## Required

From the plan "✅ FE-9: توصيل بيانات الباك الجديدة (2026-12-14)": النتيجة: ... تاريخ التسليم المتوقع ...
Backend commit f09d5ea ("feat: delivery date, rating distribution, email redesign, double-submit guards") added
`expectedDeliveryDate` to the shipment.

## Implemented

- Admin order details: the shipment form has a date input for the expected delivery date. It is always sent
  (`expectedDeliveryDate: expected || null`) because the API clears the date when it is left out; read-only when the
  shipment is not editable.
- Customer order page: the status panel adds "expected delivery {date}" after the shipment line while the order is
  not delivered.

## Where

- `src/modules/admin-orders/components/shipment-form.tsx`, `src/modules/admin-orders/api/admin-order-details-api.ts`
  (`expectedDeliveryDate` in the shipment model and the `UpdateShipmentRequest` body).
- `src/modules/orders/components/order-status-panel.tsx` — `text.expectedDelivery`.
- Tests: `admin-order-details-page.test.tsx` (the shipment body now carries `expectedDeliveryDate: null`),
  `orders-restyle.test.tsx` (fixture field).

## Acceptance

- [x] The owner sets the date and the customer sees it until delivery — evidence: the files above.
- [ ] A test with a non-null date — none at a693eae (fixtures use `null`).

## Notes

Shipped in a693eae.

## Bugs

None recorded.
