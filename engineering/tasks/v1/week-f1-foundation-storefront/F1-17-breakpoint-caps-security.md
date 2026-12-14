# F1-17 · تصحيح نقطة الانهيار والأسقف والأمان

Status: Done
Depends on: F1-16
Track: Wave 5 · Antigravity (Claude Sonnet 5.5) · متوسطة

## Required

**الهدف:** إصلاحات من مراجعة F1.11b وطبقة أمان أساسية.

**بيعتمد على:** F1.11b

**اللي هيتنفذ:**

1. نقطة انهيار الفلتر 1000px (4 ملفات CSS وspec الـ e2e).
2. أسقف الـ URL (قرار 7): `MAX_PRICE = 999,999.99` وMAX_PAGE 10,000 وslug 200 وquery 200.
3. Security headers وCSP Report-Only (من غير nonces) وHSTS وCOOP `same-origin` و`remotePatterns` لـ Cloudinary.
4. اختبار إن `/dev/*` بترجّع 404 في الإنتاج، وتنضيف تعليق `.gitignore`.

## Implemented

- Breakpoint `@media (width <= 1000px)` in catalog CSS; URL caps `MAX_QUERY_LENGTH` 200, `MAX_SLUG_LENGTH` 200, `MAX_BOOK_SLUG_LENGTH` 350, `MAX_PRICE` 999,999.99, `MAX_PAGE` 10,000.
- Security headers: CSP Report-Only, COOP same-origin, `X-Frame-Options: DENY`, HSTS `max-age=63072000` (+ includeSubDomains in prod); `poweredByHeader: false`.
- `/dev/*` routes guarded out of production.

## Where

- `src/modules/catalog/url/catalog-params.ts` — caps
- `src/shared/config/security-headers.ts` — headers (+ test)
- `next.config.ts` — headers, `poweredByHeader`
- `src/app/(dev)/dev/dev-routes.test.ts` — production guard test

## Acceptance

- [x] gates خضرا، و`/dev/*` 404 على `next start`، والـ headers ظاهرة — evidence: `dev-routes.test.ts`, `security-headers.test.ts`

## Notes

- Old name (Notion): F1.11c.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت (commit `44d77d1`، 16 ملف، 57 ملف و408 اختبار). تحقق Ziad: الفشل الأول (407 من 408 بـ timeout في site-header، و4 e2e على 1280) كان حمل جهاز ونجح بـ `--workers=2`. ثُبّت على `next start`: `/dev/*` = 404 والـ headers (CSP-Report-Only وHSTS وCOOP وX-Frame-Options). **متابعات:** `poweredByHeader: false`، وقراءة Console الـ CSP على الصفحات الحقيقية قبل Enforcing، وقرار HSTS (`max-age` و`includeSubDomains`) وقت النشر، و`X-Powered-By: Next.js` لسه ظاهر.

## Bugs

None recorded.
