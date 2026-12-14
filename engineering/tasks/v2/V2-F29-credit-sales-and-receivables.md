# V2-F29 · البيع الآجل وتحصيل المستحقات

Status: To Do Depends on: —

## What

Credit limit per customer, due dates, partial payments and overdue alerts, managed in the dashboard.

## Why

- Main spec (client document, تحديث القرار المبدئي: البيع الآجل وتحصيل المستحقات): «اعتماد نظام متكامل يتيح تحديد حد
  ائتماني لكل عميل، وتحديد مواعيد الاستحقاق، وتسجيل المدفوعات الجزئية، وإرسال التنبيهات بالمتأخرات».
- Main spec (V1 page, §9 خارج V1): «مبيعات بالآجل والأعمار».

## How

Not planned yet.

From code (5008625): `PaymentMethod` is `ManualTransfer`, `CashOnDelivery`; `OrderDetailsDto` `payments` holds one
amount per proof. No credit limit, due date or ageing data.

### Screens and API

| Screen / route                                            | Component(s)              | Endpoint (METHOD path)         | Fields shown (from the response)           | States         |
| --------------------------------------------------------- | ------------------------- | ------------------------------ | ------------------------------------------ | -------------- |
| Customer credit · `/admin/users` drawer or new route (Q1) | `user-details-drawer.tsx` | `GET /api/v1/admin/users/{id}` | `UserDetailsDto` has no credit fields (Q2) | permission: Q2 |

| Screen / route                           | Component(s) | Endpoint (METHOD path)                                          | Fields shown (from the response) | States                                |
| ---------------------------------------- | ------------ | --------------------------------------------------------------- | -------------------------------- | ------------------------------------- |
| Receivables and ageing · new admin route | no frame     | list dues, record partial payment, overdue alerts: no route, Q2 | —                                | loading; empty; error; permission: Q2 |

## Acceptance Criteria

- The owner sets a credit limit, sees dues by age, records partial payments, and overdue dues raise an alert.

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: Which customers buy on credit (libraries, distributors) and where is that set? -> Answer: unanswered (Ziad)
- Q2: The contract (credit fields, dues list, payments, alerts, permission). -> Answer: unanswered (Ziad)

## Bugs

None recorded.
