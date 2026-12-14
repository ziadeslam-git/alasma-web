# F2-3 · العناوين

Status: Done Depends on: F2-2 Track: 🔵 A · الأساس والحساب

## Required

**المنفّذ والحجم (Notion):** Codex (B2) · متوسطة

**الاسم القديم:** F2.2a

**الهدف:** العميل يدير عناوينه (الـ checkout بيعتمد عليها).

**بيعتمد على:** مهمة 2 · **بيأثر على:** الـ checkout وتعديل الطلب.

**بيكلم:** `/me/addresses` (CRUD والافتراضي) و`GET /shipping/zones`.

**المدخلات:** حقول العنوان والمحافظة. **المخرجات:** `/account/addresses` و`AddressForm` و`AddressCard` (بيتصدّروا من index).

**الأماكن والملفات:** `src/modules/addresses` · `/dev/addresses` · `e2e/addresses-dev.spec.ts`.

**اللي هيتنفذ:**

1. `src/modules/addresses`: قائمة وإضافة وتعديل وحذف (بنافذة تأكيد) وتعيين افتراضي، على `/account/addresses`.
2. اختيار المحافظة من `GET /shipping/zones` (الاسم العربي والسعر والحد المجاني والأيام كقيم API).
3. تحقق على العميل بحدود الـ schema وبقاعدة الهاتف المصري (نفس قاعدة التسجيل)، وأخطاء 400 و422 بتتوزع على الحقول، من غير optimistic UI (استنى الرد).
4. `AddressForm` و`AddressCard` بيتصدّروا من index (بيستخدمهم الـ checkout).
5. `/dev/addresses` وe2e `addresses-dev.spec.ts`.

**بوابة القبول:** CRUD العناوين والافتراضي، وحالة فاضية وتحميل، وaxe.

**خارج المهمة:** قراءة العناوين في الـ checkout (F2.5).

**المراجع:** Week 3 مهمة 11 في الباك إند.

## Implemented

- `/account/addresses`: قائمة وإضافة وتعديل وحذف بتأكيد وتعيين افتراضي، من غير optimistic UI.
- API: `GET/POST /me/addresses` · `PUT/DELETE /me/addresses/{id}` · `PUT /me/addresses/{id}/default` · `GET /shipping/zones` (المحافظات).
- `AddressForm` و`AddressCard` مصدّرين من `@/modules/addresses` وبيستخدمهم الـ checkout.
- الريستايل: كروت وتايل إضافة وجدول أسعار الشحن من الـ API.

## Where

- `src/modules/addresses/api/addresses.ts` — نداءات العناوين والمحافظات
- `src/modules/addresses/components/` — `AddressForm` و`AddressCard` و`AddressesView`
- `src/app/(account)/account/addresses/page.tsx` — الصفحة
- `src/modules/addresses/api/addresses.test.ts` · `addresses-network.test.ts` · `components/address-form.test.tsx` · `addresses-view.test.tsx` — الاختبارات
- `e2e/addresses-dev.spec.ts` · `e2e/real-addresses.spec.ts` (real-API) — e2e

## Acceptance

- [x] CRUD والافتراضي — evidence: `addresses.test.ts`, `addresses-view.test.tsx`
- [x] حالة فاضية وتحميل — evidence: `addresses-view.test.tsx`
- [x] axe — evidence: `e2e/addresses-dev.spec.ts`

## Notes

Restyle (صفحة Notion «Restyle»، اتنفذت بعد قفل الأسبوع ولحد 2026-11-27، قبل F3): صفحة العناوين وخطوة العنوان في الـ checkout اتعمل لها ريستايل (2026-11-27): كروت وتايل إضافة وجدول أسعار الشحن من `GET /shipping/zones`.

**النتيجة (2026-11-03):** اتنفذت. قواعد الباك إند اللي الواجهة بتحترمها: حد 5 عناوين (422 `addresses_limit_reached`)، أول عنوان = افتراضي، حذف الافتراضي = مفيش افتراضي (الـ checkout بيطلب `addressId` صريحاً، فالافتراضي مجرد preselect)، محافظة غير نشطة 422 `addresses_zone_unavailable`، عنوان مش بتاعك 404، والهاتف بيتخزّن موحّد `01XXXXXXXXX`. الاختبارات: `addresses.test.ts` (25) و`address-form.test.tsx` (3) و`addresses-view.test.tsx` (1). الـ build: `○ /account/addresses`.

**النتيجة (2026-11-03) ✅:** حد 5 عناوين (422)، أول عنوان = افتراضي، حذف الافتراضي = مفيش افتراضي، الهاتف بيتخزّن `01XXXXXXXXX`. اختبارات: `addresses.test.ts` (25) و`address-form.test.tsx` (3) و`addresses-view.test.tsx` (1).

## Bugs

None recorded.
