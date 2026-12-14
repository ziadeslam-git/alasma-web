# Architecture

The web app of دار الأسماء (Al-Asma): one Next.js App Router app with a public storefront, a customer area and an
admin dashboard, Arabic and RTL first. It holds no data of its own; every read and write goes to the AlAsmaPro API
over `/api/v1/*` (separate repo, HTTP only, no shared code).

## File structure

```text
alasma-web/
├── AGENTS.md, CLAUDE.md          # Binding repo rules (read first)
├── package.json                  # pnpm@10.34.1, Node >=22 <23, all scripts
├── next.config.ts                # Images (Cloudinary), security headers, /api/v1 rewrite
├── eslint.config.mjs             # Layer boundaries, naming, no Arabic / hex literals
├── stylelint.config.mjs          # No hex, logical properties only
├── vitest.config.mts             # jsdom unit and component tests
├── playwright.config.ts          # e2e: 360 / 768 / 1280, ports 3100 and 3101
├── .github/workflows/ci.yml      # verify job + e2e job
├── design/                       # Read-only frames (*.dc.html), site/mobile/account/admin.css, tokens
├── docs/                         # deployment.md, real-api-runbook.md, spikes/f1-1-auth-cookie.md
├── e2e/                          # Playwright specs, support/real-api*.ts, examples/
├── engineering/                  # These docs and the task files
├── public/                       # Logo and brand files
├── scripts/                      # api-sync, api-check, check-use-client, extract-icons
└── src/
    ├── proxy.ts                  # Malformed slug/key on books|authors|categories|events|pages → 404
    ├── app/                      # Routing and page assembly only
    │   ├── layout.tsx            # <html lang="ar" dir="rtl">, AuthProvider, ToastProvider
    │   ├── (site)/               # Storefront (indexable) + /cart, /checkout
    │   ├── (auth)/               # login, register, password and e-mail flows
    │   ├── (account)/account/    # Customer area: force-dynamic, noindex, RequireAuth
    │   ├── (admin)/admin/        # Dashboard: force-dynamic, noindex, AdminGate
    │   ├── (dev)/dev/            # Fixture pages for building screens; notFound() in production
    │   ├── revalidate/route.ts   # POST from the dashboard: staff token → revalidateTag
    │   ├── sitemap.xml/, sitemap/[id]/, robots.ts
    │   └── error.tsx, global-error.tsx, not-found.tsx, invalid-segment/
    ├── modules/<feature>/        # One folder per feature (48), public surface = index.ts
    ├── shared/
    │   ├── config/               # features.ts, feature-flags/, routes.ts, site.ts, fonts.ts, headers, rewrites
    │   ├── lib/api/              # openapi.json, schema.d.ts, server/browser clients, errors, admin/
    │   ├── lib/                  # format, dom, export (CSV), images, revalidation, routing, print
    │   ├── layout/               # SiteShell, header, footer, mobile nav, loaders, status pages
    │   ├── ui/                   # Primitives + ui/admin (DataTable, forms, dialogs)
    │   ├── seo/                  # metadata.ts, json-ld.tsx
    │   └── hooks/, icons/
    ├── i18n/messages/ar.json     # Every UI string
    ├── styles/                   # tokens.css, tokens-site.css, tokens-admin.css, reset.css, globals.css
    ├── assets/fonts/             # Self-hosted woff2
    ├── mocks/                    # MSW handlers and Node server (tests only)
    └── test/                     # Vitest setup, axe, contract tests, fixtures, examples
```

## Where to look

| Task                                 | File                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| Add or move a page                   | `src/app/<group>/…/page.tsx` + `src/shared/config/routes.ts`                       |
| Change what a page shows             | `src/modules/<feature>/components/`                                                |
| Change an API call                   | `src/modules/<feature>/api/`                                                       |
| Update the contract and types        | `pnpm api:sync` → `src/shared/lib/api/openapi.json`, `schema.d.ts`                 |
| Error text for an API `code`         | `src/i18n/messages/ar.json` (`apiErrors`), `src/shared/lib/api/error-message.ts`   |
| Turn a feature live / soon / hidden  | `src/shared/config/features.ts`                                                    |
| Map a backend feature flag           | `src/shared/config/feature-flags/`                                                 |
| Session, refresh, sign-in state      | `src/modules/auth/session/`, `src/modules/auth/auth-constants.ts`                  |
| Admin permission of a page or button | `src/modules/admin-shell/permissions.ts`, `src/shared/config/admin-permissions.ts` |
| Admin sidebar                        | `src/modules/admin-shell/nav/`                                                     |
| Cache tags after an admin save       | `src/shared/lib/revalidation/storefront-tags.ts`, `src/app/revalidate/route.ts`    |
| Colours, spacing, type scale         | `src/styles/tokens*.css`                                                           |
| Any UI text                          | `src/i18n/messages/ar.json`                                                        |
| Page metadata, JSON-LD, sitemap      | `src/shared/seo/`, `src/modules/seo-site/`, `src/modules/books-seo/`               |
| Security headers, CSP                | `src/shared/config/security-headers.ts`                                            |
| Malformed slug → 404                 | `src/proxy.ts`, `src/shared/lib/routing/segment-guard.ts`                          |
| The approved look of a screen        | `design/<Screen>.dc.html` + `design/*.css`                                         |

## High-level architecture

