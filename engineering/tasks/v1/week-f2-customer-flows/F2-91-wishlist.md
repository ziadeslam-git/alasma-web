# F2-91 · المفضلة

Status: Done Depends on: F2-2 Track: 🩷 E · ميزات العميل

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الاسم القديم:** F2.3

**الهدف:** قلب في BookCard وصفحة الكتاب، وصفحة المفضلة.

**بيعتمد على:** مهمة 2 وWeek 5 بالباك إند · **بيأثر على:** BookCard وصفحة الكتاب و`/account/wishlist`.

**مكان التنفيذ:** BookCard · صفحة الكتاب · صفحة المفضلة · مفتاح الميزة `wishlist-heart` · الاسم القديم: F2.3 (كان مهمة 14).

**اللي اتنفذ:** القلب بتحديث فوري مع تراجع برسالة عربية عند الفشل، والضيف يتحوّل للتسجيل، وصفحة `/account/wishlist`.

**بوابة القبول:** optimistic update مع تراجع.

## Implemented

- `WishlistHeart` في BookCard وصفحة الكتاب بتحديث فوري ورجوع برسالة عند الفشل، والضيف لـ `/login?next=`.
- `/account/wishlist` (`WishlistView`، `force-dynamic`).
- API: `GET /wishlist` · `GET /wishlist/ids` · `PUT/DELETE /wishlist/{bookId}`، وحالة مشتركة في `wishlist-store`.
- `wishlist-heart` live، و`wishlist-clear` و`wishlist-add-available` soon.

## Where

- `src/modules/wishlist/api/wishlist-api.ts` · `state/wishlist-store.ts` · `hooks/use-wishlist.ts`
- `src/modules/wishlist/components/wishlist-heart.tsx` · `wishlist-view.tsx` · `wishlist-remove-button.tsx`
- `src/app/(account)/account/wishlist/page.tsx`
- `src/modules/wishlist/components/wishlist-heart.test.tsx` · `wishlist-view.test.tsx` · `api/wishlist-api.test.ts` · `wishlist-network.test.ts` — الاختبارات
- `e2e/real-wishlist.spec.ts` (real-API)

## Acceptance

- [x] optimistic update مع تراجع — evidence: `wishlist-heart.test.tsx`

## Notes

**النتيجة (2026-11-21):** القلب في BookCard وصفحة الكتاب وصفحة `/account/wishlist` مع تحديث فوري وتراجع برسالة عربية، والضيف يتحوّل للتسجيل. `wishlist-heart` live، وفلاجان جديدان soon: `wishlist-clear` و`wishlist-add-available` (مفيش API). 38 مسار، 1281 اختبار / 170 ملف. الغلاف ملء الكارت (قرار 61) يفضل. فروق متبقية مؤجلة: زرار العين والأكثر مبيعًا (soon)، وسايدبار وهيدر الحساب (مهمة 98).

**النتيجة (2026-11-21) ✅:** `wishlist-heart` live، و`wishlist-clear` و`wishlist-add-available` soon (مفيش API). 38 مسار، 1281 اختبار / 170 ملف. مؤجّل: زرار العين والأكثر مبيعاً (soon)، وسايدبار وهيدر الحساب (مهمة 98).

## Bugs

None recorded.
