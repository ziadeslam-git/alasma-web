# API contract - alasma-web

The frontend has no database. Its data model is the backend contract.

- `src/shared/lib/api/openapi.json` is a committed copy of `../AlAsmaPro/docs/openapi.json`.
- `src/shared/lib/api/schema.d.ts` is generated from it. Never edit either by hand.
- `pnpm api:sync` copies the contract from the sibling backend folder, `pnpm api:types` regenerates the types,
  `pnpm api:check` (CI) fails when `schema.d.ts` is stale.

## Rules for any task

1. Build only on backend that is delivered and tested. If the endpoint or field is not in `openapi.json`, the
   feature stays `soon` and the task is Blocked on its backend pair.
2. Never type an API shape by hand: import `paths` and `components` from `schema.d.ts`.
3. Server Components use `createServerClient()` with `nextFetch({ revalidate, tags })`; Client Components get their
   client from `getApiClient()` of `@/modules/auth`. A new cache tag goes into
   `src/shared/lib/revalidation/storefront-tags.ts`.
4. A new backend error `code` gets its Arabic text in `src/i18n/messages/ar.json` (`apiErrors`).
5. MSW handlers exist only for endpoints the backend really has, in tests only.

## Data model

For entities and how they relate, read the backend's `engineering/database.md` (AlAsmaPro). The frontend sees
them only as the DTOs in `openapi.json`.

## Contract state on 2026-12-14

The committed `openapi.json` differs from the backend's `docs/openapi.json` on master. Known fields present in the
backend but not yet here: `BookReviewsDto.ratingDistribution` (star breakdown). Run `pnpm api:sync` in the task that
uses them.
