# T042 · CI أخضر على main

Status: Blocked Depends on: T013

## What

Both jobs of `.github/workflows/ci.yml` pass on `main` and on pull requests:

- `verify`: `pnpm api:check`, `typecheck`, `lint`, `lint:css`, `format:check`, `test`, `build`.
- `e2e` (needs `verify`): `pnpm exec playwright install --with-deps chromium`, then `pnpm test:e2e`; the Playwright
  report is uploaded on failure.

From the plan, "1) قواعد التزامن": Best practices: ... gates كاملة. From "4) المرحلة C": جاهزية الإطلاق.

## Why

V1 cannot close on a red main. Since a693eae the `e2e` job fails on main and on every PR, so no PR shows a real
result.

## How

1. The CI fix PR updates `e2e/catalog-polish.spec.ts` ("B the home page keeps the frame sections with no API inert
   and labelled") to the live book of the month and editor's pick (bug recorded on
   [T013](../phase-2-api-gaps/T013-book-of-the-month.md)). Test files and workflows are not edited on the
   `docs/engineering-system` branch.
2. Ziad merges it; the next push to `main` runs both jobs.
3. Record the run result here (job, passed / failed / skipped).

## Acceptance Criteria

- [ ] `verify` and `e2e` green on `main` after the fix.
- [ ] The next PR shows both jobs green.

## Blockers

- The CI fix PR (proposed, waiting on Ziad's review).

## Open Questions

None.

## Bugs

- 2026-12-14 · `e2e` job red on main and on every PR → cause: `e2e/catalog-polish.spec.ts` expects the home book of
  the month and editor's pick as inert soon gates, but a693eae made them live → fix: spec update in the CI fix PR
  (`e2e/catalog-polish.spec.ts`) · status: Open
