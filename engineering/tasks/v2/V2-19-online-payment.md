# V2-19 · دفع إلكتروني (Visa/Fawry عبر IPaymentProvider)

Status: Parked Depends on: AlAsmaPro V2-19
Pair: AlAsmaPro V2-19

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): قيمة دفع إلكتروني في PaymentMethod (Visa/Fawry عبر
IPaymentProvider). Frontend side: the online option in checkout, and the payment-methods box in the dashboard.

## Why

- Open Questions §6 (قرار Ziad): «`ManualTransfer` و`COD` في الـ API … Visa وFawry = قريباً (الفلاج
  `Payments.OnlineGateway` مقفول)». BRD B7.
- V1 Closing Plan §5.5 (Ziad 2026-12-09): «صندوق طرق الدفع في الداشبورد: يفضل «قريباً» كما هو». BRD B19.
- Design Coverage Audit, مهمة 66 (2026-12-09): «Visa/Fawry «قريباً»» in the checkout.
- Main spec (client document, قرار مبدئي معتمد: طرق الدفع): «يتيح متجر دار الأسمى الدفع عند الاستلام والدفع الإلكتروني
  معًا.» and «اختيار بوابة الدفع الإلكتروني المناسبة وتحديد تفاصيل الربط والتكاليف قرار مفتوح يُحسم لاحقًا قبل التنفيذ.»
- Main spec (V1 page, قرارات مثبّتة): «بوابات الدفع (Visa/Fawry) تُبنى كـ Abstraction فقط وتكون غير مفعّلة.»

## How

Not planned yet: Notion names the backend shape only (`IPaymentProvider`).

From code (c225f6b):

- `src/modules/checkout/components/payment-method-picker.tsx`: while `pay-online-gateway` is `soon` the online option
  is drawn dimmed (`text.onlineGateway`, `text.onlineUnavailable`).
- Contract: `PaymentMethod` = `ManualTransfer`, `CashOnDelivery`. `Payments.OnlineGateway` is not in
  `BACKEND_FEATURE_FLAGS` (`src/shared/config/feature-flags/feature-flags.ts`).
- Dashboard: the `payMethods` pill of `src/modules/admin-settings/components/settings-sub-nav.tsx` is inert; frame
  `design/AdmPayMethods.dc.html` draws a disabled «Visa / Fawry» switch.
- Frames: `design/Checkout.dc.html` («بطاقة Visa / Fawry · غير متاح حاليًا. · قريبًا»).

### Screens and API

| Screen / route                      | Component(s)                                                                      | Endpoint (METHOD path)          | Fields shown (from the response)                                                                                                                                                                                          | States                                                                                                            |
| ----------------------------------- | --------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Checkout payment step · `/checkout` | `checkout-page.tsx`, `payment-method-picker.tsx`, frame `design/Checkout.dc.html` | `GET /api/v1/payment-methods`   | `PaymentMethodDto`: `method`, `details` (`instructions`, `transferNumbers`, `expiresInHours`); the online value of `PaymentMethod` is planned · AlAsmaPro V2-19 (listed only while flag `Payments.OnlineGateway` is open) | soon: `pay-online-gateway` (disabled option with the soon badge and the `onlineUnavailable` text); loading; error |
|                                     |                                                                                   | `POST /api/v1/checkout/preview` | `CheckoutPreviewDto`: `subtotal`, `couponDiscount`, `shippingFee`, `total` (the UI computes no amount)                                                                                                                    |                                                                                                                   |
|                                     |                                                                                   | `POST /api/v1/orders`           | body `CreateOrderRequest` `paymentMethod`; reply `OrderDetailsDto`; redirect to the gateway = Q1 (no contract)                                                                                                            |                                                                                                                   |

| Screen / route                                           | Component(s)        | Endpoint (METHOD path)    | Fields shown (from the response)                                                                                                 | States                                    |
| -------------------------------------------------------- | ------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Order success and return · `/checkout/success/[orderId]` | `order-success.tsx` | `GET /api/v1/orders/{id}` | `OrderDetailsDto`: `orderNumber`, `status`, `paymentMethod`, `payments` (`status`), `total`; pending or failed online state = Q2 | loading; pending (Q2); failed (Q2); error |

| Screen / route                                              | Component(s)                                                 | Endpoint (METHOD path)        | Fields shown (from the response)                                                          | States                                                                           |
| ----------------------------------------------------------- | ------------------------------------------------------------ | ----------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Payment methods box · `/admin/settings` (pill `payMethods`) | `settings-sub-nav.tsx`, frame `design/AdmPayMethods.dc.html` | `GET /api/v1/payment-methods` | today read by `admin-settings` for the transfer numbers; a gateway switch = Q3 (no route) | soon: the pill stays inert (V1 Closing Plan §5.5); permission: `Settings.Manage` |

| Screen / route               | Component(s) | Endpoint (METHOD path)                                             | Fields shown (from the response) | States |
| ---------------------------- | ------------ | ------------------------------------------------------------------ | -------------------------------- | ------ |
| Gateway callback (no screen) | —            | webhook route: planned · AlAsmaPro V2-19 step 4 (server to server) | —                                | —      |

## Acceptance Criteria

- [ ] `pay-online-gateway` turns `live` only after AlAsmaPro V2-19 is Done and the real-API e2e passed on Ziad's
      machine.
- [ ] The UI computes no amount: totals still come from `/checkout/preview` and the order (BRD business rules).

## Blockers

- Parked by Ziad (2026-12-16): no gateway contract yet (Visa or Fawry not chosen). Resume when the backend has the provider and the contract.

- AlAsmaPro V2-19 not built: no online value in `PaymentMethod`.

## Open Questions

- Q1: Which provider comes first, and does the customer leave the site to pay (redirect and a return page)?
  -> Answer: unanswered (Ziad)
- Q2: What does the order success page show while an online payment is pending or failed? -> Answer: unanswered
  (Ziad)
- Q3: Does the dashboard payment-methods box become a real screen? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
