# T034 · شغل الفرونت بعد تجربة الرفع

Status: Done Depends on: — Track: V1 closing · 2026-12-13

## Required

From the plan "✅ شغل الفرونت بعد تجربة الرفع (2026-12-13)":

- صفحة المؤلف: الصورة بقت دايرة من غير المربع، وعدد الكتب الحقيقي بيظهر بدل «قريباً». (commit e0c2d4a)
- فورم المؤلف: خانات روابط السوشيال (رابط لكل موقع). ومراجعة الدفع: الإيصال بيتعرض جوه الموقع مع زرار تنزيل. (commit
  8f977a3)
- تفاصيل الطلب: حالة الطلب بقت خط بنقاط متحرك بدل القايمة المقفولة، وصورة الإيصال ظاهرة وبتتفتح وبتتنزل. (commit 6773612)
- صفحة «موظفو دور النشر»: رجع صف (العملاء، فريق العمل، المؤلفون) اللي كان بيختفي.
- الـ15 تست متصفح اللي كانوا بيقعوا: 9 بسبب خانتين بحث من غير اسم مميز في صفحة 404 (اتصلحت في الكود)، و6 تستات قديمة
  اتحدّثت.

## Implemented

Author page books count, receipt preview with download, order timeline, and the sub-nav row on the publisher staff
page.

## Where

- `src/modules/authors/components/author-books-stat.tsx` — the books list total.
- `src/modules/admin-payments/components/receipt-preview.tsx`.
- `src/modules/admin-orders/components/order-timeline.tsx`.
- `src/modules/admin-users/components/users-sub-nav.tsx`, used by `publisher-staff-page.tsx`.

## Acceptance

- [x] Each item above — evidence: the files listed.
- [ ] Round author photo — not checked visually.

## Notes

Commits e0c2d4a, 8f977a3 and 6773612 are not in this repo's history (squashed into c7e913b). Social links in the
form are in T032.

## Bugs

- 2026-12-13 · Vercel and GitHub builds failed → cause: the git block listed whole folders, so commit 8f977a3 took
  unfinished work → fix: commit 6773612; git blocks now list file names only (`git block`) · status: Fixed
- 2026-12-13 · 15 store browser tests failed on the last commit → cause: 9 from two search fields with no distinct
  name on the 404 page, 6 out-of-date tests → fix: distinct names on the 404 page and the 6 tests updated
  (`src/app/not-found.tsx`) · status: Fixed
