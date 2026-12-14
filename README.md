# alasma-web

The web app of دار الأسماء (Al-Asma): the public storefront, the customer area and the admin dashboard in one Next.js
App Router app, Arabic and RTL first. It holds no data of its own: every read and write goes to the AlAsmaPro API
(separate .NET repo) over `/api/v1/*`, HTTP only, no shared code. `AGENTS.md` and `CLAUDE.md` hold the binding repo
rules.

## Stack

- Next.js 16 (App Router), React 19, TypeScript strict.
- CSS Modules + design tokens (`src/styles/tokens*.css`), no CSS framework; self-hosted fonts.
- API types generated from the committed contract `src/shared/lib/api/openapi.json` (`openapi-fetch`,
  `openapi-typescript`).
- Vitest + Testing Library + `vitest-axe` + MSW for unit and component tests; Playwright + `@axe-core/playwright` for
  e2e.
- ESLint, Stylelint, Prettier. Node `>=22 <23`, `pnpm@10.34.1`.

Details and versions: [engineering/TRD.md](engineering/TRD.md#stack).

## Run

```bash
pnpm install
cp .env.example .env.local   # API_ORIGIN and SITE_URL; never a secret in a NEXT_PUBLIC_ variable
pnpm dev                     # http://localhost:3000, API at API_ORIGIN (default http://127.0.0.1:5198)
pnpm build && pnpm start     # production build
```

The browser calls `/api/v1/*` on the site origin and `next.config.ts` forwards it to `API_ORIGIN`, so the refresh
cookie stays same-origin.

## Test and check

| Command                         | What it does                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------- |
| `pnpm test` / `pnpm test:watch` | Vitest unit and component tests, offline                                          |
| `pnpm test:e2e`                 | Playwright, Chromium, at 360 / 768 / 1280                                         |
| `E2E_REAL_API=1 pnpm test:e2e`  | Real-API specs, owner only ([docs/real-api-runbook.md](docs/real-api-runbook.md)) |
| `pnpm typecheck`                | `tsc --noEmit`                                                                    |
| `pnpm lint`                     | ESLint (`--max-warnings 0`) + `scripts/check-use-client.mjs`                      |
| `pnpm lint:css`                 | Stylelint on `src/**/*.css`                                                       |
| `pnpm format:check`             | Prettier check                                                                    |
| `pnpm api:sync`                 | Copy `openapi.json` from the sibling backend folder                               |
| `pnpm api:types`                | Regenerate `src/shared/lib/api/schema.d.ts`                                       |
| `pnpm api:check`                | Fail when the committed `schema.d.ts` differs from `openapi.json`                 |

How to write and run tests: [engineering/testing.md](engineering/testing.md).

## CI

`.github/workflows/ci.yml` runs on every push to `main` and every pull request:

- Job `verify` (Node 22, `pnpm install --frozen-lockfile`): `api:check`, `typecheck`, `lint`, `lint:css`,
  `format:check`, `test`, `build`.
- Job `e2e` (after `verify`): installs Chromium, runs `pnpm test:e2e`, uploads `playwright-report` on failure (kept 7
  days).

## Folder structure

```text
alasma-web/
├── AGENTS.md, CLAUDE.md   # Binding repo rules
├── .claude/skills/        # Stubs that point Claude Code to engineering/claude-skills/
├── .github/workflows/     # ci.yml
├── design/                # Read-only design frames (*.dc.html) and their CSS
├── docs/                  # deployment.md, real-api-runbook.md, spikes/
├── e2e/                   # Playwright specs and support files
├── engineering/           # BRD, TRD, ERD, architecture, conventions, testing, design system, tasks, Claude skills
├── public/                # Brand files
├── scripts/               # api-sync, api-check, check-use-client, extract-icons
└── src/
    ├── app/               # Routes: (site), (auth), (account), (admin)/admin, (dev)
    ├── modules/           # One folder per feature (48), public surface = index.ts
    ├── shared/            # API client, UI, layout, config, SEO
    ├── i18n/messages/     # ar.json: every UI string
    ├── styles/            # Tokens and global CSS
    ├── mocks/, test/      # MSW and test setup (tests only)
    └── proxy.ts           # Malformed slug → 404
```

Full tree and data flow: [engineering/architecture.md](engineering/architecture.md).

## Engineering docs

Start at [engineering/README.md](engineering/README.md).

- [BRD](engineering/BRD.md): users, pages, business rules, V1 scope, product decisions.
- [TRD](engineering/TRD.md): stack, rendering, data fetching, auth, contract, gating, non-functional requirements,
  deployment.
- [ERD](engineering/ERD.md): the API DTOs the UI consumes and the fields each page uses.
- [Architecture](engineering/architecture.md): folders, layers, modules, request pipeline, data flow.
- [Conventions](engineering/conventions.md): code rules and the Definition of done.
- [Testing](engineering/testing.md): suites, commands, failure handling.
- [Design system](engineering/design-system/README.md): frames, tokens, RTL, components, the Soon rule.
- [Tasks](engineering/tasks/README.md): index, status flow, the plan → groom → implement loop.
- [Claude skills](engineering/claude-skills/README.md): the rules and skills Claude Code follows, and how to add one.
- [docs/deployment.md](docs/deployment.md): the owner's deployment checklist.

## Status

- V1 weeks F1 and F2 are done; week F3 has 50 of 52 tasks done (the smoke run and the deploy wait on the owner). See
  [engineering/tasks/README.md](engineering/tasks/README.md).
- V1 closing is in progress in four phases: 24 of 42 tasks done, 1 cancelled.
  [What still blocks V1](engineering/tasks/v1/closing/README.md#what-still-blocks-v1).
  - [Phase 1 · Immediate fixes](engineering/tasks/v1/closing/phase-1-immediate-fixes/README.md)
  - [Phase 2 · API gaps](engineering/tasks/v1/closing/phase-2-api-gaps/README.md)
  - [Phase 3 · Team and publisher staff](engineering/tasks/v1/closing/phase-3-team-and-publisher-staff/README.md)
  - [Phase 4 · Launch readiness](engineering/tasks/v1/closing/phase-4-launch-readiness/README.md)
- V2 is planned, not started: [engineering/tasks/v2/README.md](engineering/tasks/v2/README.md).
