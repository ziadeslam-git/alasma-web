# Architecture - alasma-web

Source of truth: Notion "Frontend Architecture" (https://app.notion.com/p/3fdd82e864288149b5eff2343a84a0ad).
`AGENTS.md` holds the binding rules. This file is the map.

## Shape

Next.js 16 App Router, React 19, TypeScript strict, CSS Modules plus design tokens, pnpm, `openapi-fetch` clients
generated from the backend contract.

```mermaid
flowchart LR
  App[src/app<br/>routing and page assembly] --> Mod[src/modules/&lt;feature&gt;<br/>api, components, hooks, schemas, index.ts]
  Mod --> Shared[src/shared<br/>ui, layout, lib, config, icons]
  App --> Shared
  Mod -. through index.ts only .-> Mod
  Shared --> API[(AlAsmaPro API<br/>/api/v1)]
```

Dependency rule: `app -> modules -> shared`. Shared imports nothing from modules or app. A module imports another
module only through its `index.ts`. ESLint (`import/no-restricted-paths`) fails the build when this breaks.

## Where to look

| Need                              | Open                                                            |
| --------------------------------- | --------------------------------------------------------------- |
| Folder rules, naming, code rules  | `AGENTS.md` "Folder rules", "Naming and code rules"             |
| API clients, caching tags, errors | `AGENTS.md` "API layer", and [api-contract.md](api-contract.md) |
| Auth and the session              | `AGENTS.md` "Auth and the session"                              |
| `'use client'` boundary           | `AGENTS.md` "The client boundary"                               |
| Detail routes (ISR), 404 handling | `AGENTS.md` "Agent task protocol" item 8                        |
| Soon / live / hidden features     | `src/shared/config/features.ts`, `AGENTS.md` "The Soon rule"    |
| Routes                            | `src/shared/config/routes.ts`                                   |
| Design frames and tokens          | [design-system/README.md](design-system/README.md)              |
| Deploy                            | `docs/deployment.md`, `docs/real-api-runbook.md`                |

## Folders

```text
src/app/          route groups (site) (auth) (account) (admin)/admin (dev); page.tsx stays thin
src/modules/      one folder per feature (catalog, cart, checkout, orders, admin-*, ...), public index.ts
src/shared/       ui, layout, lib (api, format, revalidation), config, hooks, icons, seo
src/i18n/         messages/ar.json: every Arabic string
src/styles/       tokens.css (copied from the design), tokens-site.css, globals.css
src/mocks/        MSW handlers, tests only
design/           read-only design frames (*.dc.html), never edited or imported
e2e/              Playwright specs
engineering/      this folder
```

## Build order inside one task (bottom-up)

API contract synced (`pnpm api:sync`, `pnpm api:types`) -> module `api/` -> schemas and types -> hooks ->
components (ported from the frame) -> page assembly in `src/app` -> `features.ts` / `routes.ts` / `ar.json` ->
tests (unit next to the code, e2e in `e2e/`).
