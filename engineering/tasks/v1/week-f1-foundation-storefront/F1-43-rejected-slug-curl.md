# F1-43 · قياس curl للـ slug المرفوض

Status: Done
Depends on: F1-42
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** نقيس إن الـ slug المرفوض بيرجع 404 عربي بجسم (مش شاشة بيضا ولا 500).

**بيعتمد على:** مهمة 42 (نفس المنفذ على `next start`).

**اللي هيتنفذ:**

1. `curl.exe -i --path-as-is` لـ `/books/a%2Fb` و`/books/a%5Cb` و`/books/%E0%A4%A`.
2. تسجيل الحالة والـ headers والجسم.

**خارج المهمة:** أي تعديل كود.

**المراجع:** مهمتا 29 و31، قرار 11.

**تحديث:** العيب اتصلّح في مهمة 50، وبوابة «404 عربي RTL بـ h1 واحد» اتحققت للثلاث روابط. فاضل مفتوح في مهمة 51 الـ 404 الفاضي للصفحات اللي بترمي `notFound()` (مش الـ slug المرفوض).

## Implemented

- No code change: curl of rejected slugs; the empty-body defect was handed to F1-50.

## Where

- `src/proxy.ts` — behaviour measured

## Acceptance

- [x] 404 بجسم عربي RTL وh1 واحد للثلاثة، ولا 500 — evidence: met after F1-50 (`e2e/raw-html.spec.ts`); at this card the body was an empty shell

## Notes

- Old name (Notion): بند (د) في خطة إقفال F1
- Old name: item (د) of the F1 closing plan. Verification-only task: no code change to find; evidence is the recorded run.

Notion record:

**النتيجة (2026-11-15):** الـ slugs الخمسة المرفوضة (`a%2Fb` و`a%5Cb` و`%E0%A4%A` وslug بـ 300 حرف تحت `/authors` و`/categories`) بترجع 404 بس **بجسم فاضي**: shell الـ `__next_error__` من غير `lang` ولا `dir` ولا h1 ولا نص عربي، يعني بوابة «404 عربي بجسم» **مش متحققة** (العيب في مهمة 50). الـ slug العادي غير الموجود بيرجع صفحة 404 عربية كاملة. الـ controls (كتاب ومؤلف وقسم صالحين) 200. **slug كتاب بـ 300 حرف:** بيعدّي الحارس (الحد 350 حسب الباك إند) وبيرجع 404 صح، وبيطلع في لوج السيرفر `Failed to update prerender cache ... ENOENT` بسبب طول المسار على Windows. **قرار (Claude Team Lead):** مقبول كخطر معروف مش بنغيّر الحد: الـ log بس وبدون أثر على المستخدم، والإنتاج على Vercel غالباً مش متأثر (يتقاس وقت النشر). البديل (خفض الحد لـ 200) بيخالف عقد الباك إند. ملحوظة: log السيرفر مفيهوش أسطر طلبات، فمقدرناش نشوف نداءات الـ API مباشرة، والدليل من الكود (`src/proxy.ts` بيعمل rewrite قبل الـ route).

## Bugs

None recorded.
