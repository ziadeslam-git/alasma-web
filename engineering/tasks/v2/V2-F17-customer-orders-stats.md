# V2-F17 · أرقام الطلبات في حساب العميل

Status: To Do Depends on: —

## What

The awaiting / shipping / delivered stat cards on the customer orders list (flag `orders-stats`).

## Why

- `features.ts`: "the API sends no per-status counts".
- Main spec (V1 page, ميزات V1): ««طلباتي» | جدول: تم الشحن؟ يمكن الإلغاء؟…». No main-spec line asks for the count
  cards.

## How

Not planned yet.

From code (c225f6b): `src/modules/orders/components/orders-stats.tsx` wraps the cards in
`FeatureGate badge="inline" feature="orders-stats"`. `GET /orders` takes `status`, `page`, `pageSize`; no counts.

### Screens and API

| Screen / route                | Component(s)                          | Endpoint (METHOD path)                              | Fields shown (from the response)                                                                                                                                                                                        | States                                                     |
| ----------------------------- | ------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| My orders · `/account/orders` | `orders-list.tsx`, `orders-stats.tsx` | `GET /api/v1/orders` (`status`, `page`, `pageSize`) | `PagedResultOfOrderListItemDto`: `items` (`orderNumber`, `status`, `total`, `itemsCount`, `canCancel`, `createdAt`), `totalCount`. Counts could come from `totalCount` with `pageSize=1` per status (one option for Q1) | loading; empty; error; soon: `orders-stats` (inline badge) |

## Acceptance Criteria

- [ ] The numbers come from the API; the UI counts nothing.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: A counts endpoint for the customer, like `/admin/orders/counts`? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
