# F3-14 · فورم إنشاء وتعديل الكتاب

Status: Done Depends on: F3-6, F3-7, F3-13 Track: 🟣 D · الكتالوج

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة جداً

**الهدف:** المالك يضيف كتاب كامل ويعدّله: بيانات، مؤلفين، أقسام، ناشر، غلاف.

**العائد:** المحتوى الأساسي للمتجر يتدار بدون مطور.

**بتعتمد على:** 6 و7 و13 · **بتكلّم:** `POST /admin/books` · `GET/PUT /admin/books/{id}` (multipart + rowVersion) · `GET /authors/options` · قوايم الأقسام والناشرين · **بتأثر على:** كاتالوج العميل (الكاش بيتمسح من الباك).

**المدخلات (multipart):** العنوان، الوصف، ISBN، كود داخلي، اللغة، عدد الصفحات، سنة النشر، الناشر، المؤلفون (قايمة IDs كنص JSON)، الأقسام (JSON)، غلاف اختياري، `LowStockThreshold`، السعر والمخزون عند الإنشاء بس. التعديل بيبعت `rowVersion`.

**المخرجات:** تفاصيل الكتاب بـ `rowVersion` جديد. الـ Slug بيتولد تلقائي (عرض فقط).

**الصلاحيات:** `Books.Create` للإنشاء، `Books.Edit` للتعديل. **PUT ما بيغيّرش السعر ولا الخصم ولا المخزون ولا الحالة.**

**أماكن الملفات:** `src/app/(admin)/admin/books/{new,[id]}/page.tsx` · `src/modules/admin-books/components/BookForm/*`.

**المعالجة:**

1. فورم بأقسام (أساسي، التصنيف، التسعير، الصور) و`StickySaveBar`.
2. PUT بيستبدل المؤلفين والأقسام كلها ← الفورم يبعتهم كاملين دايماً.
3. 409 `books_isbn_taken` و`books_internalcode_taken` ← خطأ على الحقل. 409 rowVersion ← `ConflictDialog` يعرض الفروق.
4. السعر/الخصم/المخزون/الحالة في الصفحة نفسها لكن **بكروت منفصلة بعمليات منفصلة** (15 و16). عند الإنشاء السعر والمخزون جزء من الفورم حسب العقد (يتأكد في Step 0).
5. الغلاف: `ImageUploader`، الملف بيتحول Blob في FormData.
6. بعد الحفظ ← يفضل في الصفحة بالـ rowVersion الجديد (مش redirect).

**الاختبارات:** MSW: إنشاء، تعديل، 409 ISBN، 409 rowVersion، أخطاء حقول. اختبار بناء FormData (JSON الحقول المتداخلة). e2e حقيقي (Ziad): إنشاء كتاب ثم يظهر في الكتالوج العام.

**خارج المهمة:** الحالة والسعر والصور (15)، المخزون (16).

**سكرينات:** فورم جديد، تعديل، أخطاء، 409، 390.

## Implemented

- `/admin/books/new` (`Books.Create`) و`/admin/books/{id}` (`Books.Edit`): `BookForm` multipart (`POST /admin/books` و`PUT /admin/books/{id}` بـ `rowVersion`).
- القوايم: `listAuthorOptions` و`listPublishers` من `GET /admin/authors` و`/admin/publishers` بكل الصفحات (100) ورجوع للعامة عند 403، و`listCategories` من `GET /categories` (F3-42).
- 409 `books_isbn_taken` و`books_internal_code_taken` على الحقل، وتعارض الـ rowVersion بـ `ConflictDialog`.
- 14b: الغلاف بـ `CoverDropBox`.

## Where

- `src/app/(admin)/admin/books/new/page.tsx` · `[id]/page.tsx`
- `src/modules/admin-books/api/admin-book-form-api.ts` · `lib/book-form.ts` · `lib/book-schema.ts` · `hooks/use-admin-book.ts` · `use-book-options.ts`
- `src/modules/admin-books/components/book-form.tsx` · `admin-book-form-pages.tsx` · `cover-drop-box.tsx` · `book-option-picker.tsx`
- `src/modules/admin-books/lib/book-form.test.ts` · `components/book-form-pages.test.tsx` · `cover-drop-box.test.tsx` · `book-option-picker.test.tsx` — الاختبارات
- `e2e/admin-book-form.spec.ts` — e2e

## Acceptance

- [x] MSW: إنشاء وتعديل و409 ISBN و409 rowVersion وأخطاء حقول — evidence: `book-form-pages.test.tsx`
- [x] بناء FormData (JSON الحقول المتداخلة) — evidence: `book-form.test.ts`
- [ ] e2e حقيقي: إنشاء كتاب ثم يظهر في الكتالوج العام — مع F3-36

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `book-staff` و`staff-change-panels.tsx` و`book-request-submit-api.ts` (طلبات تعديل الموظفين على `/admin/book-requests`).

