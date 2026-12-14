# F3-18 · الخصومات السريعة والكوبونات

Status: Done Depends on: F3-15, F3-4, F3-7 Track: 🔴 E · التسعير والشحن والإعدادات

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** إدارة تسعير الكتب (خصم/سعر سريع) وكوبونات الخصم بالكامل.

**العائد:** المالك يعمل عروض وحملات بدون مطور.

**بتعتمد على:** 15 و4 و7 · **بتكلّم:** `PATCH /admin/books/{id}/price` · CRUD `/admin/coupons` · `PATCH status` · `GET usages` · **بتأثر على:** السلة والـ Checkout (التحقق في الباك).

**المدخلات (كوبون):** الكود (فريد)، النوع، القيمة، الحد الأدنى للطلب، `startsAt/endsAt` (تاريخ فقط = نهاية اليوم بتوقيت القاهرة)، `MaxUsesTotal`، `MaxUsesPerUser`، الحالة.

**المخرجات:** قايمة كوبونات (فلتر `?status=Active`)، تفاصيل + إحصاءات، سجل الاستخدام (من استخدم وفي أي طلب، `isOrderCancelled` يعني رُدّ).

**الصلاحية:** `Coupons.Manage` (حتى للقراءة) و`Books.EditPrice`. المالك فقط.

**أماكن الملفات:** `src/app/(admin)/admin/{discounts,coupons}/*` · `src/modules/admin-pricing/*`.

**المعالجة:**

1. `PUT` الكوبون استبدال كامل للحقول الاختيارية (نبعت كل الحقول).
2. تعطيل/تفعيل بـ `PATCH status`. الحذف soft بتأكيد.
3. `DateInput` للتواريخ بوضع "تاريخ" + شرح "نهاية اليوم".
4. الكوبونات غير متقفلة بفلاج `Marketing.Coupons` في الإدارة (بس العميل متقفل) ← ما نخفيش الشاشة بالفلاج.
5. صفحة الخصومات: قايمة الكتب مع تعديل سعر/خصم inline بتأكيد (نفس عملية 15).
6. 409 كود مكرر ← خطأ حقل. rowVersion للكوبون (بيتبعت في PUT).

**الاختبارات:** MSW. اختبار التواريخ. اختبار إن `?status=active` (حروف صغيرة) ما بيتبعتش.

**خارج المهمة:** حملات مجدولة.

**سكرينات:** قايمة، فورم، usages، 390.

**ملاحظة 18b (2026-12-01):** تفعيل لينكات المنيو للصفحات المبنية: `BUILT_ADMIN_ROUTES` بقى فيها stock وcategories وpublishers وauthors وdiscounts وcoupons، فمجموعة «العروض» بتفتح الخصومات (أو الكوبونات من غير صلاحية السعر) والمؤلفين والأقسام والمخزون لينكات حية في الشريط والشيت. الباقي (shipping, alerts, offers, users...) فاضل inert لأن صفحاته مش موجودة. اختبار وحدة جديد بيتأكد إن كل مسار في القايمة له `page.tsx`، وspec جديد `admin-nav-live.spec.ts`. عدّادات الـ nav-filter ما اتغيرتش (29/28). مفيش تغيير في عدّاد الكروت. الصور `week3/task18b/`.

## Implemented

- الكوبونات: قايمة بفلتر الحالة بحروف الـ enum، فورم (`POST` و`PUT` كامل + rowVersion)، `PATCH status`، حذف بتأكيد، `GET usages`.
- الخصومات: `/admin/discounts` بتعديل السعر/النسبة inline بنفس `PATCH /admin/books/{id}/price`.
- نطاق الكوبون `scope` (Store أو Library، F3-46).

## Where

- `src/app/(admin)/admin/coupons/` · `discounts/`
- `src/modules/admin-pricing/api/coupons-api.ts` · `lib/coupon-form.ts`
- `src/modules/admin-pricing/components/coupons-page.tsx` · `coupon-form.tsx` · `coupon-targets.tsx` · `coupon-usages.tsx` · `discounts-page.tsx` · `discount-form.tsx`
- `src/modules/admin-pricing/components/admin-pricing.test.tsx` — الاختبارات
- `e2e/admin-pricing.spec.ts` — e2e

## Acceptance

- [x] MSW واختبار التواريخ — evidence: `admin-pricing.test.tsx`
- [x] `?status=active` (حروف صغيرة) ما بيتبعتش — evidence: `admin-pricing.test.tsx`

## Notes

**النتيجة (2026-11-29):** الكوبونات (قايمة بفلتر Active/Inactive/Expired بحروف الـ enum، فورم إنشاء/تعديل بـ PUT كامل + rowVersion، تفعيل/تعطيل، حذف soft بتأكيد، سجل الاستخدام مع علامة الطلب الملغي) وصفحة الخصومات (تعديل سعر/نسبة inline بتأكيد وبنفس PATCH بتاع 15). غير متقفلة بفلاج Marketing.Coupons. اختبارات: 15 MSW + 9 e2e. Unit مرتين 1867 ناجح، e2e كامل 644 ناجح و430 skipped. ناقص (نسخة 2): حملات مجدولة، خصم بتاريخ بداية/نهاية على كتب، "لا يجمع مع الخصومات الأخرى"، كي بي آي الخصومات.

## Bugs

None recorded.
