# F1-48 · تشخيص وإصلاح فشلي seo.spec في الـ e2e

Status: Done
Depends on: F1-41
Track: Wave 8 · Claude Code · صغيرة

## Required

**الهدف:** قفل فشلي `seo.spec.ts:21` (canonical الرئيسية بدون سلاش) و`seo.spec.ts:97` (sitemap 5xx مع API واقف) بعد تشخيص السبب الحقيقي.

**بيعتمد على:** مهمة 41.

**اللي هيتنفذ:**

1. تشخيص الـ canonical: قراءة metadata الرئيسية و`site.ts` وتاريخ git للاختبار، وتجربة موثّقة (هل هو تغيير بيئة أم تراجع كود).
2. تنظيف `SITE_URL` المكرّر في `.env.local` (ملف محلي غير متتبّع).
3. إصلاح اختبار sitemap: يتخطّى (skip بسبب مكتوب) لما الـ API يكون متاح، مع التأكد إن سلوك «5xx مش sitemap فاضي» مغطّى باختبار وحدة.

**خارج المهمة:** أي تغيير في منطق الـ SEO نفسه قبل التشخيص وموافقة Ziad.

**المراجع:** نتيجة مهمة 41.

## Implemented

- Home canonical check accepts an optional trailing slash (Next strips it at the root); sitemap-5xx test skips with a written reason when the API is up; ƒ rule line added to `AGENTS.md`.

## Where

- `e2e/seo.spec.ts` — canonical and sitemap checks
- `src/modules/seo-site/sitemap.test.ts` — 5xx coverage
- `src/app/sitemap.xml/route.test.ts` — 5xx coverage
- `AGENTS.md` — ƒ rule

## Acceptance

- [x] الـ suite بلا فشل على الـ API الحي — evidence: Notion result 2026-11-15 (`seo.spec.ts` 12 passed, 0 failed, 3 skipped)

## Notes

- Old name (Notion): مفيش (بطاقة جديدة)
- New card (no old code).
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة (2026-11-15):** commits `020e1df` (سلوك وتوثيق) و`7c4c39a` (تنسيق فقط). **canonical الرئيسية:** السبب الجذري إن Next نفسه بيشيل السلاش من الجذر (`resolve-url.js:109`، Next 16.4.2) و`http://host` و`http://host/` نفس الـ URL لمحركات البحث، فخفّفنا الـ regex لسلاش اختياري بدل ما نحارب Next. **اختبار sitemap 5xx:** بيتخطّى بسبب مكتوب لما الـ API متاح، والتغطية سليمة في `sitemap.test.ts:101` و`route.test.ts:54`. تنظيف `SITE_URL` المكرر في `.env.local`. سطر قاعدة الـ ƒ اتضاف في `AGENTS.md`. `seo.spec.ts`: 12 ✅ و0 ❌ و3 skipped. تنسيق 5 ملفات من مهمة 46 (كانت ناقصة `format:check` في بوابتها). typecheck وlint وlint:css و956 من 956 اختبار خضر.

## Bugs

None recorded.
