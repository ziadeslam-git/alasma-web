# V2-F17 · أرقام الطلبات في حساب العميل

Status: To Do Depends on: —

## What

The awaiting / shipping / delivered stat cards on the customer orders list (flag `orders-stats`).

## Why

- `features.ts`: "the API sends no per-status counts".

## How

Not planned yet.

From code (c225f6b): `src/modules/orders/components/orders-stats.tsx` wraps the cards in
`FeatureGate badge="inline" feature="orders-stats"`. `GET /orders` takes `status`, `page`, `pageSize`; no counts.

## Acceptance Criteria

- [ ] The numbers come from the API; the UI counts nothing.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: A counts endpoint for the customer, like `/admin/orders/counts`? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
