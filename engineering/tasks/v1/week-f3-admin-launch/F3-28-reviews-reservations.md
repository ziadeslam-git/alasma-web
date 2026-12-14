# F3-28 · التقييمات والحجوزات

Status: Done Depends on: F3-4, F3-5 Track: ⚫ H · المحتوى والتفاعل (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** مراجعة تقييمات العملاء قبل ظهورها، وإدارة حجوزات الكتب.

**العائد:** تحكم في المحتوى المسيء، وتسجيل حجز كتب مخزونها محدود.

**بتعتمد على:** 4 و5 · **بتكلّم:** `GET /admin/reviews?status&bookId` · `approve` · `reject {}` · `DELETE` · `GET/POST /admin/reservations` · `fulfill` · `cancel` · **بتأثر على:** تقييم الكتاب العام، المخزون (الحجز).

**المدخلات:** مراجعة: الحالة. حجز: `{customerEmail, bookId, quantity 1..1000}` (بدون note).

**المخرجات:** تقييمات (rating، نص بدون HTML، الكتاب، الحالة). حجوزات (الحالة، ينتهي في).

**الصلاحيات:** `Reviews.Moderate` + `Catalog.Reviews`، `Reservations.Manage` + `Catalog.Reservations`.

**المعالجة:**

1. `reject` لازم body (`{}`). سبب الرفض ما بيتخزنش (V2) ← مفيش حقل سبب.
2. غير Pending ← 422 `review_not_pending`. الحذف نهائي (Hard) بتأكيد.
3. التعليق يتعرض **نص عادي**.
4. الحجز: 409 `stock_insufficient` (+ المتاح)، 422 `reservation_user_not_found` ← "العميل ما عندوش حساب". `fulfill/cancel` على حجز مش Active ← 422 `reservation_not_active` (يشمل المنتهي).
5. فلاتر الحجز: `status`, `bookId`, `userId` (≤ 100 للصفحة).

**الاختبارات:** MSW. اختبار إن HTML في التعليق ما بيتنفذش.

**خارج المهمة:** سبب رفض (V2).

**سكرينات:** تقييمات، حجوزات، حوارات، 390.

## Implemented

- `/admin/reviews`: `GET /admin/reviews` و`approve` و`reject` و`DELETE`.
- `/admin/reservations`: `GET/POST /admin/reservations` و`fulfill` و`cancel`.

## Where

- `src/app/(admin)/admin/reviews/` · `reservations/`
- `src/modules/admin-reviews/api/reviews-api.ts` · `components/admin-reviews-page.tsx` · `reviews-columns.tsx`
- `src/modules/admin-reservations/api/reservations-api.ts` · `components/admin-reservations-page.tsx` · `reservation-form.tsx` · `lib/reservation-errors.ts`
- `src/modules/admin-reviews/components/admin-reviews.test.tsx` · `src/modules/admin-reservations/components/admin-reservations.test.tsx` — الاختبارات
- `e2e/admin-reviews.spec.ts` · `e2e/admin-reservations.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-reviews.test.tsx`, `admin-reservations.test.tsx`

## Notes

اتوسّع لاحقاً (شغل الإقفال، مش جزء من الكارت): `GET /admin/reviews/counts` و`POST /admin/reviews/bulk`، و`PUT /admin/reservations/{id}` (`reservation-edit-dialog.tsx`).

**النتيجة (2026-12-04):** ✅ تم، فاضل مراجعة الزوز. صفحتان جديدتان على الفريمين: /admin/reviews (قايمة بفلتر الحالة والصفحة في الـ URL، اعتماد، إخفاء بتأكيد، حذف نهائي بتأكيد) و/admin/reservations (قايمة + فورم «حجز جديد»، تنفيذ وإلغاء بتأكيد). العناصر اللي الـ API مش بيدعمها (بحث المراجعات، كروت الأرقام، تعديل الحجز، مدة الحجز، تحديد جماعي) ظاهرة معطّلة. الإخفاء والاعتماد للمراجعة Pending بس (422 review_not_pending). الفورم بياخد بريد العميل مش اختيار. 246 ملف و2030 اختبار أخضر، وe2e للصفحتين 18 من 18. السكرينات في scratchpad/shots28.

## Bugs

None recorded.
