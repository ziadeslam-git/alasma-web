# Conventions

The working rules of this repo, gathered from `AGENTS.md`, `CLAUDE.md` and the lint configs. They bind every change;
if this file and `AGENTS.md` / `CLAUDE.md` ever differ, those two win. Agent rules for tasks and docs are in
[`claude-skills/rules/`](claude-skills/rules/).

## Dependencies

- pnpm only (`pnpm@10.34.1`), Node `>=22 <23` (`.nvmrc` 22). Agents never install packages: stop and name the package.
- `package.json` has no data-fetching or form library: HTTP goes through the `openapi-fetch` clients in
  `src/shared/lib/api`; dashboard forms use `useAdminForm` and `src/shared/ui/admin/form/validation.ts`; other forms
  validate in their module (`orders/schemas`, `publishing/schemas`, `auth-screens/validation.ts`).
- Next.js 16.4.6 has breaking changes: read the guide in `node_modules/next/dist/docs/` before writing code that uses
  a Next API.

## Layer boundaries

- `app → modules → shared`. `src/shared` imports nothing from `src/modules` or `src/app`; a module never imports
  `src/app` (ESLint `import/no-restricted-paths`).
- A module imports another module only through its `index.ts`. `src/app` imports modules only through `index.ts`,
  plus the one approved entry `@/modules/checkout/observer` (ESLint `no-restricted-imports`).
- A new module is created only in the task that builds it and is added to `moduleNames` in `eslint.config.mjs`.
- `src/app` is routing and page assembly only; `page.tsx` stays thin.
- `design/` is read-only. Never edit, move, delete or import from it.

## Types and API

- TypeScript `strict` + `noUncheckedIndexedAccess`. No `any`; a justified disable comment is the only exception.
- Never hand-write an API shape: use `paths` / `components` from `schema.d.ts` (`@/shared/lib/api`). Never edit
  `openapi.json` or `schema.d.ts`; refresh them with `pnpm api:sync` (`api:types`), checked by `pnpm api:check`.
- Feature code gets its browser client from `getApiClient()` of `@/modules/auth`. Server fetches use
  `createServerClient()` with `nextFetch({ revalidate, tags })`; a new cache tag goes into
  `src/shared/lib/revalidation/storefront-tags.ts`.
- Any 2xx is success. Show errors with `getApiErrorMessage(error)`; the Arabic text of a new backend `code` goes in
  `ar.json` `apiErrors`, never in code.
- The UI never computes a price, discount, shipping fee or total; it shows the API values. Numbers and dates go through
  the Latin-digit helpers in `src/shared/lib/format`.
- Hiding a button is not security; the API checks permissions.

## Errors and rendering

- Detail routes (ISR): no route-level `loading.tsx`; await the main data in the page; `generateStaticParams()`
  returns `[]` plus `revalidate`; API 404 or 400 → `notFound()`; 5xx or network → throw (`error.tsx`); validate the
  slug or key before any API call with a named limit (book 350, author 200, category 200, page key 50 of `a-z`, `0-9`,
  `-`); secondary sections in `Suspense`; one fetch tag per entity family, never per slug.
- Public store pages are static or ISR, except listings that read `searchParams` (`/books`, `/authors`,
  `/categories/[slug]`), which render per request while their fetches stay cached.
- `(account)` and `(admin)` layouts are `force-dynamic` and noindex.

## State and session

- The access token lives only in the session store (`modules/auth/session/session-store.ts`): never in web storage, a
  cookie, the URL, a log or React state. Get a token only through `ensureFreshSession()`; never write a second refresh
  path or retry a failed refresh in a loop.
- No `localStorage` / `sessionStorage` (ESLint). The one exception is `checkout/provider/attempt-storage.ts` for the
  checkout attempt record.
- Table and filter state lives in the URL (`useTableUrlState`, module `url/` helpers). Every user-facing path is in
  `src/shared/config/routes.ts`; its helpers encode Arabic slugs.

## Client boundary

- A file that uses a React hook, `createContext` or an inline event handler starts with `'use client'`
  (`scripts/check-use-client.mjs`, part of `pnpm lint`). Put it only on the file that needs it; keep presentational
  components as Server Components.
- `Modal` and `Drawer` are client components: keep their open state in a small client wrapper. Never write a third
  dialog; extend `OverlayDialog`.
- `SiteShell` owns the only `<main>`; pages inside it render none.

## Naming and style

- Files kebab-case (ESLint `check-file`). Components and types PascalCase; hooks `useXxx`; boolean variables prefixed
  `is`, `has`, `should`, `can`, `will` or `did`.
- One main component per file, about 200 lines at most. Early returns and guard clauses. Comments explain why.
- No magic strings: routes in `routes.ts`, permissions as constants that match the backend, feature keys in
  `features.ts`.
- No Arabic text in code or components (ESLint): it lives in `src/i18n/messages/ar.json`, written with the
  file-editing tool; `ar.test.ts` stays green.
- No hex colours outside the token files (ESLint + Stylelint). CSS Modules with tokens only, logical properties only,
  no `!important`, breakpoint literals only `760px` and `1000px`.
- `dangerouslySetInnerHTML` only in `src/modules/pages/components/cms-html.tsx` (sanitized CMS HTML) and
  `src/shared/seo/json-ld.tsx` (escaped JSON-LD).
- Prettier: `semi`, `singleQuote`, `trailingComma: all`, `printWidth: 100`. EditorConfig: UTF-8, LF, 2 spaces, final
  newline.
- Every feature the frames show but V1 lacks is one entry in `features.ts` rendered through `FeatureGate` (see
  [design-system](design-system/README.md#the-soon-rule)). Never build on MSW.

## Process

- Do only the current task; anything else goes under "Observed but not changed".
- Agents never `git add`, `commit`, `push`, `stash`, `reset`, `checkout`, `restore` or `clean`; the owner commits
  (Conventional Commits). No secrets in code or Git (`.env.local` only); never a secret in a `NEXT_PUBLIC_` variable.
- Agents never run `E2E_REAL_API` specs, start the API, edit `next.config.ts` (unless the task says so) or stop the
  dev server on port 3000.
- Every number, status code or header in a report comes from a command that was run; otherwise "not run".
- Report sections: A files changed, B decisions and trade-offs, C commands run and results, D commands the owner must
  run with the result that means success, E deviations and changed assertions, F open questions and
  Notion-versus-repo differences, G backend requests.
- Shared files (`ar.json`, `features.ts`, `routes.ts`, their tests, `AGENTS.md`, `dev-routes.test.ts`, `proxy.ts`,
  `segment-guard.ts`, `package.json`, other modules' `index.ts`) are edited only by the coordinator in umbrella tasks.

## Definition of done

- [ ] Every acceptance criterion of the task file is met.
- [ ] Visual work: pixel diff of frame vs page at 390 and 1280, region by region; only missing API data and
      unavailable images differ, each named.
- [ ] Tests written next to the code; e2e updated when a flow changed ([testing](testing.md)).
- [ ] `features.ts`, `routes.ts` and `ar.json` updated where the task touches them.
- [ ] Task file, task index and docs updated in the same change ([tasks](tasks/README.md)).
- [ ] The gates pass, in CI order (any gate not run is named in the report):

```bash
pnpm api:check
pnpm typecheck
pnpm lint
pnpm lint:css
pnpm format:check
pnpm test
pnpm build
pnpm test:e2e   # owner or Claude Code; CI runs it as its own job
```
