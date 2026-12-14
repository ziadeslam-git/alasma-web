# F3-38 · الأمان والأداء وإمكانية الوصول والـ SEO النهائي

Status: Done Depends on: — Track: ⚪ J · جاهزية الإطلاق

## Required

**المنفّذ والحجم (Notion):** Claude Code · كبيرة

**الهدف:** جولة أخيرة قبل النشر.

**المعالجة:**

1. أمان: فحص إن مفيش token/صلاحيات في storage، CSP وheaders، `noindex` على كل `/admin`، فحص `dangerouslySetInnerHTML`، فحص إن الروابط الموقّعة ما بتتسجلش، كلمة مرور DB الحقيقية موجودة في تاريخ git ← Ziad يغيّرها.
2. أداء: حجم bundle الأدمن (lazy per route)، تأخير الرسوم، عدد الطلبات للداشبورد.
3. وصول: axe على كل الشاشات، تنقل بالكيبورد، تباين، RTL.
4. SEO العام (مش الأدمن): Sitemap، robots (استبعاد `/admin`).

**الاختبارات:** تقرير بأرقام قبل/بعد.

## Implemented

- `/cart` و`/checkout` و`/account` بـ `dynamic = 'force-dynamic'` فبقوا `no-store` بدل `s-maxage`.
- headers أمان من `buildSecurityHeaders()` (CSP لسه `Content-Security-Policy-Report-Only`).
- `robots.ts` بيستبعد `/admin`، والأدمن noindex من الـ layout.

## Where

- `src/app/(site)/cart/page.tsx` · `src/app/(site)/checkout/layout.tsx` · `src/app/(account)/layout.tsx` — `force-dynamic`
- `src/shared/config/security-headers.ts` · `next.config.ts` (`headers()`)
- `src/app/robots.ts`
- `src/shared/config/security-headers.test.ts` · `src/app/robots.test.ts` — الاختبارات

## Acceptance

- [x] storage وinnerHTML وnoindex وrobots سليمين — evidence: Notion (2026-12-06)، `robots.test.ts`
- [x] تقرير بأرقام قبل/بعد — evidence: Notion (JS على 390: الرئيسية 235KB، `/admin` 250KB)
- [ ] CSP enforce — لسه Report-Only (قرار Ziad)
- [ ] عدد طلبات الداشبورد — ما اتقاسش (محتاج API ودخول)

## Notes

**النتيجة (2026-12-06):** إصلاح واحد: `/account` و`/cart` و`/checkout` كانوا بيتبعتوا بـ `s-maxage=31536000`، وبقوا `no-store`. storage وinnerHTML وnoindex وrobots سليمين، و`/dev` = 404. JS على 390 (gzip): الرئيسية 235KB، بوابة `/admin` 250KB. test 2203 passed، e2e 961 passed / 443 skipped / 0 failed (فيه axe). **مفتوح:** CSP لسه Report-Only (قرار Ziad)، عدد طلبات الداشبورد ما اتقاسش (محتاج API ودخول)، وتغيير كلمة مرور DB القديمة عند Ziad.

## Bugs

None recorded.
