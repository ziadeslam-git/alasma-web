# V2-17 · «أبلغني» عند التوفّر وتذكير السلة المتروكة

Status: To Do Depends on: AlAsmaPro V2-17
Pair: AlAsmaPro V2-17

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): «أبلغني» عند توفّر الكتاب وتذكير السلة المتروكة (إن لم تتبنّ في V1).
Frontend side: the notify-me action on an out-of-stock book (card and book page), and the notify-me counts in the
admin stock page.

## Why

- Open Questions §3 (Endpoints ناقصة): "«أبلغني عند التوفر» (مطلوب في V1)" and "السلات المتروكة".
- Week F2: مهمة 20 («أبلغني عند التوفر») ← V2 بقرار الباك إند 2026-11-06.
- Week F3 "Version 2 / نواقص الباك": «عدد طلبات «أبلغني» لكل كتاب» in the stock page (مهمة 16).

## How

Not planned yet.

From code (c225f6b):

- Flag `reservations-notify-me` = `soon`; gated with `whenSoon="hide"` in
  `src/modules/catalog/components/book-card.tsx` and `book-details-view.tsx`.
- `src/shared/config/feature-flags/feature-flags.ts` maps it to backend flag `Catalog.Reservations`.
- `src/modules/admin-stock/components/stock-columns.tsx`: the «أبلغني» column shows the neutral dash (no data).
- The abandoned-cart reminder is an e-mail from the API; the admin abandoned-carts screen is
  [V2-F18](V2-F18-admin-abandoned-carts.md).

## Acceptance Criteria

- [ ] `reservations-notify-me` turns `live` only after AlAsmaPro V2-17 is Done and the real-API e2e passed on Ziad's
      machine.
- [ ] The card matches `design/Store.dc.html` at 390 and 1280 (`design/Product.dc.html` draws no notify-me action).

## Blockers

- AlAsmaPro V2-17 not built: no notify-me path in the synced `openapi.json`.

## Open Questions

- Q1: Does notify-me need sign-in, and where does the customer see or cancel a request? -> Answer: unanswered (Ziad)
- Q2: Is the `Catalog.Reservations` backend flag the right switch for it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
