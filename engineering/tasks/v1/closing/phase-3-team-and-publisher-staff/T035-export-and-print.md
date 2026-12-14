# T035 · التصدير والطباعة

Status: Done Depends on: — Track: V1 closing · 2026-12-14

## Required

From the plan "🔵 التصدير والطباعة (2026-12-14، مستني commit)":

- «تصدير» في الطلبات والكتب والمخزون كان مقفول: بقى ينزّل CSV بكل النتائج حسب الفلاتر (من غير endpoint جديد).
- «طباعة» و«طباعة الكل» وطباعة التقارير: كانت بتفتح صفحة بس، بقت تفتح نافذة الطباعة (ومنها حفظ PDF).
- التحقق: unit وtypecheck وlint ناجحين وتستات المتصفح للأدمن المتأثرة. الباك الحقيقي لسه متجربش.

"⚠️ غلطات حصلت": اتقال إن V1 خلص وفيه أزرار تصدير وطباعة مش شغالة: الكلام ده كان غلط.

## Implemented

CSV export of the filtered orders, books and stock; print buttons open the print dialog.

## Where

- `src/modules/admin-orders/lib/export-orders.ts`, `src/modules/admin-books/lib/export-books.ts`,
  `src/modules/admin-stock/lib/export-stock.ts`, `src/shared/lib/export/export-button.tsx`.
- `src/shared/lib/print-document.ts`, `src/modules/admin-orders/lib/print-actions.ts` (+ test),
  `src/modules/admin-reports/components/export-bar.tsx`.

## Acceptance

- [x] Export and print work from the admin pages — evidence: files above.
- [ ] Real backend — not run.

## Notes

None.

## Bugs

- 2026-12-14 · V1 was reported as finished while «تصدير» in orders, books and stock was locked and «طباعة» /
  «طباعة الكل» / report print only opened a page (Notion "⚠️ غلطات حصلت") → cause: the report did not check those
  buttons → fix: CSV export of the filtered results and the browser print dialog
  (`src/shared/lib/export/export-button.tsx`, `src/shared/lib/print-document.ts`) · status: Fixed
