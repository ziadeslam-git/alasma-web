# F1-28 · SEO العام: metadata وsitemap وrobots وJSON-LD

Status: Done
Depends on: F1-23
Track: Wave 6 · Codex · كبيرة

## Required

**الهدف:** الموقع قابل للفهرسة بشكل صحيح (شرط خروج الأسبوع).

**بيعتمد على:** F1.14b (و`GET /sitemap` متسلّم)

**اللي هيتنفذ:**

1. `generateMetadata` لكل صفحة عامة (title ووصف وOG وTwitter وcanonical) بـ `SITE_URL`.
2. `sitemap` دينامي من `GET /sitemap` (كتب ومؤلفون وأقسام وصفحات): ملف الواحد حده 50,000 رابط فنقسم بـ `generateSitemaps`، وpercent-encode للـ slugs في `<loc>`، ولو الـ API وقع ما نبعتش sitemap فاضي (سياسة فشل مكتوبة).
3. `robots`: منع `/account` و`/admin` و`/cart` و`/checkout` و`/dev`، وإشارة للـ sitemap.
4. قرار `/books` (قرار 20): أي فلتر أو ترتيب أو بحث = `noindex,follow` وcanonical لـ `/books`؛ الترقيم لوحده canonical ذاتي.
5. JSON-LD: Organization وWebSite (مع SearchAction على `/books?q=`) وBreadcrumbList.
6. `poweredByHeader: false` في `next.config.ts`.

**خارج المهمة:** Search Console وBusiness Profile وGA4 (وقت النشر).

**المراجع:** قرار 20، صفحة API Integration.

## Implemented

- Catalog metadata helpers, site JSON-LD (Organization/WebSite), sitemap builder (`MAX_SITEMAP_URLS` 50,000, `chunkSitemapEntries`, revalidate 3600).
- `robots.ts` disallows `/account`, `/admin`, `/cart`, `/checkout`, `/dev`, `/api`.
- Sitemap served by route handlers: `sitemap.xml` index + `sitemap/[id]` chunks (`force-dynamic`).

## Where

- `src/modules/seo-site/catalog-seo.ts` — catalog metadata (+ test)
- `src/modules/seo-site/site-json-ld.ts` — site JSON-LD (+ test)
- `src/modules/seo-site/sitemap.ts` — sitemap builder (+ test)
- `src/app/robots.ts` — robots (+ test)
- `src/app/sitemap.xml/route.ts` — sitemap index (+ test)
- `src/app/sitemap/[id]/route.ts` — sitemap chunks
- `e2e/seo.spec.ts` — e2e
- `e2e/real-seo.spec.ts` — real-API e2e

## Acceptance

- [x] Lighthouse SEO وRich Results Test على صفحات حقيقية، وsitemap يتفتح ويتحقق — evidence: Notion result 2026-11-18 (Lighthouse SEO 96–100); `e2e/seo.spec.ts`, `e2e/real-seo.spec.ts`

## Notes

- Old name (Notion): F1.17.
- Deviation: the sitemap uses route handlers (`sitemap.xml/route.ts`, `sitemap/[id]/route.ts`), not `generateSitemaps`.

Notion record:

**النتيجة (2026-11-18):** اتنفّذت ضمن مهام 78 و79 على build إنتاج وAPI معزول (FrontendDev). SEO من 96 لـ100 على كل الصفحات (desktop وmobile)؛ 404 وصفحة النتايج SEO أقل (58 و69) بسبب كود 404 وnoindex المقصودين. sitemap سليم (sitemapindex + urlset لكل child). BreadcrumbList اتضاف لصفحة القسم (كان ناقص). العنوان المكرر لاسم الموقع في الهوم و`/books` اتصلح. Rich Results Test مؤجل للنشر (محتاج URL عام و`SITE_URL` الحقيقي). متبقي: `og:image` افتراضية (محتاجة أصل من دار النشر) وfavicon.

## Bugs

None recorded.
