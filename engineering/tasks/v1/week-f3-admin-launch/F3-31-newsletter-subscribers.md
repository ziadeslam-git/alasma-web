# F3-31 · النشرة البريدية (المشتركين)

Status: Done Depends on: F3-4 Track: ⚫ H · المحتوى والتفاعل (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · صغيرة

**الهدف:** المالك يشوف المشتركين ويصدّرهم CSV.

**العائد:** قايمة تسويق جاهزة لأي أداة إرسال.

**بتعتمد على:** 4 · **بتكلّم:** `GET /admin/subscribers` · `GET /admin/subscribers/export` · **بتأثر على:** سجل التدقيق (التصدير يتسجل).

**المدخلات:** فلتر الحالة، `page`.

**المخرجات:** إيميل (حساس)، تاريخ الاشتراك، الحالة. CSV Streaming UTF-8 BOM.

**الصلاحية:** `Subscribers.View` + فلاج `Marketing.Newsletter` (مش `Reports.Export`).

**المعالجة:** التنزيل بـ fetch+Blob (فيه Bearer). تأكيد قبل التصدير (بيانات شخصية). الإيميلات ما بتتسجلش في أي log.

**الاختبارات:** MSW. اختبار اسم الملف.

**خارج المهمة:** إرسال حملات.

**سكرينات:** القايمة، زر التصدير، 390.

## Implemented

- `/admin/newsletter`: `GET /admin/subscribers` وتصدير CSV `GET /admin/subscribers/export` بـ fetch + Blob (`export-name.ts`).

## Where

- `src/app/(admin)/admin/newsletter/`
- `src/modules/admin-newsletter/api/subscribers-api.ts` · `lib/export-name.ts`
- `src/modules/admin-newsletter/components/admin-newsletter-page.tsx` · `subscribers-columns.tsx`
- `src/modules/admin-newsletter/components/admin-newsletter.test.tsx` · `lib/export-name.test.ts` — الاختبارات
- `e2e/admin-newsletter.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-newsletter.test.tsx`, `export-name.test.ts`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `GET /admin/subscribers/stats` و`DELETE /admin/subscribers/{id}` و`POST /admin/subscribers/bulk-delete`.

**النتيجة (2026-12-05):** ✅ منفّذة وبانتظار مراجعة Ziad. صفحة `/admin/newsletter` (Subscribers.View + Marketing.Newsletter): قايمة (البريد LTR، تاريخ الاشتراك، الحالة مشترك/ألغى الاشتراك) بفلتر حالة وبحث بالبريد وصفحات كلها في الـ URL، وحالات تحميل/فاضي/خطأ. «تصدير CSV» بيطلب تأكيد (بيانات شخصية) وبعدين fetch+Blob بالـ Bearer وبيحترم اسم الملف من Content-Disposition (وفيه fallback بتاريخ القاهرة). الإيميلات ما بتتسجلش في أي log. بطاقات الأعداد الثلاثة وخانات التحديد وزر الحذف في الفريم معطّلة (مفيش عدّاد ولا bulk ولا delete في الـ API). لينك «النشرة البريدية» في الـ sub-nav بقى شغال ومضاف في BUILT_ADMIN_ROUTES. اختبارات: 10 وحدة جديدة + e2e 18 (6 × 3 viewports). unit الكامل 2094 ناجح. السكرينات في scratchpad/shots31.

## Bugs

None recorded.
