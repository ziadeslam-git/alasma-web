# V2-19 · دفع إلكتروني (Visa/Fawry عبر IPaymentProvider)

Status: To Do Depends on: AlAsmaPro V2-19
Pair: AlAsmaPro V2-19

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): قيمة دفع إلكتروني في PaymentMethod (Visa/Fawry عبر
IPaymentProvider). Frontend side: the online option in checkout, and the payment-methods box in the dashboard.

## Why

- Open Questions §6 (قرار Ziad): «`ManualTransfer` و`COD` في الـ API … Visa وFawry = قريباً (الفلاج
  `Payments.OnlineGateway` مقفول)». BRD B7.
- V1 Closing Plan §5.5 (Ziad 2026-12-09): «صندوق طرق الدفع في الداشبورد: يفضل «قريباً» كما هو». BRD B19.
- Design Coverage Audit, مهمة 66 (2026-12-09): «Visa/Fawry «قريباً»» in the checkout.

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

## Acceptance Criteria

- [ ] `pay-online-gateway` turns `live` only after AlAsmaPro V2-19 is Done and the real-API e2e passed on Ziad's
      machine.
- [ ] The UI computes no amount: totals still come from `/checkout/preview` and the order (BRD business rules).

## Blockers

- AlAsmaPro V2-19 not built: no online value in `PaymentMethod`.

## Open Questions

- Q1: Which provider comes first, and does the customer leave the site to pay (redirect and a return page)?
  -> Answer: unanswered (Ziad)
- Q2: What does the order success page show while an online payment is pending or failed? -> Answer: unanswered
  (Ziad)
- Q3: Does the dashboard payment-methods box become a real screen? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
