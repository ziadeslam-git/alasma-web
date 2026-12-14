# F1-34 · تنظيف المزامنة واستقرار الـ e2e

Status: Done
Depends on: —
Track: Wave 7 · Codex (ضمن B1) · صغيرة

## Required

**الهدف:** تنضيف بعد مزامنة الـ OpenAPI.

**اللي هيتنفذ:**

1. مزامنة الـ OpenAPI وإعادة توليد الأنواع (commit `638db3e`).
2. إزالة `String(expiresAt)` من `auth-provider.tsx` و`auth-session.ts`، وتصحيح تعليق الـ origin في `server-client.ts` (الافتراضي `http://127.0.0.1:5198`).
3. `URL_UPDATE_TIMEOUT = 15_000` لتحققات تحديث الـ URL في الـ e2e، و`workers` = 3 محلياً في `playwright.config.ts`.

## Implemented

- OpenAPI re-synced and types regenerated; `URL_UPDATE_TIMEOUT = 15_000` for URL-update assertions; Playwright `workers: 3` locally; default origin comment `http://127.0.0.1:5198`.

## Where

- `e2e/url-timeout.ts` — shared timeout
- `playwright.config.ts` — workers
- `src/shared/lib/api/server-client.ts` — origin comment
- `src/shared/lib/api/openapi.json` — synced contract

## Acceptance

- [x] typecheck وbuild بعد المزامنة، وعدد خصائص `date-time` الـ `unknown` = 0 — evidence: Notion result (typecheck passed after sync)

## Notes

- Old name (Notion): T1b.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت. المزامنة: openapi.json +6724/-3459 سطر، وtypecheck نجح بعدها من غير أخطاء. اتأكد: `/payment-methods` و`/orders` و`/sitemap` موجودين وقيم `OrderStatus` و`PaymentStatus` مؤكدة. `PUT /orders/{id}` مولَّد بحقول nullable مطلوبة (فرق مع كلام الباك إند: المبعوت بس هو اللي بيتغيّر): طلب باك إند في F2.

## Bugs

None recorded.
