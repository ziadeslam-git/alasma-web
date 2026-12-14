# F1-55 · صفحة الكتاب: مطابقة التصميم وإزالة البيانات المخترعة

Status: Done
Depends on: F1-52
Track: Wave 8 · Claude Code وZiad · متوسطة

## Required

**الهدف:** نقارن صفحات المتجر المبنية بملفات `design\*.dc.html` (بطاقة الكتاب في المتجر، الغلاف، صفحة تفاصيل الكتاب، ثم باقي الصفحات العامة) بشكل منظّم، ونسجّل كل فرق بدرجة أهمية، ونصلّح الفروق ببطاقات بأرقام جديدة. ملاحظة تشخيصية: مفيش بيانات وهمية في كود الإنتاج (اتفحصت بالبحث)، وممكن بعض الفروق سببها إن الكتب في القاعدة مفيهاش غلاف.

**تحديث (2026-11-15، بعد لقطات Ziad):** الطريقة بقت صفحة صفحة (شريحة رأسية كاملة: تصميم ← إصلاح ← تحقق على الـ API الحقيقي ← موافقة Ziad ← commit)، وبدأنا بصفحة الكتاب. **اللي اتأكد فعلاً:** الـ API بيرجّع `ratingAverage: null` و`ratingCount: 0` والصفحة بتعرض «4.8 · بناءً على 2,400 تقييم» (نص ثابت منقول من التصميم)، وبتعرض 3 خيارات غلاف بنفس السعر (مخترعة)، وسنة الإصدار بتظهر «2,020» (فاصلة ألوف)، والصفحة على الشاشات العريضة بتلزق في حافة الشاشة من غير padding، وغلاف فاضي لما الصورة ما تتحمّلش. **القاعدة:** أي حاجة الـ API مش بيرجّعها تتشال أو تتحوّل لـ «قريباً» من غير أرقام، ومفيش نص ثابت منقول من التصميم.

**بيعتمد على:** مهمة 52، ولقطات Ziad.

**خارج المهمة:** تعديل أي ملف تصميم، وباقي الصفحات (مهام 56 و57).

**المراجع:** ملفات `design\`.

## Implemented

- Book page matched to `Product.dc.html`: new `BookDetailsCover`, `formatYear`, `SafeImage` and `BookCover` refinements; invented values removed from `ar.json`; quantity and ratings removed until the API supports them.
- `e2e/support/real-api-server.ts` helper to start a test API.

## Where

- `src/modules/catalog/components/book-details-view.tsx` — view
- `src/modules/catalog/components/book-details-cover.tsx` — cover (+ test)
- `src/i18n/messages/ar.json` — copy
- `e2e/book-layout.spec.ts` — layout e2e
- `e2e/support/real-api-server.ts` — test API helper

## Acceptance

- [x] صفحة الكتاب مطابقة لـ `design\Product.dc.html` على 360 و768 و1280 وشاشة عريضة، من غير أي رقم أو خيار مخترع — evidence: Notion result 2026-11-16; `e2e/book-layout.spec.ts`
- [x] موافقة Ziad — evidence: Notion result 2026-11-16

## Notes

- Old name (Notion): مفيش (ملاحظة Ziad في فحصه اليدوي: الصفحات مش زي التصميم الأصلي)

Notion record:

**النتيجة (2026-11-16):** صفحة تفاصيل الكتاب اتطابقت مع `Product.dc.html` (غلاف جديد `book-details-cover`، `formatYear`، تحسين `safe-image` و`book-cover`)، واتشالت كل القيم المخترعة من `ar.json` (تقييم 4.8 وعدد التقييمات وصيغ مخترعة). اتشال مؤقتاً: زر الكمية (الـ API مش بيرجّع حد)، التقييمات وتوزيعها (حقل التوزيع ناقص في الـ API)، و«اشترِ الآن» فضل معطّل لحد ما يتحدد مسار الشراء المباشر. الإثبات: format:check وtypecheck وlint وlint:css نظاف، 136 ملف/997 اختبار ناجحين، e2e بدون API: 362 ناجح/73 متخطّى/0 فاشل، و`book-layout`+`real-seo` مع `E2E_REAL_API=1`: 6 ناجح (12 متخطّى بالتصميم). لقطات المقارنة في `test-results/task55-visual/` ووافق عليها Ziad. ملف جديد: `e2e/support/real-api-server.ts` (helper لتشغيل API الاختبار، مستخدم في `book-layout` بس حالياً).

## Bugs

None recorded.
