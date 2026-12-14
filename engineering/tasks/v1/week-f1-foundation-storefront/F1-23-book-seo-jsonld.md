# F1-23 · بيانات SEO وJSON-LD والـ canonical لصفحة الكتاب

Status: Done
Depends on: F1-22
Track: Wave 6 · Codex · متوسطة

## Required

**الهدف:** صفحة الكتاب قابلة للفهرسة بشكل صحيح.

**بيعتمد على:** F1.14a

**اللي هيتنفذ:**

1. `generateMetadata` (title ووصف مقصوص وOG وTwitter وcanonical) و`SITE_URL` كمتغير بيئة على السيرفر (ثابت واحد، من غير تخمين من الـ headers).
2. JSON-LD `Book` (الاسم والمؤلفون والناشر والصورة و`offers` بالسعر والتوفر من الـ API) من غير تقييمات ولا حقول وهمية، وBreadcrumbList.
3. 404 للكتاب غير المنشور (موجود).
4. اختبارات وحدة على شكل الـ JSON-LD.

**خارج المهمة:** sitemap وrobots العامة (F1.17).

**المراجع:** قرار 20، شرط خروج الأسبوع.

## Implemented

- `buildBookMetadata` (description cap 155), `buildBookJsonLd`, `buildBookBreadcrumbJsonLd`, `mapStockStatusToAvailability`; shared `JsonLd` component and metadata helpers.

## Where

- `src/modules/books-seo/book-seo.ts` — book SEO builders
- `src/modules/books-seo/book-seo.test.ts` — tests
- `src/shared/seo/json-ld.tsx` — JSON-LD script (+ test)
- `src/shared/seo/metadata.ts` — metadata helpers (+ test)
- `src/shared/config/site.ts` — site URL and name (+ test)
- `e2e/book-seo.spec.ts` — e2e

## Acceptance

- [x] Rich Results Test صالح على كتاب حقيقي من الـ API المعزول، وrobots الصفحة index — evidence: Notion result 2026-11-17; `e2e/book-seo.spec.ts`, `e2e/real-seo.spec.ts`

## Notes

- Old name (Notion): F1.14b.

Notion record:

**النتيجة (2026-11-17):** اتقفلت بقرار مني: بلوك `Book` اتفحص في validator.schema.org بـ 0 أخطاء ولا تحذيرات (انظر مهمة 42). شرط «Rich Results Test» من Google مش ممكن على localhost (بيحتاج رابط عام)، فاتسجّل كبند نشر: فحص Google Rich Results بعد ما الدومين يبقى عام و`SITE_URL` يتضبط. العيب: أهلية Google مش مثبتة لحد الإطلاق.

## Bugs

None recorded.
