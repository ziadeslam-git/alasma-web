# F3-19 · أسعار الشحن والمحافظات

Status: Done Depends on: F3-4, F3-5 Track: 🔴 E · التسعير والشحن والإعدادات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** تعديل سعر الشحن وحد الشحن المجاني والأيام المتوقعة وتفعيل كل محافظة.

**العائد:** أسعار الشحن تتغير بدون مطور.

**بتعتمد على:** 4 و5 · **بتكلّم:** `GET /admin/shipping/zones` · `PUT /{id}` · `PUT /bulk` · **بتأثر على:** حساب الشحن في السلة والطلب.

**المدخلات:** `{shippingPrice (مطلوب), freeShippingThreshold?, estimatedDays?, isActive (مطلوب)}`. Bulk: `{zones:[...]}` من 1 لـ 100، كله أو ولا حاجة.

**المخرجات:** القايمة بكل المحافظات حتى المعطلة.

**الصلاحية:** `Shipping.Manage`. المحافظات بدون rowVersion.

**أماكن الملفات:** `src/app/(admin)/admin/shipping/zones/page.tsx` · `src/modules/admin-shipping/*`.

**المعالجة:**

1. جدول قابل للتعديل inline + حفظ جماعي (`bulk`) بـ `StickySaveBar` يعرض عدد التعديلات.
2. bulk فشل ← ولا حاجة اتحفظت ← نعرض الخطأ ونبقي التعديلات.
3. تحذير: تعديل السعر مش بيأثر على طلبات اتعملت.
4. تعطيل محافظة ← تأكيد (العميل ما يقدرش يطلب منها).

**الاختبارات:** MSW: bulk نجاح/فشل، قيم سالبة. اختبار حد 100.

**خارج المهمة:** صفحة `/admin/shipping` للشحنات (بتتعمل ضمن الطلبات).

**سكرينات:** الجدول، حفظ جماعي، 390.

## Implemented

- `/admin/shipping/zones`: جدول inline (سعر، حد مجاني، أيام، تفعيل) و`StickySaveBar` بحفظ واحد `PUT /admin/shipping/zones/bulk` (حد 100).

## Where

- `src/app/(admin)/admin/shipping/zones/page.tsx`
- `src/modules/admin-shipping/api/shipping-api.ts` · `lib/zone-draft.ts`
- `src/modules/admin-shipping/components/shipping-zones-page.tsx` · `shipping-sub-nav.tsx`
- `src/modules/admin-shipping/components/admin-shipping.test.tsx` — الاختبارات
- `e2e/admin-shipping.spec.ts` — e2e

## Acceptance

- [x] MSW: bulk نجاح وفشل وقيم سالبة — evidence: `admin-shipping.test.tsx`
- [x] حد 100 — evidence: `admin-shipping.test.tsx`

## Notes

الكود بيستخدم `PUT /bulk` بس؛ `PUT /admin/shipping/zones/{id}` مش مستخدم.

**النتيجة (2026-12-01):** اتنفذت. جدول المحافظات inline (سعر، حد الشحن المجاني، أيام، تفعيل) مع StickySaveBar بعدد التعديلات وحفظ واحد بـ bulk. فشل الـ bulk بيبقي التعديلات، أكتر من 100 تعديل ممنوع برسالة، تحذير إن الأسعار ما بتأثرش على الطلبات القديمة، تأكيد عند التعطيل، تحقق من القيم السالبة. 13 اختبار وحدة + 6 e2e جداد، 1896 unit (مرتين) و665 e2e passed (433 متخطّاة)، الصور week3/task19. فروق: زر «حفظ» العلوي في الفريم بقى StickySaveBar، عمود الترس اتشال (تعديل inline)، وأضفنا عمود الحد والسويتش لأن الـ API فيه. لينك «أسعار الشحن» في المنيو اتفعّل على /admin/shipping/zones.

## Bugs

None recorded.