**النتيجة (2026-11-29):** ✅ منفّذة وبانتظار مراجعة Ziad. `/admin/books/new` (Books.Create) و`/admin/books/{id}` (Books.Edit) منقولتين من `AdmBookEdit.dc.html`. multipart بـ authors وcategories كـ JSON كاملين دايماً (الروابط اللي مالهاش خانة بتترجع زي ما هي)، الإنشاء بيبعت السعر والخصم والمخزون والحالة، والتعديل بـ rowVersion بس ومن غير سعر/مخزون/حالة (مقفولة). 409 `books_isbn_taken` و`books_internal_code_taken` خطأ على الحقل، و409 `books_concurrency_conflict` بـ ConflictDialog فيه الفروق (حمّل الخادم أو احتفظ بتعديلي بالـ rowVersion الجديد). بعد حفظ التعديل بيفضل في الصفحة، وبعد الإنشاء بيفتح صفحة التعديل. زر «إضافة كتاب» وأيقونة التعديل في القايمة اتفعّلوا. الأرقام: 1791 unit (مرتين) / 584 e2e passed (430 متخطّاة) + spec جديد `admin-book-form.spec.ts` (9/9). الصور في `/mnt/project-files/week3/task14/`.

**انحرافات:** (1) كود الخطأ الحقيقي `books_internal_code_taken` (بشرطة سفلية) مش `books_internalcode_taken`. (2) الوسوم ورابط PDF وتواريخ الخصم وسويتش «هتوفر» وسطر «السعر بعد الخصم» مش في العقد فمش مرسومين. (3) «المترجم» اختيار من المؤلفين (role Translator) بدل نص حر. (4) الغلاف بـ ImageUploader المشترك (معاينة وتقدم وإلغاء) فشكله غير منطقة الرفع المنقّطة في الفريم، و«ارفع» بتختار الملف للحفظ مش رفع فوري. (5) السعر/المخزون/النشر مقفولة في التعديل (مهمتي 15 و16). (6) سكرينات الأخطاء و409 مغطّاة باختبارات مش صور. فرق البكسل: الهيدر 1% على 1280، باقي المناطق مختلفة في الارتفاع بسبب الحقول الناقصة.

**14b (2026-11-29):** ✅ الغلاف اتنقل من الفريم بالظبط: صندوق منقّط واحد هو نقطة الضغط والسحب («+»، «ارفع صورة الغلاف»، «JPG أو PNG · تُحفظ على Cloudinary»)، من غير ليبل أو أزرار إضافية، وفرق البكسل 0% على 1280. بالصندوق نفسه معاينة الملف المختار (أو الغلاف المخزّن) ورسالة «اضغط أو اسحب للاستبدال». فحص النوع والحجم من منطق الـ uploader المشترك، والملف بيتبعت مع الحفظ مش رفع فوري. لونا الفريم (#bccbc7 و#fafcfb) مالهماش token فمكتوبين rgb بنفس القيمة. سكرينات الحالات: خطأ ISBN 409، كود داخلي 409، 400 على الحقول، ConflictDialog، غلاف مختار ونوع مرفوض، كلها على 390 و1280 (الشكل نفس نمط الحقل والحوار المشتركين). الأرقام: 584 e2e passed (430 متخطّاة). الصور في `/mnt/project-files/week3/task14/`. انحراف 4 في النتيجة أعلاه اتلغى.
إصلاح: لا شيء خارج المهمة.

## Change 2026-12-16 (owner decisions)

- ISBN: the form accepts 9 to 14 characters (digits, a final X allowed, spaces and hyphens ignored), no longer only 10
  or 13 (`book-schema.ts`, test `book-schema.test.ts`). **Backend request:** `BookDetailsRequestValidator.cs` still
  accepts only `\d{13}` or `\d{9}[\dX]`, so a 9, 11, 12 or 14 digit ISBN passes the form and the API answers 400 on the
  `isbn` field until the validator and its message are relaxed to 9 to 14.
- Labels: «الكود الداخلي» is now «رقم الإيداع» and «الوصف» is «نبذة الكتاب» (book form, book requests, the books search
  placeholder, the two error texts).
- After a successful create the form empties and stays on `/admin/books/new` (new key remounts it, so the picked cover
  and the unsaved-changes state reset too); same as the author form (T032). Editing is unchanged.

## Bugs

- 2026-12-07 · قوايم الناشر والمؤلف فاضية في فورم الكتاب على قاعدة جديدة → cause: القوايم كانت من `GET /publishers` و`/authors/options` العامة، ودول بيرجعوا بس اللي ليهم كتاب منشور → fix: F3-42 خلّاها من `/admin/publishers` و`/admin/authors` بكل الصفحات مع رجوع للعامة عند 403 (`src/modules/admin-books/api/admin-book-form-api.ts`) · status: Fixed
- 2026-12-07 · قايمة الأقسام فاضية في فورم الكتاب → cause: `GET /categories` رجّع [] لأن مفيش أقسام نشطة في القاعدة (بيانات مش كود) → fix: none in code (الأقسام بتتضاف من `/admin/categories`) · status: Closed
