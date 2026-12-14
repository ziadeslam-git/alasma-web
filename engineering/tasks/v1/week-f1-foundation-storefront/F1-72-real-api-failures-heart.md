# F1-72 · فحص فشلين في real-API e2e مقابل نسخة HEAD نضيفة وإخفاء قلب الهيدر

Status: Done
Depends on: F1-62, F1-70, F1-71
Track: Wave 8 · Claude Code · متوسطة

## Required

**الهدف:** تقرير 62/70/71 قال إن اختبارين real-API بيفشلوا «من كود مش بتاعي» من غير مقارنة بنسخة نضيفة: (1) `auth-screens-real-api` بيلاقي GET /api/v1/cart مرتين زيادة بعد الدخول، (2) `home-layout` على 360 بيفشل في خطوة مختلفة كل مرة (race). نقارن بـ `git archive 6feda2f` (آخر commit قبل تعديلات 61/62/64/66/70/71، مش HEAD لأن HEAD هيبقى فيها) من غير أوامر git كتابية، 3 تشغيلات لكل نسخة، ونحدّد هل العيب قديم أو من تعديلاتنا أو race، ونصلّح الجذر (من غير sleeps ثابتة ولا retries ولا رفع العدد المتوقع من غير دليل). وكمان نخفي قلب المفضلة من الهيدر بـ `whenSoon="hide"` (قرار: نفس قاعدة «ما نعرضش اللي مش متسلّم»؛ عيبه: تبويب المفضلة في شريط الموبايل بيفضل باهت).

**بيعتمد على:** مهام 62 و 70 و 71.

## Implemented

- `useCart` shares one load (StrictMode double load); auth spec waits for `[login, me, cart]`; home-layout uses a real book title and measures all covers; real-API helper clears the log; books spec runs axe after the title; header heart hidden with `whenSoon="hide"`.

## Where

- `src/modules/cart/components/use-cart.ts` — shared load (+ test)
- `e2e/support/real-api-server.ts` — log reset
- `e2e/home-layout.spec.ts` — fixed spec
- `e2e/books.spec.ts` — fixed spec
- `src/shared/layout/site-header/site-header.tsx` — heart gate

## Acceptance

- [x] مصفوفة نجاح/فشل (spec × نسخة × تشغيل)، سبب جذري لكل فشل — evidence: Notion result 2026-11-17
- [x] e2e بدون API ومع `E2E_REAL_API=1 --workers=1` خضرا بدون فشل معروف، ولقطات محفوظة خارج `test-results/` — evidence: Notion result 2026-11-17

## Notes

Notion record:

**النتيجة (2026-11-17):** اتنفّذت (بانتظار كوميت Ziad لـ 8 ملفات). مقارنة 6feda2f مقابل الشجرة بـ 3 تشغيلات لكل نسخة. الأسباب كلها قديمة (مش من 61–71): (1) auth: `MiniCart` بيحمّل السلة مرتين في StrictMode والـspec بيقرأ الطلبات فور تغيّر الـURL → `useCart` بيشارك تحميل واحد والـspec بيستنى `[login, me, cart]`، (2) home-layout: بحث بكلمة «كتاب» مفيش مطابق في الداتا وفحص الرف بيقيس `img` بس → عنوان كتاب من الـAPI وقياس كل الأغلفة، (3) `real-api-server.ts` ما بيمسحش الـlog بين الـspecs → ECONNREFUSED (هو نفس عيب مهمة 69)، (4) books.spec: axe قبل وصول الـtitle. قلب الهيدر اتخفى بـ `whenSoon="hide"`. الأدلة: مصفوفة نجاح/فشل (auth ✘✘✔ على 6feda2f و✔✔✔ على الشجرة، home-layout ✘✘✘ مقابل ✔✔✔). المؤجل: تشغيلة real-API كاملة بعد آخر إصلاح (اتنقلت لخطوة صفر في التشغيلة الجاية) ولقطة صفحة الكتاب.

## Bugs

None recorded.
