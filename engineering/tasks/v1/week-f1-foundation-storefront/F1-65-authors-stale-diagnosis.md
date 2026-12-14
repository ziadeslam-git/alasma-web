# F1-65 · صفحة المؤلفين ظهرت فاضية بعد إضافة مؤلفين (بيانات قديمة)

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** بعد إضافة 3 مؤلفين بالـ API، صفحة `/authors` عرضت «لا يوجد مؤلفون»، وبعد كده ظهروا (الـ API رجّعهم، والصفحة فيها الأسماء). نعرف السبب بالدليل (كاش بيانات الـ fetch؟ مدة إعادة التحقق؟) ونحدد سياسة تحديث قوائم الكتالوج بعد تغيير المحتوى، لأن الداشبورد (الأسبوع 3) هيغيّر المحتوى باستمرار.

**بيعتمد على:** —

**خارج المهمة:** بناء الداشبورد.

## Implemented

- Diagnosis only: `nextFetch()` had no effect (openapi-fetch 0.17 reads `requestInitExt` only from `createClient()`), and `getAuthors()` swallowed errors. Fixes came in F1-67 and F1-68; `next-options.ts` now honours per-call `next`.

## Where

- `src/shared/lib/api/next-options.ts` — fixed later
- `src/modules/authors/api/authors.ts` — fixed in F1-67

## Acceptance

- [x] السبب موثّق بالدليل — evidence: Notion result 2026-11-16
- [x] القوائم بتظهر المحتوى الجديد في المدة المتفق عليها — evidence: policy settled in F1-68

## Notes

- Diagnosis task; no code change in this card.

Notion record:

**النتيجة (2026-11-16):** تشخيص بالأدلة، من غير تغيير كود. قوائم `/authors` و`/books` والتصنيفات مش بتتكاشّى عندنا (كل طلب ضرب الـAPI، اتقاس بـAPI تجريبي بعد 2 و62 و182 و302 ثانية). الرئيسية بتفضل قديمة 300 ثانية بسبب `revalidate = 300` (وصفحات ISR تانية 300/600/3600 ثانية). عيب حقيقي: `nextFetch()` ملوش أثر لأن openapi-fetch 0.17 بيقرأ `requestInitExt` من `createClient()` بس، فمفيش revalidate ولا tags بتتطبّق و`revalidateTag` مش هيشتغل. وعيب تاني: `getAuthors()` بيلقط أي خطأ ويرجّع null فبتظهر حالة «فاضي» لما الـAPI يقف. السبب الأرجح لصفحة المؤلفين الفاضية عندك: الـAPI كان واقف أحياناً. الباك إند بيعرض المؤلفين اللي `IsHouseAuthor && HasPage` بس. اتفتحت مهام 67 و68.

## Bugs

None recorded.
