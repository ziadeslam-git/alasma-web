# F3-4 · DataTable + FilterBar + Pagination (URL state)

Status: Done Depends on: F3-3 Track: 🟢 B · مكونات مشتركة

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** جدول واحد قابل لإعادة الاستخدام لكل القوائم، فلاتره وصفحته وترتيبه في الـ URL.

**العائد:** 20+ قايمة أدمن بنفس السلوك، والرابط قابل للمشاركة والرجوع بالمتصفح.

**بتعتمد على:** 3 · **بتأثر على:** الطلبات، المدفوعات، الكتب، المستخدمين، السجل…

**المدخلات:** `columns[]`, `rows`, `isLoading/isError`, `pagination {page,pageSize,total,hasNext}`, فلاتر معرّفة (نص/اختيار/مدى تاريخ/حالة).

**المخرجات:** جدول (1280) / كروت (390)، `FilterBar` (بحث بـ debounce 300ms يكتب `?q=`)، `DateRangePicker` بحد أقصى مدى، `Pagination`، حالات empty/error/loading.

**أماكن الملفات:** `src/shared/ui/admin/data-table/*` · `src/shared/hooks/use-url-state.ts`.

**المعالجة:**

1. أي تغيير فلتر ← `router.replace` مع تصفير `page`. `pageSize` ≤ 100.
2. `DateRangePicker` يقبل `maxDays` (366 للطلبات والتقارير، 92 للتدقيق) ويمنع التعدي برسالة.
3. صفوف قابلة للضغط بـ `<a>` حقيقي (لوحة مفاتيح وfocus).
4. أعمدة قابلة للإخفاء على 390 (`priority`). عمود الإجراءات ثابت.
5. أرقام وتواريخ بـ `formatMoney/formatDate`. اتجاه RTL، الأرقام اللاتينية أو العربية حسب الموجود في المشروع.
6. حالة loading = skeleton بنفس عدد الصفوف (بدون layout shift).

**الاختبارات:** مكون لكل حالة. axe. اختبار URL ↔ state. اختبار إن `?status=3` (رقم) ما بيتبعتش.

**خارج المهمة:** تحديد متعدد وعمليات جماعية (V2).

**سكرينات:** جدول كامل، فاضي، خطأ، 390 كروت.

## Implemented

- `DataTable` (جدول 1280 وكروت 390) و`FilterBar` و`DateRangePicker` بـ `maxDays` و`TablePagination`.
- حالة الجدول في الـ URL (`use-table-url-state.ts` و`table-state.ts`) و`useUrlState` المشترك.
- عرض تجريبي `/dev/admin-table`.

## Where

- `src/shared/ui/admin/data-table/` — `data-table.tsx` و`filter-bar.tsx` و`date-range-picker.tsx` و`table-pagination.tsx` و`table-state.ts` و`use-table-url-state.ts`
- `src/shared/hooks/use-url-state.ts`
- `src/app/(dev)/dev/admin-table/`
- `src/shared/ui/admin/data-table/data-table.test.tsx` · `table-state.test.ts` · `src/shared/hooks/use-url-state.test.ts` — الاختبارات

## Acceptance

- [x] مكون لكل حالة وaxe — evidence: `data-table.test.tsx`
- [x] URL ↔ state و`?status=3` ما بيتبعتش — evidence: `table-state.test.ts`

## Notes

**النتيجة (2026-11-27):** ✅ تم. العرض التجريبي على `/dev/admin-table`.

## Bugs

None recorded.
