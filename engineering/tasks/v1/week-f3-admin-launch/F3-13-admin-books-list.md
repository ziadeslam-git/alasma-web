# F3-13 · قايمة الكتب (إدارة) والمخزون المنخفض

Status: Done Depends on: F3-4, F3-5 Track: 🟣 D · الكتالوج

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** المالك يشوف كل الكتب (حتى المخفي والمحذوف) ويفلتر ويلاقي اللي مخزونه قليل.

**العائد:** نقطة الدخول لكل إدارة الكتالوج.

**بتعتمد على:** 4 و5 · **بتكلّم:** `GET /admin/books` · `GET /admin/books/low-stock` · **بتأثر على:** 14 و15 و16.

**المدخلات (URL):** `q` (عنوان/ISBN/كود داخلي)، `status`، `includeDeleted`، `lowStock`، `page`.

**المخرجات:** غلاف مصغّر، العنوان، المؤلف، السعر، الخصم، المخزون، الحالة، علامة محذوف.

**الصلاحية:** `Books.Edit` (القراءة الإدارية). المخزون المنخفض نفس الصلاحية. الأدمن الافتراضي ما يشوفش القسم.

**أماكن الملفات:** `src/app/(admin)/admin/books/page.tsx` · `src/modules/admin-books/*`.

**المعالجة:**

1. التبويبات: الكل · منشور · مسودة · مخفي · نفد من الطباعة · مخزون منخفض · محذوف.
2. `?status=` بالاسم (PascalCase). رقم ← 400 لازم الفرونت ما يبعتوش.
3. الصف فيه إجراءات سريعة حسب الصلاحية (تعديل، تغيير حالة).
4. حد التنبيه لكل كتاب (`LowStockThreshold`) جاي من الباك.

**الاختبارات:** MSW وفلاتر وURL. e2e حقيقي.

**خارج المهمة:** تعديل جماعي.

**سكرينات:** قايمة، مخزون منخفض، محذوف، 390.

## Implemented

- `/admin/books` (`Books.Edit`): 4 كروت (`books-kpis.tsx`، المنخفض من `GET /admin/books/low-stock`) و7 تبويبات (`books-tabs.tsx`) و`?status=` و`?view=`.
- API: `GET /admin/books` و`GET /admin/books/low-stock`.

## Where

- `src/app/(admin)/admin/books/page.tsx`
- `src/modules/admin-books/api/admin-books-api.ts` · `hooks/use-admin-books.ts` · `use-book-kpis.ts` · `lib/books-filters.ts` · `lib/export-books.ts`
- `src/modules/admin-books/components/admin-books-page.tsx` · `books-columns.tsx` · `books-kpis.tsx` · `books-tabs.tsx` · `books-sub-nav.tsx`
- `src/modules/admin-books/components/admin-books-page.test.tsx` · `lib/books-filters.test.ts` — الاختبارات
- `e2e/admin-books.spec.ts` — e2e

## Acceptance

- [x] MSW وفلاتر وURL — evidence: `admin-books-page.test.tsx`, `books-filters.test.ts`
- [ ] e2e حقيقي — مع F3-36

## Notes

**النتيجة (2026-11-29):** ✅ منفّذة وبانتظار مراجعة Ziad. صفحة `/admin/books` بـ `Books.Edit` منقولة من `AdmBooks.dc.html`: الـ sub-nav، 4 كروت (إجمالي، منشور، مخزون منخفض من `/low-stock`، نفدت الطبعة)، 7 تبويبات: الحالة بالاسم في `?status=` (رقم يتشال)، والمخزون المنخفض والمحذوف في `?view=`. الصف: غلاف وعنوان وكود داخلي وISBN وسعر وخصم ومخزون (أخضر/أصفر تحت حد الكتاب/أحمر عند الصفر) وحالة وعلامة محذوف، وزر العرض شغّال لصفحة الكتاب العامة، والتعديل والحذف والتحديد والتصدير و«إضافة كتاب» (بـ Books.Create) مرسومة بلون الفريم ومعطّلة لحد مهمة 14. الأرقام: 1770 unit (مرتين) / 573 e2e passed (430 متخطّاة) + spec جديد `admin-books.spec.ts`، وتحديث شغل `admin-sidebar.spec.ts` لأن بل books بقى لينك. الصور في `/mnt/project-files/week3/task13/`.

**انحرافات (Deviations):** (1) الـ DTO ما فيهش مؤلف ولا قسم ولا ناشر فالسطر التحتي هو الكود الداخلي وسيلكترات القسم/الناشر مش مرسومة. (2) تبويب «محذوف» يبعت `includeDeleted=true` ويفلتر الصفحة محلياً لأن الـ API مفيهوش deleted-only. (3) التبويبات وعمود الخصم من الكارت مش من الفريم. (4) كرت «متاحة» اتحوّل ل«منشور» و«نفد» ل«نفدت الطبعة». (5) إجراء «تغيير حالة سريع» ما لهاش endpoint فمش مرسوم. فرق البكسل (نفس البيانات): الهيدر 0% على 1280 والكروت 1%، البانل 13% بسبب التبويبات والخصم وغياب القسم/الناشر. **لو عايزين:** طلب من الباك حقل مؤلف وفلتر deleted-only على `GET /admin/books`.

## Bugs

None recorded.
