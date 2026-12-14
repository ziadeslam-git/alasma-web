# Testing

## Commands

```bash
pnpm test                       # Vitest + Testing Library + vitest-axe, once, offline
pnpm test:watch                 # same, watching
pnpm test:e2e                   # Playwright, Chromium, 360 / 768 / 1280 (owner or Claude Code)
E2E_REAL_API=1 pnpm test:e2e    # real-API specs, owner only, isolated API on 5391
pnpm api:check                  # committed schema.d.ts matches openapi.json
```

`pnpm test` must work offline with no browser. CI (`.github/workflows/ci.yml`) runs `api:check`, `typecheck`, `lint`,
`lint:css`, `format:check`, `test`, `build` in job `verify`, then `test:e2e` in job `e2e` (Chromium installed,
`playwright-report` uploaded on failure, kept 7 days).

## Test suites

### Unit and component (`src/**/*.test.{ts,tsx}`, 290 files)

- Vitest, `jsdom`, `testTimeout` 15000 (`vitest.config.mts`). Files sit next to the code they test.
- `src/test/setup.ts`: jest-dom matchers, `vitest-axe` matchers, `asyncUtilTimeout` 5000, dialog polyfill and DOM
  stubs; starts the MSW Node server with `onUnhandledFrame: 'error'`, so any request without a handler fails the test.
- `src/test/axe.ts`: axe with `color-contrast` off (jsdom cannot compute it; Playwright's axe run covers it).
- Helpers: `auth-doubles.ts` (BroadcastChannel bus, Web Locks, cookie jar), `auth-test-provider.tsx`,
  `fixtures/orders.ts`.
- Copy from `src/test/examples` (`clamp-example`, `example-button`, `msw-example`).

### Contract (`src/test/contract/`)

- `schema.contract.test.ts`: each real backend sample in `src/test/fixtures/api-samples/` (22 JSON files, read-only)
  must satisfy the response schema of its endpoint and status in the committed `openapi.json`.
- `catalog`, `authors-pages`, `private-and-misc` contract tests render module code against those samples.

### MSW (`src/mocks/`)

- Test tool only: `handlers.ts` (4 handlers: `/ping`, payment proof upload, receipt, invoice) and `server.ts`. No
  service worker, no browser entry, no mock mode; never enabled in dev or production.
- A test adds its own handlers with `server.use(...)`. A handler is added only for an endpoint the delivered backend
  really has.

### End-to-end (`e2e/*.spec.ts`, 100 files)

- Playwright, Chromium only, projects `mobile-360`, `tablet-768`, `desktop-1280`; `@axe-core/playwright` in 31 specs.
- Web servers: 3100 = `pnpm build && next start` (default `baseURL`); 3101 = `next dev` with `NEXT_DIST_DIR=.next-e2e`
  for dev-only pages (`/dev/*`, e.g. `overlays.spec.ts`, the 16 `*-dev.spec.ts`). Retries 1 in CI; 3 workers locally.
- Copy from `e2e/examples/home-smoke.spec.ts`.

### Real API (`E2E_REAL_API=1`, owner only)

- 18 specs: `auth-real-api`, `auth-screens-real-api`, `category-target-size-real-api`, `feature-flags-real-api`,
  `mobile-drawer-real-api` and the `real-*.spec.ts` files (addresses, admin order lifecycle, admin role access, admin
  routes smoke, bestsellers and offers, cart and checkout, catalog, checks, order details, orders edit, payment proof,
  SEO, wishlist). Skipped unless `E2E_REAL_API=1`.
- Each spec spawns its own isolated API on `E2E_API_PORT` (default 5391) against a `_FrontendDev` database. Port 5198
  (main backend, main database) is rejected at config load by `e2e/support/real-api-port.ts`, even with reuse.
- A running API is reused only with `E2E_REUSE_API=1`; without it real-API specs run with 1 worker.
- Real-API specs use the 3101 `next dev` server (the 3100 build would prerender `/` before the spec's API exists).
- Specs that sign in (`real-cart-checkout`, `real-orders-edit`) fail, not skip, when `E2E_CUSTOMER_EMAIL` or
  `E2E_CUSTOMER_PASSWORD` is missing; `real-catalog` needs no credentials. Runbook: `docs/real-api-runbook.md`.

## Failure handling

- A skipped test is not a pass. Report passed, failed and skipped counts separately; real-API specs skip unless
  `E2E_REAL_API=1`.
- No failure is called «flaky» without a baseline: rerun the same spec on the base commit (`git archive` into a
  temporary folder) and compare (week F2 rule, 2026-11-22).
- A red CI run on `main` is a bug on the task that owns the failing spec, with status Open until the fix PR merges
  (example: [T013](tasks/v1/closing/phase-2-api-gaps/T013-book-of-the-month.md#bugs), tracked by
  [T042](tasks/v1/closing/phase-4-launch-readiness/T042-ci-green-on-main.md)).

## Writing new tests

- Every task ships its tests; a task is not done until they pass ([conventions](conventions.md#definition-of-done)).
- No unit test that needs the network or a real browser.
- Accessibility: `expect(await axe(container)).toHaveNoViolations()` in component tests; contrast and real layout in
  Playwright with axe.
- A changed flow updates its e2e spec; a visual task adds the frame pixel diff at 390 and 1280.
- Never weaken or delete an assertion to make a test pass; a changed assertion is reported under E.
- Agents that cannot run `pnpm test`, `pnpm build` or Playwright write the tests anyway and report "tests written,
  not run".
