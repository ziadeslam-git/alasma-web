# V2-F19 · التحديد المتعدد في جداول الأدمن

Status: To Do Depends on: —

## What

Row selection and bulk actions on the admin tables that still show «قريباً» checkboxes: books, orders, users, stock
and quotes.

## Why

- Week F3 مهمة 4: «خارج المهمة: تحديد متعدد وعمليات جماعية (V2)».
- V1 Closing Plan §5.5: «علامة «قريباً» على خانات التحديد: شارة ظاهرة مكتوب فيها «قريباً»».
- Main spec: no line asks for bulk actions. The source is the Week F3 and V1 Closing Plan lines above.

## How

Not planned yet.

From code (c225f6b):

- `SoonCheckbox` (`src/shared/ui/soon`) in `books-columns.tsx`, `orders-columns.tsx`, `users-columns.tsx`,
  `stock-columns.tsx`, `quotes-columns.tsx`.
- `DataTable` selection is built and used where a bulk endpoint exists: reviews (`POST /admin/reviews/bulk`),
  newsletter subscribers, package requests (`bulk-status`).

### Screens and API

| Screen / route               | Component(s)                         | Endpoint (METHOD path)    | Fields shown (from the response)            | States                                  |
| ---------------------------- | ------------------------------------ | ------------------------- | ------------------------------------------- | --------------------------------------- |
| Books table · `/admin/books` | `books-columns.tsx` (`SoonCheckbox`) | `GET /api/v1/admin/books` | `BookAdminListItemDto` `id`; bulk route: Q2 | soon checkbox; permission: `Books.Edit` |

| Screen / route                 | Component(s)                          | Endpoint (METHOD path)     | Fields shown (from the response)                  | States                                   |
| ------------------------------ | ------------------------------------- | -------------------------- | ------------------------------------------------- | ---------------------------------------- |
| Orders table · `/admin/orders` | `orders-columns.tsx` (`SoonCheckbox`) | `GET /api/v1/admin/orders` | `AdminOrderListItemDto` `orderId`; bulk route: Q2 | soon checkbox; permission: `Orders.View` |

| Screen / route               | Component(s)                         | Endpoint (METHOD path)    | Fields shown (from the response)       | States                                                              |
| ---------------------------- | ------------------------------------ | ------------------------- | -------------------------------------- | ------------------------------------------------------------------- |
| Users table · `/admin/users` | `users-columns.tsx` (`SoonCheckbox`) | `GET /api/v1/admin/users` | `UserListItemDto` `id`; bulk route: Q2 | soon checkbox; permission: `Users.View`, `Users.Manage` for changes |

| Screen / route               | Component(s)                         | Endpoint (METHOD path)                 | Fields shown (from the response)            | States                                         |
| ---------------------------- | ------------------------------------ | -------------------------------------- | ------------------------------------------- | ---------------------------------------------- |
| Stock table · `/admin/stock` | `stock-columns.tsx` (`SoonCheckbox`) | `GET /api/v1/admin/books` (`lowStock`) | `BookAdminListItemDto` `id`; bulk route: Q2 | soon checkbox; permission: `Books.ManageStock` |

| Screen / route                 | Component(s)                          | Endpoint (METHOD path)     | Fields shown (from the response)     | States                                      |
| ------------------------------ | ------------------------------------- | -------------------------- | ------------------------------------ | ------------------------------------------- |
| Quotes table · `/admin/quotes` | `quotes-columns.tsx` (`SoonCheckbox`) | `GET /api/v1/admin/quotes` | `QuoteAdminDto` `id`; bulk route: Q2 | soon checkbox; permission: `Content.Manage` |

## Acceptance Criteria

- [ ] Each table gets selection only with a bulk endpoint behind it, using the existing `DataTable` selection.

## Blockers

- No bulk endpoints for books, orders, users, stock or quotes; no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which bulk actions per table (delete, status, export)? -> Answer: unanswered (Ziad)
- Q2: The contract per table (bulk delete, status, export routes and their result shape, like
  `BulkDecideReviewsResultDto`). No AlAsmaPro V2 task covers it. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
