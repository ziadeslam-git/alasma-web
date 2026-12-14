# F1-63 · السلة: درج السلة وصفحة السلة بتصميم الموقع

Status: Done
Depends on: —
Track: Wave 8 · Claude Code وZiad · كبيرة

## Required

**الهدف:** درج السلة (قائمة نقطية بسيطة) وصفحة السلة (أزرار المتصفح الافتراضية ملزوقة ببعض: إزالة، تطبيق، إفراغ السلة، إتمام الطلب) شغالين وظيفياً بس من غير تصميم. نبنيهم على تصميم الموقع (صور الكتب، الكميات، رمز الخصم، الملخص، حالة السلة الفاضية)، من غير حساب أي سعر في الواجهة، مع إبقاء وظائفهم الحالية سليمة.

**بيعتمد على:** إقفال الأسبوع 1، وتصميم السلة في `design\` (يتحدد وقت التنفيذ).

## Implemented

- Cart page and mini cart styled with `BookCover`, quantities, coupon, summary and `EmptyState`; no price math in the UI.

## Where

- `src/modules/cart/components/cart-view.tsx` — cart page view (+ test)
- `src/modules/cart/components/mini-cart.tsx` — drawer (+ test)
- `src/modules/cart/components/cart-page-client.tsx` — page client
- `src/modules/cart/components/cart-view.module.css` — styles
- `src/modules/cart/components/cart.module.css` — styles
- `e2e/cart-dev.spec.ts` — e2e

## Acceptance

- [x] مطابقة على 360 و768 و1280، واختبارات الوظيفة الحالية خضرا — evidence: `cart-view.test.tsx`, `mini-cart.test.tsx`, `e2e/cart-dev.spec.ts`
- [ ] موافقة Ziad — not recorded on this card

## Notes

- Card stayed 🔵 in Week 1 and moved out at the week close (2026-11-20); the bug review of 2026-12-07 lists cart 63 as done in F2. Status here follows the code.

Notion record:

**النتيجة:** (بتتكتب بعد التنفيذ)

## Bugs

None recorded.
