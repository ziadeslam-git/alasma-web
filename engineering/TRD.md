# TRD · alasma-web (technical requirements and decisions)

How the web app is built and why. Every decision lives in the table at the end, with its status. Binding rule text
stays in `AGENTS.md` and `CLAUDE.md`; this file records the requirement, where the code enforces it and the decision
behind it. Sources: Notion Frontend Architecture, API Integration, Overview & Decisions and the week pages, checked
against the code at commit `3410f14`; contract, cache tags and the cart badge refreshed at `a693eae`.

## Stack

| Piece          | Version (`package.json`)                                                                                        | Note                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Node / pnpm    | `>=22 <23` / `pnpm@10.34.1`                                                                                     | `.nvmrc` = 22                                                 |
| Next.js        | `^16.4.6`                                                                                                       | App Router; read `node_modules/next/dist/docs/` before coding |
| React          | `^19.3.1`                                                                                                       | Server Components by default                                  |
| TypeScript     | `^5.9.3`                                                                                                        | `strict`, `noUncheckedIndexedAccess`                          |
| API client     | `openapi-fetch ^0.17.0`, `openapi-typescript ^7.13.0`                                                           | types generated from `openapi.json`                           |
| HTML sanitizer | `sanitize-html ^2.18.1`                                                                                         | second pass on CMS HTML (`cms-html.tsx`)                      |
| Styling        | CSS Modules + design tokens                                                                                     | no CSS framework                                              |
| Lint           | ESLint 9 (`eslint-config-next`, `eslint-plugin-check-file`), Stylelint 17 (`stylelint-use-logical`), Prettier 3 |                                                               |
| Unit tests     | Vitest 5, Testing Library, `vitest-axe`, jsdom 26, MSW 3                                                        | offline                                                       |
| E2E            | Playwright 1.64 + `@axe-core/playwright`                                                                        | Chromium only                                                 |

