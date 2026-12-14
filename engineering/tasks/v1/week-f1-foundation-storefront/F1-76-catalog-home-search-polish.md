# F1-76 · الكتالوج والرئيسية والبحث: مسافات ومحاذاة وحالات وإخفاء المؤجّل

Status: Done
Depends on: F1-45
Track: Wave 8 · Claude Code · كبيرة

## Required

**الهدف:** من جولة 45/54: (A1) شريط فاضي قبل الفوتر في الرئيسية، (A2) قيمة ISBN منفصلة عن عنوانها (نفس سبب مشكلة الحساب: `dir="ltr"` على خلية الجدول)، (A3) مسار التصنيف مقصوص من اليمين، (A8) `/books?page=2` بيقول «6 نتيجة» ويعرض «لا توجد كتب»، (A9) مسافات العناوين في صفحة المؤلف والمؤلفين والتصنيفات، (A10) كروت المؤلفين فيها كتلة تدرج فاضية، (A15) حالتا «لا توجد نتائج» و«تعذّر عرض النتائج» في البحث نص صغير من غير إعادة محاولة. قرارات Ziad/التوصية (2026-11-17): نخفي أقسام الرئيسية الباهتة (اختيار المحرر، الأكثر شعبية، اختيارات الفريق، كتاب الشهر، بطاقة اللقاءات، زر «انشر معنا»)، صفوف الفلاتر الباهتة (اللغة، نوع الغلاف، التقييم) وسطر العدادات، تبويبي «المؤلفون» و«الفعاليات» في نتائج البحث، زر «أعلمني عند التوفر»، ورابط «إعادة الإرسال» في بنر الإيميل غير المؤكد — كلها بـ `whenSoon="hide"`. متروك: الفوتر (النشرة والباقات)، تبويب «المفضلة» في شريط الموبايل، `/publish` بـ404، صفحات المحتوى الفاضية. و`/books` على 768: 3 أعمدة بدل اتنين كبار.

**بيعتمد على:** مهمة 45.

## Implemented

- Footer margin fix, ISBN in `<bdi dir="ltr">`, breadcrumb inside `CatalogIntro`, out-of-range `/books?page=N` redirects to the last valid page, token spacing, «عرض جميع الكتب» as `ButtonLink`, `AuthorAvatar` initials, search empty and error states, unfinished items hidden.

## Where

- `src/modules/catalog/components/catalog-intro.tsx` — breadcrumb
- `src/modules/catalog/url/page-range.ts` — last valid page
- `src/app/(site)/books/(list)/page.tsx` — redirect
- `src/modules/authors/components/author-avatar.tsx` — initials (+ test)
- `src/modules/catalog/components/search-empty-card.tsx` — search empty
- `e2e/catalog-polish.spec.ts` — e2e

## Acceptance

- [x] كل عيب من A1 وA2 وA3 وA8 وA9 وA10 وA15 متصلح بلقطات قبل/بعد على 360/768/1280 — evidence: Notion result 2026-11-18
- [x] مفيش عنصر «قريباً» باهت في الصفحات المذكورة، وموافقة Ziad — evidence: true at the time; see Notes

## Notes

- Changed later: at HEAD `home-soon-sections.tsx` shows editor pick and team picks with a badge (most popular still hidden).

Notion record:

**النتيجة (2026-11-18):** اتنفّذت (بانتظار كوميت Ziad). A1: السبب margin الـfooter (64px) كان بيكشف خلفية الـbody + wrappers فاضية من الأقسام المخفية. A2: ISBN في `<bdi dir="ltr">`. A3: الـbreadcrumb جوه `CatalogIntro` بنفس gutter الكتالوج. A8: `/books?page=N` بعد الأخيرة بيعمل redirect لآخر صفحة صالحة مع باقي الـparams (رفضنا «فاضي + زرار صفحة 1» لأن الـredirect بيدي URL صحيح وملوش طريق مسدود). A9: مسافات بالـtokens + «عرض جميع الكتب» بقى `ButtonLink`. A10: `AuthorAvatar` بحروف أولى (أول حرفين من أول كلمتين، من غير تشكيل ولا «ال»). A15: البحث فيه حالة فاضي وحالة خطأ بإعادة نفس الـquery. B: إخفاء غير المكتمل بـ`whenSoon="hide"` (home، فلاتر الكتالوج، صف تابات البحث كله، «أعلمني عند التوفر»، رابط إعادة إرسال البانر) من غير تغيير `features.ts`. C1: 3 أعمدة من 761 لـ1000. Gates: 1045 unit، e2e 420/0 فشل، real-API 483/0 فشل، axe نضيف (من الاختبارات الموجودة؛ السبيك الجديد مفيهوش axe). اتعدّل 7 اختبارات e2e قديمة كانت بتثبّت السلوك القديم. **متبقّي:** قلب المفضلة الباهت على كروت الكتب، وزراير «إعادة إرسال التأكيد» الباهتة في التسجيل وتأكيد الإيميل (خارج نطاق المهمة).

## Bugs

None recorded.
