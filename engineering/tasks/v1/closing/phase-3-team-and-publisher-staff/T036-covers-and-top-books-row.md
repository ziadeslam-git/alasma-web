# T036 · الأغلفة وجدول الأكثر مبيعاً

Status: Done Depends on: — Track: V1 closing · 2026-12-14

## Required

From the plan "2026-12-14: الأغلفة وجدول الأكثر مبيعاً":

- ✅ الغلاف بيملا الكارت: ملفات الأغلفة المرفوعة حواليها هوامش شفافة، وبنقصها وقت العرض. وكارت «وصل حديثاً» بقى الغلاف
  مالي الكارت.
- ✅ عمود الكتاب في «الأكثر مبيعاً» بقى بنفس شكل باقي الخانات.

## Implemented

Covers are trimmed of transparent margins at display time; the top books row head matches the other cells (commit
c7e913b).

## Where

- `src/shared/lib/images/trim-cover.ts` and `trim-cover.test.ts` ("asks Cloudinary to cut the transparent margins,
  once"), used in `src/shared/ui/book-cover/book-cover.tsx`.
- `src/modules/admin-dashboard/components/top-books.tsx`.

## Acceptance

- [x] Covers fill the card — evidence: `trim-cover.test.ts`.
- [ ] Screens — not checked in this review.

## Notes

None.

## Bugs

None recorded.
