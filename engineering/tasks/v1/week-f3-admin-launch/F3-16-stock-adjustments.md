# F3-16 · المخزون (تعديل وسجل الحركة)

Status: Done Depends on: F3-13, F3-5 Track: 🟣 D · الكتالوج

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** تعديل المخزون بحركة موثّقة (شراء، تسوية، مرتجع) وعرض سجل الحركات.

**العائد:** مخزون دقيق ومسار مراجعة لأي تغيير.

**بتعتمد على:** 13 و5 · **بتكلّم:** `POST /admin/books/{id}/stock-adjustments` · `GET /stock-movements` · **بتأثر على:** توفر الكتاب، الكاش، حركة المخزون في التقارير.

**المدخلات:** `type` (Purchase/Adjustment/Return)، `quantityDelta` (موجب أو سالب، ≤ 1,000,000)، `reason` (≤ 500 بعد trim).

**المخرجات:** الحركة المسجّلة (201 + id)، المخزون الجديد، جدول الحركات (تاريخ، نوع، كمية، سبب، المنفّذ).

**الصلاحية:** `Books.ManageStock`.

**أماكن الملفات:** `src/app/(admin)/admin/stock/page.tsx` + تبويب داخل صفحة الكتاب · `src/modules/admin-stock/*`.

**المعالجة:**

1. **لا يوجد تعديل رقم مباشر** (قرار 13). الفورم: نوع + كمية + سبب.
2. النزول تحت صفر ← 409 `stock_insufficient` (يظهر المتاح). تعدّي حد int ← 409 `stock_limit_exceeded`.
3. السبب إجباري عملياً (نطلبه).
4. صفحة `/admin/stock`: بحث كتاب ثم تعديل سريع + آخر الحركات. قايمة المخزون المنخفض مرتبطة بـ 13.
5. تأكيد قبل أي نزول كبير (> 50) كحماية خطأ كتابة.

**الاختبارات:** MSW 201/409/409. اختبار إشارة الكمية حسب النوع. e2e حقيقي.

**خارج المهمة:** جرد جماعي.

**سكرينات:** فورم، سجل، خطأ، 390.

## Implemented

- `AdjustStockDialog`: `POST /admin/books/{id}/stock-adjustments` بنوع وكمية وسبب ≤ 500، والنقص للـ Adjustment بس، وتأكيد قبل نقص > 50.
- `MovementsList` (`GET /admin/books/{id}/stock-movements`) و`/admin/stock` (بحث وفلتر منخفض).

## Where

- `src/app/(admin)/admin/stock/page.tsx`
- `src/modules/admin-stock/api/admin-stock-api.ts` · `admin-stock-books-api.ts` · `lib/stock-rules.ts` · `lib/export-stock.ts`
- `src/modules/admin-stock/components/admin-stock-page.tsx` · `adjust-stock-dialog.tsx` · `movements-list.tsx` · `book-stock-actions.tsx` · `stock-columns.tsx`
- `src/modules/admin-stock/components/admin-stock.test.tsx` — الاختبارات
- `e2e/admin-stock.spec.ts` — e2e

## Acceptance

- [x] MSW 201 و409 و409 — evidence: `admin-stock.test.tsx`
- [x] إشارة الكمية حسب النوع — evidence: `stock-rules.ts`, `admin-stock.test.tsx`
- [ ] e2e حقيقي — مع F3-36

## Notes

**النتيجة (2026-11-29):** ✅ منفّذة وبانتظار مراجعة Ziad. المخزون بقى بحركة موثّقة بس (لا تعديل رقم مباشر): كارت المخزون في صفحة الكتاب (زرّين: «تعديل الكمية» و«سجل الحركة»، بصلاحية `Books.ManageStock`، والرقم من السيرفر read-only بنفس لون الفريم) وصفحة `/admin/stock` منقولة من `AdmStock.dc.html` (بحث، فلتر منخفض، تعديل وسجل لكل كتاب، كارت «منخفض» من totalCount الـ API). حوار التعديل: نوع (شراء/تعديل/مرتجع) + كمية + سبب إجباري ≤ 500؛ النقص للـ Adjustment بس؛ تأكيد قبل أي نقص > 50؛ 409 `stock_insufficient` بيعرض المتاح و`stock_limit_exceeded` برسالته. بعد التعديل بنعيد قراءة الكتاب (الواجهة ما بتحسبش مجاميع). الأرقام: 1830 unit مرتين، e2e كامل 620 passed + تصحيح 3 assertions قديمة (المخزون بقى readonly مش disabled) وإعادة تشغيل الملفات المتأثرة 48/48، وملف e2e جديد 18/18. فروقات عن الفريم: كروت «إجمالي النسخ» و«نفد» و«أبلغني» وعمود المستوى وعمود أبلغني (مفيش داتا في العقد)، التصدير، السطر تحت العنوان بدل اسم المؤلف، تبديل «هتوفر» (مش في العقد)، المنفّذ بيظهر رقم المستخدم، آخر الحركات لكتاب واحد مختار (مفيش endpoint لكل الحركات)، وجملة العنوان الفرعي من غير RowVersion لأن التعديل مفيهوش rowVersion. الصور: week3/task16.

## Bugs

None recorded.
