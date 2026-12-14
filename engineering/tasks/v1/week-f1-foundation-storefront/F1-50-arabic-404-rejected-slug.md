# F1-50 · صفحة 404 عربية لـ slug المرفوض

Status: Done
Depends on: F1-43
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** الـ slug المرفوض (بعد rewrite الـ proxy إلى `/invalid-segment`) يرجع 404 بجسم عربي RTL فيه h1، مش shell Next الفاضي.

**بيعتمد على:** مهمة 43.

**اللي هيتنفذ:**

1. تشخيص ليه `invalid-segment/page.tsx` (بيستدعي `notFound()`) بيرجع الـ shell الفاضي في `next start` بدل `app/not-found.tsx`.
2. إصلاح بأقل تغيير مع الحفاظ على حالة 404.
3. اختبار/قياس `curl.exe -i --path-as-is` للثلاثة روابط الأصلية، وإعادة assertions الـ h1 وdir وaxe اللي اتشالت في مهمة 29.

**خارج المهمة:** تغيير حد طول الـ slug.

**المراجع:** مهام 29 و31 و43.

## Implemented

- `/invalid-segment` renders the Arabic `NotFound` as normal content; `proxy.ts` sets 404 with `NextResponse.rewrite(..., { status: 404 })`, `no-store`, `x-robots-tag: noindex`.

## Where

- `src/app/invalid-segment/page.tsx` — renders NotFound
- `src/proxy.ts` — 404 rewrite
- `src/proxy.test.ts` — tests
- `e2e/raw-html.spec.ts` — raw HTML checks

## Acceptance

- [x] الثلاثة روابط بترجع 404 بجسم عربي RTL وh1 واحد على `next start` — evidence: `e2e/raw-html.spec.ts`; Notion result 2026-11-15

## Notes

- Old name (Notion): مفيش (عيب اتلاقى في مهمة 43)
- Defect found in F1-43.

Notion record:

**النتيجة (2026-11-15):** **السبب:** `invalid-segment/page.tsx` كان بينده `notFound()`، وأي `notFound()` بيترمي من صفحة ديناميكية في المشروع بيرجّع shell الـ `__next_error__` (Next نفسه بيشتغل صح مع `/_not-found` لأنه بيرندر الـ UI كمحتوى عادي). **الإصلاح:** الصفحة بقت بترندر مكوّن `NotFound` العربي كمحتوى عادي، والـ `proxy.ts` بيدّي حالة 404 عن طريق `NextResponse.rewrite(..., { status: 404 })` مع `no-store` و`x-robots-tag: noindex`. قواعد الحارس وحدود الطول ماتغيّروش. **القياس على سيرفر جديد (3200):** الخمس روابط المرفوضة (`a%2Fb` و`a%5Cb` و`%E0%A4%A` وslug بـ 300 حرف تحت المؤلفين والأقسام) كلها 404 بـ `lang=ar dir=rtl` وh1 واحد وبدون shell. الاختبارات بتقرا الـ HTML الخام في `e2e/raw-html.spec.ts` (48 ✅ على ثلاث ملفات وكل المقاسات). typecheck وlint وformat:check و956 اختبار خضر. **ملاحظة:** كذا قياس بدري اتلخبط بسبب سيرفر قديم كان لسه ماسك البورت 3200 (EADDRINUSE)، وكل النتايج أعيد التحقق منها على سيرفر جديد.

## Bugs

None recorded.
