# T026 · لوحة موظف دار النشر المحدودة (FE-4 · تاسك 4)

Status: Done Depends on: — Track: V1 closing · FE-4 (2026-12-11) / تاسك 4 (2026-12-13)

## Required

From the plan: FE-4 لوحة الموظف المحدودة (بعد BE-3/BE-4): الكتب بتاعته بس، وكل حفظ بيقول «اتبعت للمراجعة»، وقايمة
طلباته وحالتها وسبب الرفض.
Admin notes (2026-12-13): 🔵 تاسك 4: لوحة موظف دار النشر + نشاط الموظف + عدّاد الطلبات المعلقة.
Delivery "✅ فورم المؤلف ولوحة موظف دار النشر (2026-12-13)": موظف دار النشر: كتب دوره بس، والإضافة والتعديل والسعر
والمخزون والحالة بتتبعت للمراجعة، وصفحة «طلباتي». المالك: عداد الطلبات المستنية، ونشاط كل موظف. الفحوصات: vitest
2391 وPlaywright للأدمن 594 ناجح و15 متخطى، وtsc وeslint وstylelint وprettier نضاف. الباك الحقيقي لسه متجربش.

## Implemented

The staff sees only the books in scope and their own requests ("طلباتي"); saves go to review ("اتبعت للمراجعة").

## Where

- `src/modules/admin-books/components/book-staff.test.tsx` — "shows only the books and the own requests".
- `src/i18n/messages/ar.json` — the "اتبعت للمراجعة" texts and `ownRequests` / `ownTitle` "طلباتي".
- `src/modules/admin-books/components/books-sub-nav.tsx` — pending counter from `/admin/book-requests/counts`.

## Acceptance

- [x] Own books only, saves sent for review, own requests list — evidence: `book-staff.test.tsx`.
- [ ] Real backend — not run (Notion: "الباك الحقيقي لسه متجربش").

## Notes

The counter in the sidebar and on the dashboard is still open in T018.

## Bugs

None recorded.
