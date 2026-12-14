# F2-95 · العروض (Bundles) وأكثر مبيعاً

Status: Done Depends on: — Track: 🩷 E · ميزات العميل

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الاسم القديم:** F2.10

**الهدف:** عرض بسيط للعروض والباقات بأسعارها من الـ API، وقسم «أكثر مبيعاً» في الرئيسية.

**بيعتمد على:** F1.11 وWeek 5 (العروض) · **بيأثر على:** الصفحة الرئيسية وصفحة العروض وفلاج `home-most-popular`.

**مكان التنفيذ:** الصفحة الرئيسية وصفحة العروض · الاسم القديم: F2.10 (كان مهمة 18).

**بيكلم:** نقاط العروض والباقات (تتحدد من `openapi.json` في Step 0).

**المدخلات:** قائمة العروض (الاسم، المكوّنات، السعر من الـ API). **المخرجات:** قسم عروض في الرئيسية وصفحة العروض، وقسم «أكثر مبيعاً» لو العقد أكد إنه جاهز.

**اللي هيتنفذ:**

1. عرض العروض والباقات بأسعار من الـ API (بوابة القبول).
2. إعادة التحقق من الباك إند قبل قلب `home-most-popular`؛ لو العقد غير مؤكد يفضل «قريباً».
3. زر الإضافة للسلة للعرض بـ `bundleId` (العقد موجود في `/cart/items`).

**بوابة القبول:** الأسعار من الـ API من غير حساب محلي، واختبار MSW، وaxe، ولقطات 390 و1280 تتقارن بـ `design/`.

**خارج المهمة:** إدارة العروض (Week 3).

## Implemented

- `/bestsellers` (`BestsellersView`) و`/offers` (`OffersView`: `GET /bundles`)، وشريط «الأكثر رواجًا» في الرئيسية.
- `home-most-popular` و`offers-bundles` live، و`bestsellers-period` و`bundle-add-to-cart` soon.

## Where

- `src/modules/offers/api/offers-api.ts` · `components/offers-view.tsx` · `bought-together.tsx`
- `src/modules/catalog/components/bestsellers-view.tsx`
- `src/app/(site)/offers/page.tsx` · `src/app/(site)/bestsellers/page.tsx`
- `src/modules/offers/components/offers-view.test.tsx` · `api/offers-api.test.ts` · `src/modules/catalog/components/bestsellers-view.test.tsx` — الاختبارات
- `e2e/real-bestsellers-offers.spec.ts` (real-API)

## Acceptance

- [x] الأسعار من الـ API من غير حساب محلي — evidence: `offers-view.test.tsx`
- [x] اختبار MSW — evidence: `offers-api.test.ts`

## Notes

**النتيجة (2026-11-22):** صفحتا `/bestsellers` و`/offers` وشريط «الأكثر رواجًا» في الرئيسية من الـ API، ورابطا «الأكثر مبيعًا» و«العروض» في الهيدر بقوا روابط حقيقية. `home-most-popular` و`offers-bundles` live. 26 مسار، 1369 اختبار. «أضف الحزمة» فضل «قريباً» (`BundleDto` مفيهوش `id`، اقتراح للباك). فلاجات soon: `bestsellers-period` و`bundle-add-to-cart`. فروق من التصميم: فلاتر التصنيفات وعداد النسخ والعد التنازلي والكوبونات (مفيش API)، وأسهم الكاروسيل. المشكلة اللي كانت في الـ build (revalidate) اتصلحت في مهمة 10.

## Bugs

None recorded.
