# F3-27 · العروض (Bundles)

Status: Done Depends on: F3-14, F3-7 Track: ⚫ H · المحتوى والتفاعل (Tier B)

## Required

**المنفّذ والحجم (Notion):** Claude Code · متوسطة

**الهدف:** المالك يعمل عرض (مجموعة كتب بسعر خاص).

**العائد:** رفع متوسط قيمة الطلب.

**بتعتمد على:** 14 و7 · **بتكلّم:** CRUD `/admin/bundles` (multipart: `items` كنص JSON + صورة) · `PATCH status` · **بتأثر على:** السلة والكاش.

**المدخلات:** العنوان، `items:[{bookId, quantity}]`، نوع التسعير (سعر ثابت أو نسبة %)، التواريخ، صورة.

**المخرجات:** العرض + (السعر المحسوب والوفر في المعاينة من الباك).

**الصلاحية:** `Bundles.Manage` + فلاج `Catalog.Bundles`. بدون rowVersion.

**المعالجة:** النسبة % تتحسب على الأسعار الأصلية. الوفر ≥ 0. 409 `bundle_slug_taken`، 422 `bundle_pricing_invalid` `bundle_items_invalid` `bundle_dates_invalid` ← أخطاء حقول. الحذف soft. صورة قديمة بتفضل يتيمة (معروف).

**الاختبارات:** MSW. بناء FormData للـ items.

**خارج المهمة:** عروض شرطية.

**سكرينات:** قايمة، فورم، 390.

## Implemented

- `/admin/bundles`: كروت (`bundle-card.tsx`) وفورم multipart (`items` JSON + صورة) على `POST/PUT /admin/bundles` و`PATCH status` و`DELETE`، واختيار الكتب من `GET /admin/books`.

## Where

- `src/app/(admin)/admin/bundles/`
- `src/modules/admin-bundles/api/bundles-api.ts` · `lib/bundle-form.ts`
- `src/modules/admin-bundles/components/bundles-page.tsx` · `bundle-form.tsx` · `bundle-card.tsx`
- `src/modules/admin-bundles/components/admin-bundles.test.tsx` — الاختبارات
- `e2e/admin-bundles.spec.ts` — e2e

## Acceptance

- [x] اختبارات الكارت — evidence: `admin-bundles.test.tsx`, `e2e/admin-bundles.spec.ts`

## Notes

**النتيجة (2026-12-04):** ✅ تم (إعادة بناء مطابقة لـ design/AdmBundles.dc.html): ٣ كروت في الصف والفورم «إنشاء Bundle» بعرض الصفحة تحتها، من غير بحث أو فلاتر أو وصف أو تواريخ أو صورة (الترقيم بيظهر بس لو القايمة أكتر من صفحة). الأغلفة والسعر المحسوب من تفاصيل كل عرض (القايمة مفيهاش كتب ولا أسعار). مسح تاريخ النهاية مش ممكن بالـ PUT (طلب للباك). الأغلفة من أغلفة الواجهة المشتركة (الـ API مفيهوش روابط أغلفة). items بتتبعت كنص JSON في multipart، و409 bundle_slug_taken بتظهر على حقل الاسم. Bundles في الـ sub-nav وقائمة العروض. السكرينات (قايمة، فاضي، خطأ، تعديل، 390 و1280) في /mnt/project-files/task27-shots/. اختبارات الموديول 12/12 وe2e الموديول 6/6؛ الـ e2e الكامل لسه ما اتشغلش بعد إعادة البناء.

## Bugs

None recorded.
