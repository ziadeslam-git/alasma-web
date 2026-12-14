# F3-15 · حالة الكتاب والسعر والحذف والصور

Status: Done Depends on: F3-14, F3-6 Track: 🟣 D · الكتالوج

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** عمليات الكتاب المنفصلة: نشر/إخفاء، تعديل سعر وخصم سريع، حذف/استرجاع، وإدارة معرض الصور.

**العائد:** المالك يتحكم في ظهور الكتاب وسعره بسرعة وبصلاحيات دقيقة.

**بتعتمد على:** 14 و6 · **بتكلّم:** `PATCH /status` · `PATCH /price` · `DELETE` · `POST /restore` · `POST/DELETE /images` · `PUT /images/order` · **بتأثر على:** الكتالوج العام وكاشه، سجل التدقيق.

**المدخلات:** `status` (Draft/Published/Hidden/OutOfPrint)، سعر + نسبة خصم، ملف صورة + `altText`، `imageIds` بالترتيب.

**المخرجات:** الحالة الجديدة، السعر، الصور (حد 8).

**الصلاحيات:** `Books.Edit` للحالة والصور، `Books.EditPrice` للسعر، `Books.Delete` للحذف والاسترجاع.

**أماكن الملفات:** `src/modules/admin-books/components/{StatusCard,PriceCard,ImagesManager,DeleteRestore}`.

**المعالجة:**

1. السعر والخصم تأكيد قبل الحفظ مع عرض "قبل ← بعد". تغيير السعر متسجل في التدقيق.
2. الصور: رفع واحدة واحدة، التاسعة ← 422 `books_images_limit` (نمنع قبلها بعدّاد). إعادة الترتيب بإرسال كل `imageIds`. حذف بتأكيد.
3. الحذف soft وبـ `ConfirmDialog`. المحذوف يظهر بعلامة وزر استرجاع.
4. الأزرار تتخفى حسب الصلاحية (الأدمن الافتراضي ما يشوفهاش أصلاً).
5. بعد أي عملية ← invalidate لتفاصيل الكتاب (rowVersion اتغير؟ نتأكد من العقد).

**الاختبارات:** MSW لكل عملية. حد الصور. الصلاحيات. e2e حقيقي.

**خارج المهمة:** جدولة النشر.

**سكرينات:** الكروت، معرض الصور، حوار السعر، 390.

## Implemented

- كروت منفصلة بصلاحياتها في صفحة التعديل: `PriceCard` (`PATCH /price`) و`StatusCard` (`PATCH /status`) و`ImagesManager` (`POST/DELETE /images` و`PUT /images/order`، حد 8) و`DeleteRestore` (`DELETE` و`POST /restore`).
- بعد كل عملية بيتقري الكتاب تاني (`use-book-operation.ts`).

## Where

- `src/modules/admin-books/api/admin-book-ops-api.ts` · `hooks/use-book-operation.ts`
- `src/modules/admin-books/components/price-card/price-card.tsx` · `status-card/status-card.tsx` · `images-manager/images-manager.tsx` · `delete-restore/delete-restore.tsx` · `book-edit-panels.tsx`
- `src/modules/admin-books/components/book-ops.test.tsx` — الاختبارات
- `e2e/admin-book-ops.spec.ts` — e2e

## Acceptance

- [x] MSW لكل عملية وحد الصور والصلاحيات — evidence: `book-ops.test.tsx`
- [ ] e2e حقيقي — مع F3-36

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): نافذة خصم بتواريخ (`discount-window-fields.tsx` و`lib/discount-window.ts`).

**النتيجة (2026-11-29):** ✅ منفّذة وبانتظار مراجعة Ziad. صفحة تعديل الكتاب بقى فيها 4 عمليات منفصلة بصلاحياتها: (1) كارت «السعر والخصم» (`PATCH /price`، `Books.EditPrice`) بحوار تأكيد «قبل ← بعد» (القيم كما اتكتبت، من غير حساب سعر مشتق)؛ (2) كارت «النشر» (`PATCH /status`، `Books.Edit`) سويتش + منتقي الحالات الأربع؛ (3) معرض الصور (`POST/DELETE /images` و`PUT /images/order`) رفع واحدة واحدة بنص بديل ≤ 200، عدّاد «n من 8» ومنع التاسعة قبل الـ API، ترتيب بأزرار تقديم/تأخير بإرسال كل الـ `imageIds`، وحذف بحوار؛ (4) كارت «حذف الكتاب» (`DELETE` و`POST /restore`، `Books.Delete`) والمحذوف بعلامة وزر استرجاع. الكروت بتتخفى من غير صلاحيتها، وبعد كل عملية بنقرأ الكتاب تاني (rowVersion جديد). أثناء وجود تعديلات غير محفوظة في الفورم الكروت بتتقفل بملاحظة (لأن العملية بتغيّر rowVersion والفورم بيبدأ من جديد). الأرقام: 1810 unit (مرتين) / 605 e2e passed (وبعد التعديل الأخير specات الكتاب 30/30) (430 متخطّاة) + spec جديد `admin-book-ops.spec.ts`. الصور في `/mnt/project-files/week3/task15/`.

**انحرافات:** (1) المخزون فضل مقفول: endpoints المخزون (`stock-adjustments`) هي مهمة 16 مش 15، وسويتش «هتوفر» مش في العقد. (2) تواريخ بداية/نهاية الخصم وسطر «السعر بعد الخصم» في الفريم مش مرسومين: الـ DTO مفيهاش سعر نهائي من السيرفر والـ UI مبيحسبش أسعار (فجوة باك: مطلوب حقل سعر بعد الخصم). (3) معرض الصور مالوش فريم: بنفس شكل الكروت (.pan) وترتيب بالأزرار مش سحب. (4) كارت الحذف ومنتقي الحالة الإضافي مالهمش فريم. (5) أيقونة الحذف في قايمة الكتب لسه معطّلة (الحذف من صفحة الكتاب). (6) ملاحظة عقد: حذف الكتاب 204 من غير rowVersion بقرار المالك (من العقد). فرق البكسل مع الفريم: الغلاف 0% على 1280، والسعر/المخزون/النشر مختلفة في الارتفاع بسبب الحقول الناقصة أو الزايدة المذكورة؛ باقي الحقول مطابقة بالعين.

## Bugs

None recorded.