No TanStack Query and no React Hook Form + Zod: the Notion Overview proposed them, the code does not use them (client
data is loaded through each module's `api/` and `hooks/`, admin forms through `src/shared/ui/admin/form`).

## Rendering and route groups

| Group           | Paths                                                                                                                                      | Rendering                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| `(site)`        | `/`, `/books`, `/books/[slug]`, `/authors…`, `/categories…`, `/library`, `/bestsellers`, `/offers`, `/events…`, `/publish`, `/pages/[key]` | Server Components + ISR                          |
| `(site)` client | `/cart` (`force-dynamic`), `/checkout…` (layout `force-dynamic`)                                                                           | Client                                           |
| `(auth)`        | login, register, forgot, reset, confirm-email, confirm-email-change, newsletter/unsubscribe                                                | Client forms                                     |
| `(account)`     | `/account/*`                                                                                                                               | Layout `force-dynamic`, `noindex`, `RequireAuth` |
| `(admin)/admin` | `/admin/*`, catch-all `[...slug]` → admin not-found                                                                                        | Layout `force-dynamic`, `noindex`, `AdminGate`   |
| `(dev)`         | `/dev/*`                                                                                                                                   | Development only, 404 in production              |

- `revalidate` per page: `/` 300, `/books/[slug]` 600, `/authors/[slug]` 300, `/categories` 300, `/events/[slug]` 300,
  `/offers` 300, `/bestsellers` 3600, `/publish` 3600, `/pages/[key]` 3600.
- Listing pages that read `searchParams` (`/books`, `/authors`, `/categories/[slug]`) render per request; their fetches
  stay cached through `nextFetch`.
- Detail-route recipe (ISR): no route-level `loading.tsx`; await the main data in the page so `notFound()` is decided
  before the response starts; `generateStaticParams() { return []; }` + `revalidate`; API 404 or 400 → `notFound()`,
  5xx or network → throw (`error.tsx`); slug validated before any API call (book 350, author 200, category 200, page
  key 50 with `a-z 0-9 -`); secondary sections in `Suspense`; one fetch tag per entity family.
- `src/proxy.ts` matches `/books/:slug`, `/authors/:slug`, `/categories/:slug`, `/events/:slug`, `/pages/:key` and
  rewrites a malformed segment to `/invalid-segment` with status 404, `no-store` and `x-robots-tag: noindex`.

## Data fetching

| Client                       | File                                       | Use                                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `createServerClient()`       | `src/shared/lib/api/server-client.ts`      | Server Components and ISR: absolute `API_ORIGIN` (default `http://127.0.0.1:5198`), no cookies, no auth; caching per call with `nextFetch({ revalidate, tags })`; `throwIfError(result)` |
| `createBrowserClient(hooks)` | `src/shared/lib/api/browser-client.ts`     | Client Components: same origin, cookies included, `Authorization: Bearer` from memory, every failure thrown as `ApiError`, one refresh and one retry on a 401 outside the auth routes    |
| `createAdminClient(hooks)`   | `src/shared/lib/api/admin/admin-client.ts` | Every `/api/v1/admin/*` call: the browser client + `X-Correlation-Id`                                                                                                                    |
| `getApiClient()`             | `src/modules/auth/api/auth-client.ts`      | How feature code gets the browser client (auth hooks wired in)                                                                                                                           |

- The schema paths already start with `/api/v1`; the base URL is the origin.
- Cache tags: `books`, `books:featured`, `books:new-arrivals`, `books:best-sellers`, `books:discounted`, `categories`,
  `authors`, `authors:options`, `publishers`, `sitemap`, `reviews`, `bundles`, `events`, `packages`, `pages`,
  `banners`, `quotes`, `highlights` (`src/shared/lib/revalidation/storefront-tags.ts`). Feature flags: tag `feature-flags`, 60 s.
- Successful non-GET write → the browser client's `storefrontRefresh` middleware (`src/modules/auth/api/storefront-refresh.ts`)
  posts `{ resource }` to `POST /revalidate` (`src/app/revalidate/route.ts`) with the caller's bearer;
  the route asks `GET /me`, requires a staff role, and expires the tags of the written resource at once. A new tag
  must be added to `storefront-tags.ts`.
- Errors: `ApiError` carries status, type, title, detail, `code`, traceId, field `errors` and `retryAfterSeconds`.
  Users see `getApiErrorMessage(error)` from `ar.json` → `apiErrors` (`codes`, `adminCodes`, then status, kind and
  generic fallbacks). 429 reads `Retry-After`, no retry loop. `transient_conflict` (409 + `Retry-After: 1`) was not
  applied by the API, so one retry is safe.
- Headers: `Idempotency-Key` on `POST /orders`; `rowVersion` on admin edits of books and settings (409/412 →
  ConflictDialog). Protected HTML (invoice, receipt, shipping label, reports) is fetched with the bearer and opened as a
  Blob URL in a new tab (`src/shared/lib/open-protected-document.ts`).

## Auth and session

- Access token (5 minutes) lives ONLY in the module store `src/modules/auth/session/session-store.ts`: never web
  storage, a cookie, the URL, a log or React state.
- Refresh token: HttpOnly cookie `alasma_rt`, Path `/api/v1/auth`, SameSite=Lax, 7 days, owned by the API. The Next
  server never sees it, so Server Components treat everyone as anonymous and private pages are client-rendered.
- Hint cookie `alasma_has_session=1` (front end, SameSite=Lax, 7 days, Secure on https): the bootstrap refresh runs
  only when it exists.
- `ensureFreshSession()` is the only way to a token: one in-flight refresh per tab, serialised across tabs with the
  Web Lock `alasma-auth-refresh`, result shared on the BroadcastChannel `alasma-auth`. A refresh that failed for network
  or server reasons is not repeated for `REFRESH_RETRY_PAUSE_MS` = 30 000 ms. Reason (Spike F1.1): 5 parallel
  refreshes = one wins, the rest get 401 `auth_refresh_invalid` and the session dies.
- `<AuthProvider>` is mounted once in the root layout; `useAuth()` gives `{ status, user, login, logout }`.
- Refresh and logout need an allowed `Origin`; in development only `http://localhost:3000`.
- Exception: `sessionStorage` only in `src/modules/checkout/provider/attempt-storage.ts`, holding
  `{ key, fingerprintHash, createdAt }` for `ATTEMPT_TTL_MS` = 30 minutes. Never a token or personal data.

## API contract

The frontend has no database. Its data model is the backend contract (see [ERD.md](ERD.md)).

- `src/shared/lib/api/openapi.json` is a committed byte copy of `../AlAsmaPro/docs/openapi.json`;
  `src/shared/lib/api/schema.d.ts` is generated from it. Never edit either by hand (Prettier and ESLint ignore both).
- `pnpm api:sync` (`scripts/api-sync.mjs`) copies the contract from the sibling backend folder and fails when it is
  missing. `pnpm api:types` regenerates `schema.d.ts`. `pnpm api:check` (`scripts/api-check.mjs`, first CI step)
  regenerates into a temp folder and fails when the committed `schema.d.ts` differs.
- CI never needs the backend folder (FE-ADR-7).
- Workflow for a task that needs new API: the backend task delivers endpoint + `openapi.json` + tests first; then the
  frontend task runs `pnpm api:sync`, `pnpm api:types`, wires the feature, and flips its `features.ts` entry.
- Never type an API shape by hand: import `paths` / `components` from `@/shared/lib/api`.
- Until a field or endpoint is in the committed `openapi.json`, the feature stays `soon` and the task is Blocked.
- A new backend error `code` gets its Arabic text in `ar.json` → `apiErrors`.
- `src/test/contract/` feeds the backend's real samples (`src/test/fixtures/api-samples/`, read-only) through the
  real code and checks each sample against its response schema in `openapi.json`.
- Contract state at `a693eae`: 221 paths, 348 schemas. `ratingDistribution`, `discountEndsAt`, `HighlightsDto`,
  `BookQuoteDto`, the dashboard month figures and `expectedDeliveryDate` are in the committed copy and used (see
  [ERD.md](ERD.md)). `AdminOrderCountsDto` (`/admin/orders/counts`) is in the copy, but no code uses it yet.

## Feature gating

- `src/shared/config/features.ts`: every design element not in V1 is registered once as `live`, `soon` or `hidden`.
- Render through `FeatureGate` (`src/shared/ui/soon/soon.tsx`): `live` renders, `soon` renders the children inert
  (`inert`, `aria-disabled`) with the «قريباً» badge (or nothing with `whenSoon="hide"`), `hidden` renders the fallback.
- Backend flags (`GET /feature-flags/enabled`, cached 60 s) combine with the local state through
  `BACKEND_TO_FRONTEND_FEATURE_KEYS` in `src/shared/config/feature-flags/feature-flags.ts`: a feature is usable only
  when it is locally `live` and its backend flag is on.
- Dashboard: `RequirePermission`, `useCan()`, nav items with `permission` and `flag` (`nav-config.ts`). A flagged-off
  item is hidden from an Admin and dimmed for the owner. A 403 refetches `/me`.
- Paths only from `src/shared/config/routes.ts` (helpers encode Arabic slugs).

## Design frames

- `design/*.dc.html` (76 boards) with `design/site.css`, `account.css`, `admin.css`, `mobile.css` are the final design
  and the source code of every screen. Read-only (`design/SHA256SUMS`); never edited, moved or imported; ignored by
  ESLint, Prettier, Stylelint and TypeScript.
- Ported, not redesigned: copy markup structure and CSS values region by region into CSS Modules and TSX, then wire
  data, routing, state and handlers. Only missing API data and unavailable images may differ (named under Deviations).
- Owner decisions outrank the frames: cream store background `--bg` (not `--pg`); a book cover fills its card.
- Verification: pixel diff of frame vs built page, same data, at 390 and 1280, region by region.
- Details: [design-system/README.md](design-system/README.md).

## RTL and i18n

- `<html lang="ar" dir="rtl">`, `globals.css` sets `direction: rtl`. Logical properties only (`csstools/use-logical`).
- Every Arabic string in `src/i18n/messages/ar.json` (ESLint blocks Arabic literals in code; `ar.test.ts` guards the
  file). No `[locale]` segment and no next-intl: English is out of V1 (FE-ADR-5).
- Numbers and money through `src/shared/lib/format` (Latin digits; invalid money shows «—»).
- Arabic slugs: decoded on read, encoded by the `routes.ts` helpers, in the sitemap and canonical URLs.

## SEO

`generateMetadata` per public page; JSON-LD through `src/shared/seo/json-ld.tsx` (escapes `<`, `>`, `&`, U+2028,
U+2029): Organization + WebSite (home), Book/Product, BreadcrumbList, Person, Event. `src/app/sitemap.xml` and
`src/app/sitemap/[id]` are dynamic from `GET /sitemap`; `src/app/robots.ts`. Private groups are `noindex`.

## Security

- Security headers from `src/shared/config/security-headers.ts`: CSP as Report-Only (no nonces, so ISR keeps working),
  HSTS. `poweredByHeader: false`.
- `dangerouslySetInnerHTML` only in `src/modules/pages/components/cms-html.tsx` (CMS HTML sanitized by the API, then
  again with `sanitize-html`) and `src/shared/seo/json-ld.tsx`.
- Images: `next/image` from `res.cloudinary.com/<cloud>` (`src/shared/config/cloudinary.ts`), dev-only hosts from
  `dev-image-hosts.ts`. No secret in a `NEXT_PUBLIC_` variable; `.env.local` only.

## Quality gates and CI

`.github/workflows/ci.yml`, job `verify` (Node 22, `pnpm install --frozen-lockfile`): `pnpm api:check`, `typecheck`,
`lint` (ESLint `--max-warnings 0` + `scripts/check-use-client.mjs`), `lint:css`, `format:check`, `test`, `build`. Job
`e2e` (needs `verify`): Playwright Chromium, uploads the report on failure. See [testing.md](testing.md).

## Non-functional requirements

| ID (SRS §5)    | Requirement                                                 | How the web app meets it                                                                                                                |
| -------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-UX-01      | Responsive, mobile first                                    | Breakpoints literal `760px` / `1000px` (FE-ADR-9); e2e runs every spec at 360, 768 and 1280 (`playwright.config.ts`)                    |
| NFR-UX-02      | Arabic and English, RTL and LTR                             | Arabic RTL only in V1; English is out of V1 (FE-ADR-5, B11 in [BRD.md](BRD.md))                                                         |
| NFR-UX-03      | Colours and type through design tokens, no literals         | `src/styles/tokens*.css`; ESLint blocks hex literals in code, Stylelint blocks hex in CSS Modules                                       |
| NFR-UX-04      | Basic accessibility and contrast                            | `vitest-axe` in component tests and `@axe-core/playwright` in e2e ([testing.md](testing.md)); touch targets 44px where the frame allows |
| NFR-UX-05      | Light loading screen that respects `prefers-reduced-motion` | `src/shared/layout/splash-overlay/` does not show under reduced motion; no route-level `loading.tsx` on detail routes (D-ISR)           |
| NFR-SEO-01     | Metadata per page, sitemap, clean URLs                      | `generateMetadata`, dynamic sitemap from `GET /sitemap`, `robots.ts`, Arabic slugs through `routes.ts` (see SEO above)                  |
| NFR-SEO-02     | JSON-LD for books                                           | `src/shared/seo/json-ld.tsx`: Book/Product, plus Organization, WebSite, BreadcrumbList, Person, Event                                   |
| NFR-SEC-02     | HTTPS, security headers                                     | `security-headers.ts`: HSTS, `X-Frame-Options: DENY`, `nosniff`, Permissions-Policy, CSP Report-Only (D-CSP)                            |
| NFR-SEC-05     | Customers see only their own data                           | Enforced by the API; the UI hides by `/me` for display only and refetches `/me` on 403                                                  |
| NFR-PRF-01     | Pagination on every list                                    | Public page size ≤ 48 (FR-SRC-04, clamped in `catalog-href.ts`), admin ≤ 100                                                            |
| Images         | Light pages                                                 | `next/image` from Cloudinary, AVIF then WebP (`next.config.ts`); self-hosted woff2 fonts (D-FONTS)                                      |
| Response times | NFR-PRF-05 (targets set when measured)                      | Not measured in this repo                                                                                                               |

## Deployment

- Frontend on Vercel (trial, no Pro), API (.NET 10 + SQL Server) on MonsterASP.NET, images on Cloudinary.
- Env vars, set for build AND start: `SITE_URL`, `API_ORIGIN`. No `NEXT_PUBLIC_API_URL`: the browser always calls
  `/api/v1` on the site origin.
- `next.config.ts` rewrites `/api/v1/*` to `API_ORIGIN` (ADR-18) in development (default origin) and in production only
  when `API_ORIGIN` is set at build time; otherwise `next start` answers 404 for `/api/v1/*`.
- The API needs `Cors__AllowedOrigins__0` = `SITE_URL`, `AppLinks__FrontendBaseUrl`, `RefreshCookie__SameSite=Lax`,
  `RefreshCookie__Secure=true`, `ForwardedHeaders__KnownProxies__0` (else all visitors share one rate limit).
- Owner checklist: `docs/deployment.md`; real-API runbook: `docs/real-api-runbook.md`.
- Ports: 3000 `pnpm dev`, 3100 e2e production build, 3101 e2e `next dev`; API 5198 main (never used by e2e), 5391
  spawn port of a real-API spec.
- Still open (V1 Closing C-4): domain not bought → Vercel domain → `SITE_URL` → CORS → sitemap/robots.
- Not verified on the live hosts (check in T009): receipts (5MB) and manuscripts (25MB) pass through the Vercel
  rewrite; the API's background jobs (order expiry, e-mail queue) keep running when the host idles the process.

## Decisions

| ID         | Decision                                                                                                                        | Status                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| FE-ADR-1   | One Next app with `(site)`, `(account)`, `(admin)`; split by route groups and dynamic import                                    | Accepted                                      |
| FE-ADR-2   | Private and admin pages client-rendered: the refresh cookie never reaches the Next server (ADR-18)                              | Accepted                                      |
| FE-ADR-3   | CSS Modules + tokens instead of Tailwind                                                                                        | Accepted                                      |
| FE-ADR-4   | API types generated from `openapi.json`; no hand-written types                                                                  | Accepted                                      |
| FE-ADR-5   | No `[locale]` and no next-intl while English is out of V1; groups move under `[locale]` if it comes                             | Accepted                                      |
| FE-ADR-6   | Codex has no internet and cannot run `pnpm test`/`build` (spawn EPERM); Claude Code or Ziad run them                            | Superseded: Codex is not used (2026-12-14)    |
| FE-ADR-7   | Committed copy of `openapi.json` in the repo, synced by `pnpm api:sync`                                                         | Accepted                                      |
| FE-ADR-8   | The Soon rule (`features.ts`) and the sequencing rule (build only on delivered backend; MSW tests only)                         | Accepted                                      |
| FE-ADR-9   | `tokens.css` byte copy; extra site values in `tokens-site.css` (only hex files with it); breakpoints literal `760px` / `1000px` | Accepted                                      |
| ADR-18     | Same-origin `/api/v1` through rewrites so the Lax refresh cookie works (mode A of Spike F1.1)                                   | Accepted                                      |
| D-AUTH     | Single-flight refresh with Web Locks + BroadcastChannel; no retry loop                                                          | Accepted                                      |
| D-IDEM     | Purchase attempt record in `sessionStorage` (one file, 30 min), replaces "key in memory only" (2026-11-03)                      | Accepted                                      |
| D-ISR      | Detail-route recipe without `loading.tsx` (prevents soft 404); one tag per entity family                                        | Accepted                                      |
| D-GUARD    | `proxy.ts` + `segment-guard.ts` rewrite malformed slugs to `/invalid-segment` (Arabic 404 with h1)                              | Accepted                                      |
| D-CSP      | CSP Report-Only until the console on real pages is read, then enforcing                                                         | Open (HSTS max-age waits on the final domain) |
| D-CMS      | CMS HTML sanitized by the API, sanitized again in `cms-html.tsx`                                                                | Accepted                                      |
| D-FRAMES   | Frames are code to port (CLAUDE.md), superseding the Design → Code page's "rebuild, do not copy HTML"                           | Accepted                                      |
| D-OWNER    | Owner decisions outrank frames: cream `--bg`, cover fills the card                                                              | Accepted                                      |
| D-FONTS    | Self-hosted woff2 with `next/font/local`, max weight 700; never Google Fonts                                                    | Accepted                                      |
| D-CHECKOUT | Task 12: `src/modules/checkout/observer.ts` is a second public entry, imported only by the root layout                          | Accepted                                      |
| D-REVAL    | Admin writes expire storefront tags through `POST /revalidate` (caller's bearer, staff role)                                    | Accepted                                      |
| D-ADMIN    | Dashboard data: backend cache 60 s + manual refresh, no polling                                                                 | Accepted                                      |
| D-PRINT    | Invoice, receipt, label and reports: fetch with bearer, open as Blob URL                                                        | Accepted                                      |
| D-CART     | MiniCart and the header badge show the number of books (sum of line quantities); `CartDto.itemsCount`/`totalQuantity` unused    | Accepted (review in V1 Closing F-A5)          |
| D-HOST     | Frontend on Vercel, API on MonsterASP.NET                                                                                       | Accepted                                      |

## Sources

- History only (archived, not needed to work): Notion Frontend Overview & Decisions, Frontend Architecture & Folder Structure & Coding Standards, API Integration,
  the Week F1–F3 pages, V1 Closing Plan, SRS (§5 NFR, FR-SRC-04). Content transferred, no links.
- Repo: `package.json`, `next.config.ts`, `src/shared/config/*`, `src/shared/lib/api/*`,
  `src/shared/lib/revalidation/storefront-tags.ts`, `src/modules/auth/session/*`, `playwright.config.ts`,
  `.github/workflows/ci.yml`, [`docs/deployment.md`](../docs/deployment.md),
  [`docs/real-api-runbook.md`](../docs/real-api-runbook.md).

## Deployment on MonsterASP

Decided by the owner on 2027-01-01 (T085): Git deploy, type "Node.js SSR app", on Windows/IIS. Their server runs
`npm install` and `npm run build`, then starts `next start`. `package-lock.json` exists only for that server: after a
change to `dependencies` in `package.json`, regenerate it so it matches `pnpm-lock.yaml`. The panel variables reach the running app but not the build (measured on the first deploy),
so the public addresses live in `deploy/monsterasp.env`; `scripts/load-deploy-env.mjs` applies it only when the build
is run by npm outside CI. Changing the API address means editing that file and running "Build & publish" again.
