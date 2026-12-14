# V2-F28 · المشتريات والتوريد

Status: To Do Depends on: —

## What

Admin screens for purchase orders to suppliers: quantities, cost, supply status, and stock added on receipt.

## Why

- Main spec (client document, نظام متكامل للمشتريات والتوريد): «- تسجيل طلبات الشراء من الموردين.» «- تسجيل الكميات
  والتكلفة.» «- متابعة حالة التوريد.» «- إضافة الكميات إلى المخزون عند استلامها.»
- Main spec (V1 page, §9 خارج V1): «نظام المشتريات والتوريد».

## How

Not planned yet.

From code (5008625):

- Stock today moves by hand: `POST /api/v1/admin/books/{id}/stock-adjustments` (`adjust-stock-dialog.tsx`). No supplier
  or purchase entity in the contract.
- The client document defers the supplier accounts system («تأجيل نظام إدارة الموردين وحساباتهم المالية»).

### Screens and API

| Screen / route                    | Component(s) | Endpoint (METHOD path)              | Fields shown (from the response)                                  | States                                |
| --------------------------------- | ------------ | ----------------------------------- | ----------------------------------------------------------------- | ------------------------------------- |
| Purchase orders · new admin route | no frame     | list, create, receive: no route, Q2 | client document fields: supplier, quantities, cost, supply status | loading; empty; error; permission: Q3 |

| Screen / route                       | Component(s)                                    | Endpoint (METHOD path)                            | Fields shown (from the response)                                                    | States                          |
| ------------------------------------ | ----------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------- |
| Receive into stock · new admin route | `adjust-stock-dialog.tsx` (today's manual path) | `POST /api/v1/admin/books/{id}/stock-adjustments` | body `AdjustBookStockRequest`; reply `StockMovementDto` (today, one book at a time) | permission: `Books.ManageStock` |

## Acceptance Criteria

- The owner records a purchase order, tracks it, and receiving it adds stock with a movement per book.

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: Which supplier data is kept, given the supplier accounts system is deferred? -> Answer: unanswered (Ziad)
- Q2: The contract (routes, statuses, cost fields). -> Answer: unanswered (Ziad)
- Q3: Which permission guards it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
