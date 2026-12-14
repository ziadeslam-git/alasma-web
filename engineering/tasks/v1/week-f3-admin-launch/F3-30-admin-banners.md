# F3-30 · البانرات

Status: Done Depends on: F3-6, F3-7 Track: ⚫ H · المحتوى والتفاعل (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** إدارة بانرات الرئيسية بجدولة وترتيب.

**العائد:** إعلان العروض والإصدارات الجديدة.

**بتعتمد على:** 6 و7 · **بتكلّم:** CRUD `/admin/banners` (multipart: صورة إجبارية) · `PUT /admin/banners/reorder {placement, bannerIds}` · **بتأثر على:** الرئيسية (كاش 5 دقايق).

**المدخلات:** `{title?, linkUrl?, placement=Home, startsAt?, endsAt?, isActive}` + صورة.

**المخرجات:** القايمة بالحالة المحسوبة (Active/Scheduled/Expired/Hidden).

**الصلاحية:** `Content.Manage` + `Marketing.Banners`.

**المعالجة:** الرابط مسار داخلي `/…` أو https لدومين الموقع بس (400 `banner_link_invalid`)، الصورة إجبارية عند الإنشاء (400 `banner_image_required`)، التواريخ 422 `banner_dates_invalid`، `reorder` لازم **كل** بانرات الـ placement (422 `banner_reorder_invalid`). drag لإعادة الترتيب بلوحة مفاتيح بديلة (أسهم). الحذف soft. مفيش صورة موبايل منفصلة.

**الاختبارات:** MSW. اختبار الرابط. اختبار الترتيب.

**خارج المهمة:** إحصاء الضغطات.

**سكرينات:** قايمة بالحالات، فورم، ترتيب، 390.

## Implemented

- `/admin/banners`: CRUD multipart (صورة إجبارية، `banner-drop-box.tsx`) وترتيب `PUT /admin/banners/reorder`.

## Where

- `src/app/(admin)/admin/banners/`
- `src/modules/admin-banners/api/banners-api.ts` · `lib/banner-form.ts`
- `src/modules/admin-banners/components/admin-banners-page.tsx` · `banner-form.tsx` · `banner-drop-box.tsx` · `banners-columns.tsx`
- `src/modules/admin-banners/components/admin-banners.test.tsx` · `lib/banner-form.test.ts` — الاختبارات
- `e2e/admin-banners.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-banners.test.tsx`, `banner-form.test.ts`

## Notes

**النتيجة (2026-12-05):** ✅ منفّذة وبانتظار مراجعة Ziad. صفحة `/admin/banners` (Content.Manage + Marketing.Banners): قايمة بالحالة المحسوبة من السيرفر (ظاهر/مجدول/منتهٍ/مخفي)، فورم إنشاء/تعديل multipart (الصورة إجبارية عند الإنشاء)، حذف بتأكيد، وترتيب بالسحب وبأسهم لأعلى/لأسفل (بيبعت كل ids الـ placement في PUT reorder). الرابط: مسار داخلي أو https بس. «نص الزر» في الفريم متعطّل «قريباً» (مفيش حقل في الـ API). لينك البانرات في الـ sub-nav بقى شغال وأضيف في BUILT_ADMIN_ROUTES. اختبارات: 21 وحدة جديدة + e2e 11 (الكل أخضر، والسحب متخطّى على الموبايل لأنه محتاج ماوس). e2e الكامل 847 ناجح (434 real-API متخطّاة). السكرينات في scratchpad/shots30.

## Bugs

None recorded.
