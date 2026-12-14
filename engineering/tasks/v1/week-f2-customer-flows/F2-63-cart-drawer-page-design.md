# F2-63 · السلة: درج وصفحة بتصميم

Status: Done Depends on: F2-4 Track: 🟠 B · السلة

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** تنسيق السلة (أغلفة، سعر وحدة، كوبون، ملخص) بالتصميم المعتمد.

**بيعتمد على:** مهمة 4 · **بيأثر على:** الدرج وصفحة السلة.

**الأماكن والملفات:** `src/modules/cart/components/{cart-view.tsx, mini-cart.tsx, cart-page-client.tsx, cart.module.css, cart-view.test.tsx}` و`ar.json`.

## Implemented

- درج السلة وصفحتها بالتصميم: أغلفة وسعر وحدة ومربع كوبون وملخص من حقول `CartDto`.

## Where

- `src/modules/cart/components/cart-view.tsx` · `mini-cart.tsx` · `cart-page-client.tsx` · `cart.module.css`
- `src/modules/cart/components/cart-view.test.tsx` · `mini-cart.test.tsx` — الاختبارات

## Acceptance

- [x] تنسيق السلة بالتصميم المعتمد — evidence: `cart-view.tsx`, `cart.module.css`

## Notes

Restyle (صفحة Notion «Restyle»، اتنفذت بعد قفل الأسبوع ولحد 2026-11-27، قبل F3): السلة اتعمل لها ريستايل تاني ضمن صفحات الأسبوع 1 (السلة والـ checkout ونجاح الطلب) على فريمات `design/`.

**النتيجة (2026-11-21) ✅:** commit `3a214bb` + لقطات. الفجوات الصغيرة اتنقلت لمهمة 96.

## Bugs

None recorded.
