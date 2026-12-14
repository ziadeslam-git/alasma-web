# F1-79 · جولة إغلاق بالـAPI المعزول: عناوين وh1 وJSON-LD وLighthouse

Status: Done
Depends on: —
Track: Wave 8 · Claude Code · كبيرة

## Required

**الهدف:** إنهاء الأسبوع الأول بتشغيل حقيقي على قاعدة FrontendDev المعزولة.

## Implemented

- Fixes from the round: duplicate titles (home, `/books`), duplicate h1 in raw `/books` HTML (skeleton), category BreadcrumbList, duplicate landmark on the category page, duplicate author `alt`.
- Guard: real-API specs refuse to start an API without a `_FrontendDev` database and empty `Smtp__*` / `Cloudinary__*`.

## Where

- `e2e/support/real-api-server.ts` — database guard, emptied SMTP/Cloudinary
- `e2e/titles.spec.ts` — title checks
- `src/app/(site)/books/(list)/loading.tsx` — skeleton without h1
- `e2e/real-seo.spec.ts` — real-API SEO checks

## Acceptance

- [x] No gate recorded; result 2026-11-18 (1055 unit, 431 e2e, 503 real-API, 0 failures) — evidence: Notion result

## Notes

Notion record:

**النتيجة (2026-11-18):** اتنفّذت. gates: 1055 unit، 431 e2e بدون API، 503 بالـAPI الحقيقي بدون فشل. اتصلح: العنوان المكرر (الهوم و`/books`)، h1 مزدوج في HTML الخام لـ`/books` (skeleton)، BreadcrumbList لصفحة القسم، landmark مكرر في صفحة القسم، alt مكرر على صور المؤلفين. اتضاف guard بيرفض تشغيل أي API من السبيكات بدون قاعدة اسمها `_FrontendDev` وبيفضّي `Smtp__*` و`Cloudinary__*`. **حادثة:** تشغيلات مهام 72–76 على الأرجح كانت على القاعدة الأساسية (مستخدمين `e2e-screens-*` و`e2e-walk-*` ممكن يكونوا اتعملوا فيها)؛ ما اتمسحش حاجة، والقرار مع Ziad. اللي اتلقّط وبقى في مهام 80 و81: خطوط (LCP موبايل 4–5.5s وCLS 0.412 على `/authors`)، زر «اشترِ الآن» معطّل تحت gate حي، favicon 404، شريط بيج حوالين صور المؤلفين 1280، target-size لروابط breadcrumb القسم، عناوين صفحات الـauth.

## Bugs

None recorded.
