# F1-5 · أنواع الـ API والعميل

Status: Done
Depends on: F1-2
Track: Wave 1 · Claude Code · متوسطة

## Required

**الهدف:** كل نداء API typed ومتحقق منه من الـ OpenAPI.

**بيعتمد على:** F1.2

**اللي هيتنفذ:**

1. أوامر `pnpm api:sync` (نسخ `docs/openapi.json` من ريبو الباك إند) و`api:types` (`openapi-typescript`) و`api:check`.
2. عميل `openapi-fetch` للسيرفر وللمتصفح (`server-client.ts` و`browser-client.ts`) وMiddleware.
3. `ApiError` وخريطة `code` إلى رسالة عربية (`error-message.ts` و`parse-error.ts`).

## Implemented

- `api:sync` copies the backend `docs/openapi.json`; `api:types` generates `schema.d.ts`; `api:check` fails when they differ.
- Typed `openapi-fetch` clients: server client and browser client (credentials, refresh on 401), `ApiError`, `parseError`, `throwIfError`, one code → Arabic message map, `nextFetch` options, `defaultApiOrigin` (`http://127.0.0.1:5198`).

## Where

- `scripts/api-sync.mjs` — copy OpenAPI from the backend repo
- `scripts/api-check.mjs` — schema drift check
- `src/shared/lib/api/openapi.json` — synced contract
- `src/shared/lib/api/schema.d.ts` — generated types
- `src/shared/lib/api/server-client.ts` — server client
- `src/shared/lib/api/browser-client.ts` — browser client
- `src/shared/lib/api/api-error.ts` — error type
- `src/shared/lib/api/parse-error.ts` — error parsing
- `src/shared/lib/api/error-message.ts` — code → Arabic map
- `src/shared/lib/api/throw-if-error.ts` — helper
- `src/shared/lib/api/next-options.ts` — `nextFetch`
- `src/shared/lib/api/api-origin.ts` — default origin
- `src/shared/lib/api/typed-calls.test.ts` — typed call tests (+ `server-client`, `browser-client`, `browser-client-refresh`, `parse-error`, `error-message`, `api-origin` tests)

## Acceptance

- [x] `api:check` بيأكد إن `schema.d.ts` مطابق للـ `openapi.json` — evidence: `scripts/api-check.mjs`

## Notes

- Old name (Notion): F1.5.
- `nextFetch` had no effect until it was fixed later (found by F1-65, policy in F1-68); `next-options.ts` now honours per-call `next`.
- Commit hashes quoted below are not in the local clone (shallow, 3 commits, HEAD `3410f14`), so they were not checked.

Notion record:

**النتيجة:** اتنفذت. المزامنات: `228ccc9` (قبل F1.13a: `AuthorOptionDto` و`/authors/options`) و`638db3e` (بعد Week 3: sitemap وpayment-methods والطلبات وقيم الحالات). بعد الأخيرة عدد خصائص `date-time` اللي لسه `unknown` = 0. أي مسار مش في الـ OpenAPI بيرجّع 401 للزائر (سياسة deny-by-default)، فكل مسار جديد يتأكد منه.

## Bugs

None recorded.
