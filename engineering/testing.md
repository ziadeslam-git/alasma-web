# Testing - alasma-web

Full rules: `AGENTS.md` "Testing".

| Command                        | What                                                                  |
| ------------------------------ | --------------------------------------------------------------------- |
| `pnpm test`                    | Vitest + Testing Library + vitest-axe, once, offline                  |
| `pnpm test:watch`              | Same, watching                                                        |
| `pnpm test:e2e`                | Playwright, Chromium, 360 / 768 / 1280, production build on port 3100 |
| `E2E_REAL_API=1 pnpm test:e2e` | Real-API specs. Owner only, isolated API on 5391, never 5198          |

## How to write tests

- Unit and component tests sit next to the code as `*.test.ts(x)`. No network, no real browser.
- MSW is for tests only (`src/mocks/handlers.ts`). An unhandled request fails the test. Add a handler only for an
  endpoint the delivered backend has.
- Accessibility: vitest-axe in unit tests, colour contrast in the Playwright axe run.
- Start from `src/test/examples` and `e2e/examples`.
- Never weaken or delete an assertion to make a test pass. A changed assertion is reported under E.
