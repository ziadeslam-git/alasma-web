# V2-F33 · كوبونات مخصصة لعملاء وعروض الكميات

Status: To Do Depends on: —

## What

Coupons limited to named customers, and quantity offers («اشترِ أكثر ووفّر»).

## Why

- Main spec (client document, كوبونات الخصم): «اعتماد نظام متكامل لإنشاء أكواد عامة أو مخصصة لعملاء بعينهم».
- Main spec (client document, إدارة الخصومات والعروض): «وعروض الكميات مثل «اشترِ أكثر ووفّر»، مع تحديد المدة والشروط
  والتحكم في إمكانية الجمع بين العروض أو منعه.»

## How

Not planned yet.

From code (5008625): `CreateCouponRequest` targets books or categories (`bookIds`, `categoryIds`, `scope`) and has no
customer field; no quantity-offer entity.

### Screens and API

| Screen / route                 | Component(s)                                                | Endpoint (METHOD path)                                         | Fields shown (from the response)                                                                                                                                               | States                                                                                                  |
| ------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| Coupon form · `/admin/coupons` | `coupons-page.tsx`, `coupon-form.tsx`, `coupon-targets.tsx` | `POST /api/v1/admin/coupons`, `PUT /api/v1/admin/coupons/{id}` | body `CreateCouponRequest` / `UpdateCouponRequest`; customer list field: Q2                                                                                                    | saving; error; permission: `Coupons.Manage` (the `Marketing.Coupons` flag gates only the customer side) |
|                                |                                                             | `GET /api/v1/admin/coupons/{id}`                               | `CouponAdminDetailsDto`: `code`, `discountType`, `discountValue`, `bookIds`, `categoryIds`, `minOrderAmount`, `maxUsesTotal`, `maxUsesPerUser`, `ordersCount`, `remainingUses` |                                                                                                         |

| Screen / route                                       | Component(s)                              | Endpoint (METHOD path)        | Fields shown (from the response) | States                        |
| ---------------------------------------------------- | ----------------------------------------- | ----------------------------- | -------------------------------- | ----------------------------- |
| Quantity offers · `/admin/discounts` or new tab (Q1) | `discounts-page.tsx`, `discount-form.tsx` | quantity offers: no route, Q2 | —                                | permission: `Books.EditPrice` |

| Screen / route | Component(s)    | Endpoint (METHOD path) | Fields shown (from the response)                     | States             |
| -------------- | --------------- | ---------------------- | ---------------------------------------------------- | ------------------ |
| Cart · `/cart` | `cart-view.tsx` | `GET /api/v1/cart`     | `CartDto`; a quantity-offer line or saving field: Q2 | offer applied note |

## Acceptance Criteria

- A coupon can be limited to chosen customers; a quantity offer applies in the cart by the rules set.

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: Can offers combine with coupons and discounts? -> Answer: unanswered (Ziad)
- Q2: The contract (customer field on coupons, quantity-offer routes, cart fields). -> Answer: unanswered (Ziad)

## Bugs

None recorded.
