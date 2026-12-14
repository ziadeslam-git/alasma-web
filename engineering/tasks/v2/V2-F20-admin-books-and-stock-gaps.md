# V2-F20 · نواقص بيانات الكتب والمخزون في الداشبورد

Status: To Do Depends on: —

## What

The parts of the admin books and stock frames drawn as dashes or left out because the API has no data.

## Why

Week F3 «Version 2 / نواقص الباك (مش blockers)»:

- «حقل «السعر بعد الخصم» جاهز من الـ API (الواجهة ما بتحسبش أسعار)».
- «المؤلف والقسم والناشر في قايمة الكتب (`BookAdminListItemDto` ما فيهاش)».
- «فلتر «المحذوفين فقط» (الـ API فيه includeDeleted بس)».
- «من المخزون: ملخّص إجمالي النسخ وعدد «نفد»، وعدد طلبات «أبلغني» لكل كتاب، وفلتر «نفد» في قايمة الكتب، واسم
  المنفّذ في حركة المخزون (فيه createdBy رقم بس)، وendpoint لحركات كل الكتب».
- Main spec (client document, نظام متكامل لإدارة المخزون): «- تتبّع الكميات لكل كتاب.» and «- سجل لحركات المخزون، بما
  فيها الإضافة والبيع والتسوية.»

## How

Not planned yet.

From code (c225f6b):

- `BookAdminListItemDto`: no author, category, publisher or price after discount. `BookAdminDetailsDto` now has
  `effectiveDiscountPercent` (backend B-04b), still no final price.
- `GET /admin/books`: `includeDeleted`, no deleted-only or out-of-stock filter.
- `StockMovementDto.createdBy` is a number; movements exist only per book (`/admin/books/{id}/stock-movements`).
- Stock export is done client-side ([T035](../v1/closing/phase-3-team-and-publisher-staff/T035-export-and-print.md)).

### Screens and API

| Screen / route              | Component(s)        | Endpoint (METHOD path)                                                  | Fields shown (from the response)                                                                                                                                                                                 | States                                                                                                   |
| --------------------------- | ------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Books list · `/admin/books` | `books-columns.tsx` | `GET /api/v1/admin/books` (`includeDeleted`, `lowStock`, `status`, `q`) | `BookAdminListItemDto`: `title`, `isbn`, `internalCode`, `price`, `discountPercent`, `stockQuantity`, `status`, `isDeleted`; author, category, publisher, final price, deleted-only and out-of-stock filters: Q3 | loading; empty; error; dashes for the missing columns; permission: `Books.Edit` or `BookRequests.Submit` |

| Screen / route         | Component(s)                                | Endpoint (METHOD path)                                         | Fields shown (from the response)                                                                                                                        | States                                                 |
| ---------------------- | ------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Stock · `/admin/stock` | `admin-stock-page.tsx`, `stock-columns.tsx` | `GET /api/v1/admin/books`, `GET /api/v1/admin/books/low-stock` | `BookAdminListItemDto` `stockQuantity`, `lowStockThreshold`; totals and «نفد» count: Q3; notify-me count: [V2-17](V2-17-notify-me-and-cart-reminder.md) | loading; empty; error; permission: `Books.ManageStock` |

| Screen / route                              | Component(s)                                    | Endpoint (METHOD path)                         | Fields shown (from the response)                                                                                            | States                                                 |
| ------------------------------------------- | ----------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| Stock movements · `/admin/stock` (per book) | `movements-list.tsx`, `adjust-stock-dialog.tsx` | `GET /api/v1/admin/books/{id}/stock-movements` | `StockMovementDto`: `type`, `quantity`, `stockAfter`, `reason`, `orderId`, `createdAt`, `createdBy` (a number, no name: Q3) | loading; empty; error; permission: `Books.ManageStock` |
|                                             |                                                 | all-books movements: no route, Q3              | —                                                                                                                           |                                                        |

## Acceptance Criteria

- [ ] Each part shows API data as in `design/AdmBooks.dc.html` and `design/AdmStock.dc.html`; the UI computes no price or total.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which of these gaps does Ziad want, and in which order? -> Answer: unanswered (Ziad)
- Q2: Notify-me counts per book: part of [V2-17](V2-17-notify-me-and-cart-reminder.md)? -> Answer: unanswered (Ziad)
- Q3: The contract for each gap (list fields, filters, totals, executor name, all-books movements). No AlAsmaPro V2 task
  covers them. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
