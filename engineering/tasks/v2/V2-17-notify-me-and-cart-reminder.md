# V2-17 · «أبلغني» عند التوفّر وتذكير السلة المتروكة

Status: To Do Depends on: AlAsmaPro V2-17
Pair: AlAsmaPro V2-17

## What

> 2026-12-17: the notify-me button and the cart reminder moved to V1 closing, see [T044](../v1/closing/phase-2-api-gaps/T044-notify-me-button.md) (decision 013; backend T036/T037, flags `Marketing.CartReminders` and `Catalog.StockAlerts`). This file keeps the backend pairing.

From Notion "Version 2" (ميزات منتجية مؤجّلة): «أبلغني» عند توفّر الكتاب وتذكير السلة المتروكة (إن لم تتبنّ في V1).
Frontend side: the notify-me action on an out-of-stock book (card and book page), and the notify-me counts in the
admin stock page.

## Why

- Open Questions §3 (Endpoints ناقصة): "«أبلغني عند التوفر» (مطلوب في V1)" and "السلات المتروكة".
- Week F2: مهمة 20 («أبلغني عند التوفر») ← V2 بقرار الباك إند 2026-11-06.
- Week F3 "Version 2 / نواقص الباك": «عدد طلبات «أبلغني» لكل كتاب» in the stock page (مهمة 16).
- Main spec (client document, زر «أبلغني عند التوفر»): «تُضاف في صفحة الكتاب الذي نفد من المخزون إمكانية «أبلغني عند
  التوفر»، حتى يتمكن العميل من طلب إشعار عند عودة الكتاب للمخزون.»
- Main spec (client document): «اعتماد قرار: نظام استعادة السلات المتروكة ضمن الإصدار الأول … إتاحة إرسال تذكير لاحق
  للعميل لإكمال الشراء».
- Main spec (V1 page, 🟠 مهم): ««أبلغني عند التوفر» | للكتاب النافد (بدل Pre-order)» and «السلة المحفوظة + تذكير بالإيميل
  | Abandoned Cart بنسخته المبسطة».

## How

Not planned yet.

From code (c225f6b):

- Flag `reservations-notify-me` = `soon`; gated with `whenSoon="hide"` in
  `src/modules/catalog/components/book-card.tsx` and `book-details-view.tsx`.
- `src/shared/config/feature-flags/feature-flags.ts` maps it to backend flag `Catalog.Reservations`.
- `src/modules/admin-stock/components/stock-columns.tsx`: the «أبلغني» column shows the neutral dash (no data).
- The abandoned-cart reminder is an e-mail from the API; the admin abandoned-carts screen is
  [V2-F18](V2-F18-admin-abandoned-carts.md).

### Screens and API

| Screen / route              | Component(s)                                  | Endpoint (METHOD path)                              | Fields shown (from the response)                            | States                                                                                                                        |
| --------------------------- | --------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Book card · lists and rails | `book-card.tsx`, frame `design/Store.dc.html` | `GET /api/v1/books` (and the home rails)            | `BookCardDto` `stockStatus` (`OutOfStock` shows the action) | soon: `reservations-notify-me` (`whenSoon="hide"`); after subscribe: done state; error; sign-in prompt if Q1 = signed-in only |
|                             |                                               | Notify-me subscribe: no route yet, Open Question Q3 | —                                                           |                                                                                                                               |

| Screen / route              | Component(s)            | Endpoint (METHOD path)                                | Fields shown (from the response) | States           |
| --------------------------- | ----------------------- | ----------------------------------------------------- | -------------------------------- | ---------------- |
| Book page · `/books/[slug]` | `book-details-view.tsx` | `GET /api/v1/books/{slug}`                            | `BookDetailsDto` `stockStatus`   | same as the card |
|                             |                         | Notify-me subscribe and «already subscribed» read: Q3 | —                                |                  |

| Screen / route               | Component(s)                          | Endpoint (METHOD path)                                                           | Fields shown (from the response)                                                                                                       | States                                                 |
| ---------------------------- | ------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Admin stock · `/admin/stock` | `stock-columns.tsx` («أبلغني» column) | `GET /api/v1/admin/books` (`q`, `lowStock`), `GET /api/v1/admin/books/low-stock` | `BookAdminListItemDto`: `title`, `stockQuantity`, `lowStockThreshold`; notify-me count per book: Q3 (not in the DTO, column shows «—») | loading; empty; error; permission: `Books.ManageStock` |

| Screen / route            | Component(s) | Endpoint (METHOD path)                                                                                          | Fields shown (from the response) | States                                                                                                                                                   |
| ------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cart reminder (no screen) | —            | none: the reminder is an email from `AbandonedCartReminderJob` (on when store setting `Cart.ReminderHours` > 0) | —                                | the owner sets `Cart.ReminderHours` on `/admin/settings` (`GET/PUT /api/v1/admin/settings`); the admin list is [V2-F18](V2-F18-admin-abandoned-carts.md) |

## Acceptance Criteria

- [ ] `reservations-notify-me` turns `live` only after AlAsmaPro V2-17 is Done and the real-API e2e passed on Ziad's
      machine.
- [ ] The card matches `design/Store.dc.html` at 390 and 1280 (`design/Product.dc.html` draws no notify-me action).

## Blockers

- AlAsmaPro V2-17 not built: no notify-me path in the synced `openapi.json`.

## Open Questions

- Q1: Does notify-me need sign-in, and where does the customer see or cancel a request? -> Answer: unanswered (Ziad)
- Q2: Is the `Catalog.Reservations` backend flag the right switch for it? -> Answer: unanswered (Ziad)
- Q3: The notify-me contract: subscribe and cancel routes, how the book page knows the customer already asked, and the
  per-book count for `/admin/stock`. AlAsmaPro V2-17 found no table, route or flag. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
