# V2-F19 · التحديد المتعدد في جداول الأدمن

Status: To Do Depends on: —

## What

Row selection and bulk actions on the admin tables that still show «قريباً» checkboxes: books, orders, users, stock
and quotes.

## Why

- Week F3 مهمة 4: «خارج المهمة: تحديد متعدد وعمليات جماعية (V2)».
- V1 Closing Plan §5.5: «علامة «قريباً» على خانات التحديد: شارة ظاهرة مكتوب فيها «قريباً»».

## How

Not planned yet.

From code (c225f6b):

- `SoonCheckbox` (`src/shared/ui/soon`) in `books-columns.tsx`, `orders-columns.tsx`, `users-columns.tsx`,
  `stock-columns.tsx`, `quotes-columns.tsx`.
- `DataTable` selection is built and used where a bulk endpoint exists: reviews (`POST /admin/reviews/bulk`),
  newsletter subscribers, package requests (`bulk-status`).

## Acceptance Criteria

- [ ] Each table gets selection only with a bulk endpoint behind it, using the existing `DataTable` selection.

## Blockers

- No bulk endpoints for books, orders, users, stock or quotes; no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which bulk actions per table (delete, status, export)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
