# F3-8 · قايمة الطلبات

Status: Done Depends on: F3-4, F3-5 Track: 🟠 C · الطلبات والمدفوعات

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** المالك والأدمن يشوفوا كل الطلبات بفلاتر قوية ويفتحوا أي طلب.

**العائد:** نقطة الدخول اليومية للتشغيل.

**بتعتمد على:** 4 و5 · **بتكلّم:** `GET /admin/orders` · **بتأثر على:** 9 و22.

**المدخلات (URL):** `status` (اسم الحالة)، `paymentMethod` (ManualTransfer/CashOnDelivery)، `from/to` (≤ 366 يوم)، `q` (رقم الطلب/اسم/موبايل)، `zoneId`، `page`.

**المخرجات:** صفوف: رقم الطلب، العميل (اسم)، التاريخ، الإجمالي، طريقة الدفع، الحالة (StatusPill)، شارة تنبيهات مفتوحة، علامة "إيصال مرفوع" `hasProof`. **مفيش إيميل عميل** في الردود (مش هنعرضه).

**الصلاحية:** `Orders.View` (الأدمن والمالك).

**أماكن الملفات:** `src/app/(admin)/admin/orders/page.tsx` · `src/modules/admin-orders/{api,components,hooks}`.

**المعالجة:**

1. فلتر الحالة بتبويبات سريعة (الكل، بانتظار مراجعة، مؤكد، قيد التجهيز، تم الشحن، تم التسليم، ملغي) ← `?status=`.
2. فلتر المحافظة من `GET /shipping/zones` (العام) ← `zoneId`.
3. بحث `q` بـ debounce. مدى تاريخ يتجاوز 366 ← يمنعه الـ picker.
4. 400 على فلتر ← رسالة (مش crash).
5. الأرقام/المبالغ من الباك، ما نحسبش مجاميع بالفرونت.

**الاختبارات:** MSW: فلاتر وصفحات وفاضي وخطأ. اختبار إن `?status=Bogus` ما بيكسرش الصفحة. e2e بـ API حقيقي (Ziad).

**خارج المهمة:** تصدير الطلبات (تقارير 23).

**سكرينات:** قايمة، فلاتر مفتوحة، فاضي، 390 كروت.

## Implemented

- `/admin/orders` (`Orders.View`): sub-nav وKPIs (`use-order-kpis.ts`) وفلاتر في الـ URL (`orders-filters.ts`) وجدول/كروت (`orders-columns.tsx`) وpagination.
- API: `GET /admin/orders` و`GET /shipping/zones` (فلتر المحافظة).
- 8b: الشل على الفريم (Pills + Rail + شيت «المزيد» + شريط موبايل).

## Where

- `src/app/(admin)/admin/orders/page.tsx`
- `src/modules/admin-orders/api/admin-orders-api.ts` · `hooks/use-admin-orders.ts` · `use-shipping-zones.ts` · `use-order-kpis.ts`
- `src/modules/admin-orders/components/admin-orders-page.tsx` · `orders-columns.tsx` · `orders-kpis.tsx` · `orders-sub-nav.tsx` · `lib/orders-filters.ts` · `lib/export-orders.ts`
- `src/modules/admin-shell/nav/` — شل 8b
- `src/modules/admin-orders/components/admin-orders-page.test.tsx` · `orders-columns.test.ts` — الاختبارات
- `e2e/admin-orders.spec.ts` — e2e

## Acceptance

- [x] MSW فلاتر وصفحات وفاضي وخطأ — evidence: `admin-orders-page.test.tsx`
- [x] `?status=Bogus` ما بيكسرش الصفحة — evidence: `admin-orders-page.test.tsx`
- [ ] e2e بـ API حقيقي — مع F3-36 عند Ziad

## Notes

**النتيجة (2026-11-28):** ✅ تم وتمت المراجعة (بعد إعادة البناء على الفريم). صفحة `/admin/orders` منقولة من `Admin.dc.html`: الـ sub-nav، العنوان، الـ KPIs، الفلاتر، الجدول (1280) والكروت (390)، الـ pagination، وفلاتر في الـ URL، 400 برسالة، `?status=Bogus` ما بيكسرش. الاختبارات: **1702 unit / 485 e2e passed** (430 real-API متخطّاة)، وكل الـ gates خضرا. فرق البكسل مع الفريم: الـ sub-nav والعنوان والـ KPIs 0% على 1280، واللوحة 14.7% (1280) و10.8% (390).
فروق بسبب بيانات ناقصة من الباك (مش مبني، بدون mock): `openAlertsCount` (شارة التنبيهات)، `hasProof` (علامة الإيصال)، حالة الدفع (بتظهر شرطة)، التحديد وأزرار تعديل/حذف، ونقطة الجرس. نقطة للتأكيد مع الباك: هل `to` في فلتر التاريخ شاملة اليوم الأخير (inclusive)؟

> ✅ **مهمة 8b: إعادة بناء الشل على الفريم (2026-11-28)** ✅ تم وتمت المراجعة. الشل بقى على الفريم: Pills علوية، Rail أيقونات، الهيدر مع شارة الدار، شيت "المزيد" وشريط الموبايل السفلي بزر + في النص. الصلاحيات والفلاجات وaxe والكيبورد وسلوك 403 زي ما هي. مجموعات الشيت بنفس مجموعات وأسماء وترتيب الفريم: الصفحة المبنية والمسموحة = رابط، الصفحة الغير مبنية = "قريباً"، وغير المسموحة = مخفية. الـ Sidebar القديم اتشال. الاختبارات: **1702 unit / 485 e2e**.

## Bugs

None recorded.
