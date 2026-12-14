# Engineering · alasma-web

The engineering docs of the Al-Asma web app: Next.js 16 App Router storefront, customer area and admin dashboard,
Arabic and RTL first, talking to the AlAsmaPro API over HTTP only. `AGENTS.md` and `CLAUDE.md` hold the binding repo
rules and win wherever a doc here differs.

```bash
pnpm dev          # http://localhost:3000, API at API_ORIGIN (default http://127.0.0.1:5198)
pnpm test         # unit and component tests, offline
pnpm build        # production build
```

## Start here

A new Claude Code session reads, in order, and stops when it has what the task needs:

1. This file.
2. [`tasks/README.md`](tasks/README.md), then the one task file the work is about.
3. [`architecture.md`](architecture.md) and [`conventions.md`](conventions.md) before writing code.
4. [`design-system/README.md`](design-system/README.md) when anything visible changes, and the task's frame in
   `design/`.
5. [`BRD.md`](BRD.md), [`TRD.md`](TRD.md), [`ERD.md`](ERD.md) for the decision, rule or data the task relies on.
6. [`testing.md`](testing.md) before writing or running tests.

## Documentation

### [`BRD.md`](BRD.md)

Business requirements: users, journeys, pages, business rules, V1 scope, product decisions.

- Product
- Users
- Journeys
- Pages
  - Storefront `(site)`
  - Sign-in `(auth)`
  - Customer area `(account)`
  - Dashboard `(admin)/admin`
- Business rules the UI enforces
- V1 scope
  - Live
  - Soon (dimmed, inert, «قريباً»)
  - Hidden (not planned)
- Decisions
- Open questions

### [`TRD.md`](TRD.md)

Technical requirements: stack, rendering, data fetching, auth, API contract workflow, gating, CI, deployment, technical decisions.

- Stack
- Rendering and route groups
- Data fetching
- Auth and session
- API contract
- Feature gating
- Design frames
- RTL and i18n
- SEO
- Security
- Quality gates and CI
- Deployment
- Decisions

### [`ERD.md`](ERD.md)

Client-side data model: the contract DTOs the UI consumes, their relations and the fields each page uses.

- Diagram
- Catalog
  - Book
  - Author
  - Category
  - Publisher
  - Review
  - Bundle
- Customer
  - User (me)
  - Address and shipping zone
  - Cart
  - Wishlist
  - Checkout and order
  - Publishing package request
- Content
- Dashboard read models
- Contract gaps

### [`architecture.md`](architecture.md)

Folders, layers (`app → modules → shared`), module anatomy, data flow from page to API.

- File structure
- Where to look
- High-level architecture
- Layers
  - `src/app`
  - `src/modules/<feature>`
  - `src/shared`
- Data flow
  - Public page (server, cached)
  - Private page (browser)
  - Writes that can conflict

### [`design-system/README.md`](design-system/README.md)

Frames, tokens, typography, RTL rules, shared components, the Soon rule.

- Order of authority
- Frames
- Tokens
- Typography
- RTL and CSS rules
- Components (`src/shared/ui`)
- The Soon rule
- Known gaps

### [`conventions.md`](conventions.md)

Every code rule and the Definition of done.

- Dependencies
- Layer boundaries
- Types and API
- Errors and rendering
- State and session
- Client boundary
- Naming and style
- Process
- Definition of done

### [`testing.md`](testing.md)

Commands, suites (unit, contract, MSW, e2e, real API) and how to write tests.

- Commands
- Test suites
  - Unit and component (`src/**/*.test.{ts,tsx}`, 288 files)
  - Contract (`src/test/contract/`)
  - MSW (`src/mocks/`)
  - End-to-end (`e2e/*.spec.ts`, 100 files)
  - Real API (`E2E_REAL_API=1`, owner only)
- Writing new tests

### [`tasks/README.md`](tasks/README.md)

Task index, status flow, readiness gate, plan → groom → implement loop, bugs, file naming.

- Index
- Status flow
  - Readiness gate (To Do → Ready)
- The loop
- Bugs
- Files

## Tasks

### [`tasks/README.md`](tasks/README.md)

The global index and algorithm. Folders:

- [`tasks/v1/week-f1-foundation-storefront/`](tasks/v1/week-f1-foundation-storefront/README.md): Week F1 ·
  Foundation and public storefront (الأساس والموقع العام)
- [`tasks/v1/week-f2-customer-flows/`](tasks/v1/week-f2-customer-flows/README.md): Week F2 · Customer flows (السلة
  والطلب والحساب)
- [`tasks/v1/week-f3-admin-launch/`](tasks/v1/week-f3-admin-launch/README.md): Week F3 · Admin and launch readiness
  (لوحة الإدارة وجاهزية الإطلاق)
- [`tasks/v1/closing/`](tasks/v1/closing/README.md): what is still open before V1 is closed
- [`tasks/v2/`](tasks/v2/README.md): everything deferred from V1

## Claude setup (`.claude/`)

### Rules (`.claude/rules/`)

- [`no-assumptions.md`](../.claude/rules/no-assumptions.md): every unknown is an open question, never a guess
- [`task-workflow.md`](../.claude/rules/task-workflow.md): status flow, readiness gate, plan → groom → implement
- [`docs-stay-current.md`](../.claude/rules/docs-stay-current.md): update BRD, TRD, ERD, architecture and the week
  README when work changes them
- [`bugs-trace-to-tasks.md`](../.claude/rules/bugs-trace-to-tasks.md): every bug is a line in its task's `## Bugs`
- [`repo-safety.md`](../.claude/rules/repo-safety.md): no agent Git writes, no installs, read-only folders

### Skills (`.claude/skills/`)

- [`/plan-task`](../.claude/skills/plan-task/SKILL.md): one request → one task file
  ([template](../.claude/skills/plan-task/templates/task.template.md))
- [`/groom-task`](../.claude/skills/groom-task/SKILL.md): check a stale task against code, contract, frames, BRD,
  TRD ([template](../.claude/skills/groom-task/templates/groom-report.template.md))
- [`/implement-task`](../.claude/skills/implement-task/SKILL.md): build a Ready task bottom-up, run the gates,
  convert the file ([template](../.claude/skills/implement-task/templates/implemented-task.template.md))
- [`/debug-task`](../.claude/skills/debug-task/SKILL.md): reproduce, root cause, fix, record in `## Bugs`
  ([template](../.claude/skills/debug-task/templates/bug-entry.template.md))
- [`/create-skill`](../.claude/skills/create-skill/SKILL.md): create or change a skill
  ([template](../.claude/skills/create-skill/templates/SKILL.template.md))