```text
 Browser
    │ HTML / RSC                              │ fetch /api/v1/* (same origin, Bearer token)
    ▼                                         ▼
┌────────────────────────────────┐   ┌────────────────────────────────┐
│ src/app (route groups)         │   │ next.config.ts rewrite         │
│  page.tsx: params → module     │   │  /api/v1/:path* → API_ORIGIN   │
│  layout.tsx: shells and gates  │   └───────────────┬────────────────┘
└───────────────┬────────────────┘                   │
                │ imports index.ts only              │
                ▼                                    │
┌────────────────────────────────┐                   │
│ src/modules/<feature>          │                   │
│  api/ server: createServerClient (ISR tags)        │
│       browser: getApiClient() ─┼───────────────────┘
│  components/ hooks/ lib/       │
└───────────────┬────────────────┘
                │ imports
                ▼
┌────────────────────────────────┐  server fetch  ┌──────────────────────────┐
│ src/shared                     │ ─────────────▶ │ AlAsmaPro API /api/v1    │
│  lib/api (openapi-fetch, types │                │ owns data, rules, flags  │
│  from openapi.json), ui,       │                └──────────────────────────┘
│  layout, config, seo           │
└────────────────────────────────┘
```

## Layers

### `src/app`

- Routing and page assembly only; `page.tsx` stays thin (`src/app/README.md`, `AGENTS.md`).
- A page reads params, calls a module's server function and renders the module's view. Example
  `(site)/books/(list)/page.tsx`: `parseCatalogParams` → `getCatalogData` → redirect when the page is out of range →
  `<CatalogView>`.
- Imports a module only through its `index.ts`; the one exception is `@/modules/checkout/observer` from the root layout.
- Layouts own the shells: `(site)` → `SiteShell` with slots (account menu, MiniCart, cart badge, search overlay,
  newsletter) inside `ServerFeatureFlagsProvider`; `(account)` → `RequireAuth` + `AccountShell`; `(admin)` →
  `AdminGate`. `SiteShell` owns the only `<main id="main-content">`.

### `src/modules/<feature>`

- Everything about one feature. Imports `src/shared` and other modules' `index.ts`; never `src/app`.
- Anatomy (`catalog`, `cart`, `orders`):

```text
src/modules/<feature>/
├── index.ts         # The only public surface
├── types.ts         # Aliases of components['schemas'][...], never hand-written shapes
├── api/             # Typed calls + tests
├── components/      # Views and parts, each with *.module.css and *.test.tsx
├── hooks/           # Client hooks
└── lib/ url/ schemas/ state/   # Pure helpers, URL params, form validation, local state
```

- Storefront: `catalog`, `authors`, `home`, `search`, `offers`, `events`, `pages`, `reviews`, `publishing`,
  `newsletter`, `books-seo`, `seo-site`.
- Customer: `auth`, `auth-screens`, `account`, `addresses`, `cart`, `checkout`, `orders`, `wishlist`.
- Dashboard: 27 `admin-*` modules; `admin-shell` holds the gate, sidebar, permission checks and global search.

### `src/shared`

- No feature knowledge; imports nothing from `src/modules` or `src/app` (ESLint `import/no-restricted-paths`).
- `lib/api`: the only HTTP layer. `createServerClient` (Server Components, `nextFetch({ revalidate, tags })`,
  `throwIfError`); `createBrowserClient(hooks)` (token getter, one refresh and one resend on 401, `onForbidden`);
  `lib/api/admin` (`createAdminClient` with `X-Correlation-Id`, `row-version`, multipart, file download).
- `ui`: primitives and `ui/admin`. `layout`: shells. `config/features.ts`: every gated feature is `live`, `soon` or
  `hidden`.

## Data flow

### Public page (server, cached)

1. `page.tsx` calls a module function, e.g. `getBook(slug)` (`catalog/api/get-book.ts`), wrapped in React `cache()`
   so `generateMetadata` and the page share one request.
2. `createServerClient().GET('/api/v1/books/{slug}', nextFetch({ revalidate: 600, tags: ['books'] }))` calls
   `API_ORIGIN` directly, with no cookies.
3. 404 or 400 → `{ kind: 'notFound' }` → `notFound()`; 5xx or network → throw → `error.tsx`.
4. After a successful non-GET write, the `storefrontRefresh` middleware of the browser client
   (`auth/api/storefront-refresh.ts`) posts `{ resource }` to `/revalidate` with the access token, without awaiting it.
   The route checks `GET /me` for a staff role, runs `revalidateTag(tag, { expire: 0 })` for that resource's tags
   (`storefront-tags.ts`) and answers 204.

### Private page (browser)

1. The group layout is `force-dynamic` and noindex; `RequireAuth` or `AdminGate` waits for the session that
   `AuthProvider` hydrates (only when the `alasma_has_session` hint cookie exists).
2. Components call module functions that use `getApiClient()` (`modules/auth/api/auth-client.ts`), e.g.
   `cart/api/cart-api.ts` `getCart()` → `GET /api/v1/cart` with `cache: 'no-store'`.
3. The browser calls `/api/v1/*` on the Next origin and the rewrite forwards it, so the refresh cookie `alasma_rt`
   stays same-origin (ADR-18).
4. A 401 runs one shared refresh (`ensureFreshSession`, Web Lock `alasma-auth-refresh`, BroadcastChannel
   `alasma-auth`) and one resend; a second 401 is final. Every failure is an `ApiError`; its text comes from
   `getApiErrorMessage` (`ar.json` `apiErrors`).

### Writes that can conflict

- Dashboard edits send `rowVersion`; a 409 or 412 opens `ConflictDialog` (`shared/ui/admin/conflict-dialog`).
- Placing an order sends `Idempotency-Key` (`checkout/api/create-order.ts`); the attempt record (key and cart
  fingerprint) lives in `sessionStorage` for 30 minutes (`checkout/provider/attempt-storage.ts`), the one allowed use
  of web storage.
