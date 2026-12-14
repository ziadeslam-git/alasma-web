# V2-F11 · قائمة الكوبونات العامة

Status: To Do Depends on: —

## What

The public coupons list on the offers page (flag `public-coupons-list`).

## Why

- V1 Closing Plan §5 (فرونت soon): «الكوبونات العامة».
- Main spec (client document, قرار مبدئي معتمد: كوبونات الخصم): «اعتماد نظام متكامل لإنشاء أكواد عامة أو مخصصة لعملاء
  بعينهم، مع تحديد قيمة الخصم والحد الأدنى للطلب وتاريخ الصلاحية وعدد مرات الاستخدام».

## How

Not planned yet.

From code (c225f6b): `public-coupons-list` is `soon` and mapped to backend flag `Marketing.Coupons`
(`feature-flags.ts`); no component reads it. Public coupon endpoint: `POST /coupons/validate` only.

### Screens and API

| Screen / route             | Component(s)                                  | Endpoint (METHOD path)            | Fields shown (from the response) | States                                                                            |
| -------------------------- | --------------------------------------------- | --------------------------------- | -------------------------------- | --------------------------------------------------------------------------------- |
| Public coupons · `/offers` | `offers-view.tsx` (no reader of the flag yet) | list public coupons: no route, Q2 | —                                | soon: `public-coupons-list` (also backend flag `Marketing.Coupons`); empty; error |

| Screen / route                                            | Component(s)  | Endpoint (METHOD path)          | Fields shown (from the response)                                                                                                  | States                         |
| --------------------------------------------------------- | ------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Apply a code (live, for reference) · `/cart`, `/checkout` | `cart-api.ts` | `POST /api/v1/coupons/validate` | `CouponValidationDto`: `code`, `discountType`, `discountAmount`, `scope`, `subtotal`, `eligibleSubtotal`, `subtotalAfterDiscount` | error: invalid or expired code |

## Acceptance Criteria

- [ ] The list shows only coupons the API marks public.

## Blockers

- No public list endpoint; no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which coupons are public, and is there a frame for the list? -> Answer: unanswered (Ziad)
- Q2: The contract for the public list (which fields of a coupon are public). No AlAsmaPro V2 task covers it. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
