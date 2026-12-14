# F2-11 · اختبارات الـ API الحقيقي (real-API)

Status: Done Depends on: F2-7, F2-8, F2-9, F2-86 Track: 🟤 F · الجودة والأمان والاختبار الحقيقي

## Required

**المنفّذ والحجم (Notion):** Claude Code يكتب وZiad يشغّل · متوسطة

**الاسم القديم:** F2.13

**الهدف:** رحلة الشراء تتجرّب فعلاً ضد الـ API المعزول (شرط خروج الأسبوع).

**بيعتمد على:** مهام 7 و8 و9 و86 · **بيأثر على:** قفل الأسبوع.

**بيكلم:** API معزول على `5391` (قاعدة `AlAsmaPro_FrontendDev`) والعميل التجريبي (`E2E_CUSTOMER_*`).

**اللي هيتنفذ:** `e2e/real-*.spec.ts` و`e2e/support/real-api.ts`، كلها بتتخطّى إلا مع `E2E_REAL_API`، وبيانات الدخول من `E2E_CUSTOMER_EMAIL` و`E2E_CUSTOMER_PASSWORD` فقط (لو ناقصين: skip برسالة، وما يتسجّلوش في لوج ولا لقطة). كل spec بينضّف وراه.

1. `real-catalog`: الرئيسية بمميز وجديد وأغلفة، `/books` وفلتر، صفحة كتاب، صفحة مؤلف، `/pages/about` (بعد CMS-HTML)، وslug مجهول = 404.
2. `real-cart-checkout`: دخول، إضافة كتاب (العدّاد يتغير)، `/cart`، `/checkout`، عنوان، كوبون `WELCOME10` (الإجمالي يتغير والصفحة بتعرض قيم الـ API من غير ما الاختبار يعيد حساب)، دفع عند الاستلام، تأكيد، صفحة النجاح، الطلب في `/account/orders`، إلغاؤه، والسلة فاضية. اختبار تاني للتحويل اليدوي بيعرض الرقمين الوهميين وجملة الانتهاء.
3. `real-orders-edit`: طلب، تعديل اسم المستلم (الاختبار بيتأكد إن الحقل المتغير بس اتبعت)، وإلغاؤه.

**بوابة القبول:** التقرير فيه أمر التشغيل بالظبط والمتغيرات، وZiad يشغّلهم ويعدّوا.

**خارج المهمة:** أي تعديل على الباك إند.

**المراجع:** قرار 13.

## Implemented

- specs real-API متقفلة بـ `E2E_REAL_API=1`: `real-catalog` و`real-cart-checkout` و`real-orders-edit` و`real-payment-proof` و`real-order-details` و`real-wishlist` و`real-addresses` و`real-bestsellers-offers` (ومعاها `real-seo` و`real-checks`).
- دعم التشغيل: `e2e/support/real-api.ts` و`real-api-server.ts`، وبيانات الدخول من `E2E_CUSTOMER_*` بس.
- أوامر التشغيل في `docs/real-api-runbook.md`.

## Where

- `e2e/real-*.spec.ts` — الـ specs
- `e2e/support/real-api.ts` · `real-api-server.ts`
- `docs/real-api-runbook.md` — أوامر Ziad

## Acceptance

- [x] `real-catalog` نجح 3 من 3 على API معزول — evidence: Notion (F2-86)
- [ ] `real-cart-checkout` و`real-orders-edit` نجحوا على API معزول — مكتوبين ولسه ما اتشغّلوش (عند Ziad، F3-36)

## Notes

Done في Notion = مكتوبة؛ التشغيل الحقيقي مرحّل (بند «أ» في ملاحظات الأسبوع).

**النتيجة (2026-11-22) ✅ (مكتوبة، لسه ما اتشغّلتش على API حقيقي):** اتضافت 5 specs جديدة: `payment-proof` و`order-details` و`wishlist` و`addresses` و`bestsellers-offers`. كلها بتتخطّى من غير الحارس (`E2E_REAL_API=1`). **ما اتشغّلتش على API حقيقي بعد** (Ziad هيشغّلها لما يبقى عنده حساب عميل تجريبي والـ API على 5080). إعادة الرفع بعد الرفض مش مغطاة لأنها محتاجة Admin. `real-catalog` اتحقق قبل كده (3 من 3).

## Bugs

None recorded.
