# Engineering · alasma-web

The engineering docs of the Al-Asma web app: Next.js 16 App Router storefront, customer area and admin dashboard,
Arabic and RTL first, talking to the AlAsmaPro API over HTTP only. `AGENTS.md` and `CLAUDE.md` hold the binding repo
rules and win wherever a doc here differs. Notion is not needed: the old pages are archived
([decision 009](decisions/009-engineering-is-the-source.md)).

**Read in this order:** `AGENTS.md` → this file → [`decisions/`](decisions/README.md) → [`tasks/README.md`](tasks/README.md) (Now) →
the docs the task touches.

**Keep current, in the same commit:** a decision → `decisions/`; a bug → `bugs/`; a finished task → `Done` with date and result.

```bash
pnpm dev          # http://localhost:3000, API at API_ORIGIN (default http://127.0.0.1:5198)
pnpm test         # unit and component tests, offline
pnpm build        # production build
```

## Start here

Every session follows one path, written in
[`claude-skills/rules/reading-route.md`](claude-skills/rules/reading-route.md), and never reads outside it:

1. The rules: `CLAUDE.md`, `AGENTS.md`, then [`claude-skills/rules/`](claude-skills/rules/).
2. This file, for the map below (headings only).
3. The task whose turn it is: [`tasks/README.md`](tasks/README.md#now) → Now, or the task the owner named.
4. The task file, whole.
5. Only the sources the task touches (the route's table): [`BRD.md`](BRD.md) for business rules,
   [`TRD.md`](TRD.md) for technical choices, [`ERD.md`](ERD.md) and the contract for data,
   [`architecture.md`](architecture.md) for where code goes, [`design-system/README.md`](design-system/README.md) and
   the frame region for anything visible, [`conventions.md`](conventions.md) and [`testing.md`](testing.md) for the
   gates.
6. The skill for the work: plan, groom, implement, debug or create-skill
   ([`claude-skills/README.md`](claude-skills/README.md)).

Ready prompts that start a session down this path: [`claude-skills/prompts.md`](claude-skills/prompts.md).

## Documentation

### [`BRD.md`](BRD.md)

Business requirements: users, journeys, pages, business rules, V1 scope, product decisions, where Notion and code
differ.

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
- Notion vs code
- Sources

### [`TRD.md`](TRD.md)

Technical requirements: stack, rendering, data fetching, auth, API contract workflow, gating, CI, non-functional
requirements, deployment, technical decisions.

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
- Non-functional requirements
- Deployment
- Decisions
- Sources

### [`ERD.md`](ERD.md)

Client-side data model: the contract DTOs the UI consumes, their relations and the fields each page uses.

- Conventions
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

Folders, layers (`app → modules → shared`), module anatomy, the 48 modules and their API areas, request pipeline,
data flow from page to API.

- File structure
- Where to look
- High-level architecture
- Layers
  - `src/app`
  - `src/modules/<feature>`
  - `src/shared`
- Modules
- Request pipeline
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

Commands, suites (unit, contract, MSW, e2e, real API), failure handling and how to write tests.

- Commands
- Test suites
  - Unit and component (`src/**/*.test.{ts,tsx}`, 288 files)
  - Contract (`src/test/contract/`)
  - MSW (`src/mocks/`)
  - End-to-end (`e2e/*.spec.ts`, 98 files)
  - Real API (`E2E_REAL_API=1`, owner only)
- Failure handling
- Writing new tests

### [`tasks/README.md`](tasks/README.md)

Task index, status flow, readiness gate, plan → groom → implement loop, bugs, file naming.

- Index
- Status flow
  - Readiness gate (To Do → Ready)
- The loop
- Bugs
- Files

### [`claude-skills/README.md`](claude-skills/README.md)

What each rule, skill and template is, when to use it, how Claude Code loads them, how to add one.

- How Claude Code loads them
- Rules
- Skills
- How to add a skill

### [`decisions/`](decisions/README.md)

One file per owner decision: date, decision, reason, rejected alternatives, effect.

### [`bugs/`](bugs/README.md)

One file per bug: date, symptom, cause, fix, status.

## Tasks

### [`tasks/README.md`](tasks/README.md)

The global index and algorithm. Folders:

- [`tasks/v1/week-f1-foundation-storefront/`](tasks/v1/week-f1-foundation-storefront/README.md): Week F1 ·
  Foundation and public storefront (الأساس والموقع العام)
- [`tasks/v1/week-f2-customer-flows/`](tasks/v1/week-f2-customer-flows/README.md): Week F2 · Customer flows (السلة
  والطلب والحساب)
- [`tasks/v1/week-f3-admin-launch/`](tasks/v1/week-f3-admin-launch/README.md): Week F3 · Admin and launch readiness
  (لوحة الإدارة وجاهزية الإطلاق)
- [`tasks/v1/closing/`](tasks/v1/closing/README.md): V1 closing in four phases, exit criteria and
  [what still blocks V1](tasks/v1/closing/README.md#what-still-blocks-v1)
  - [`phase-1-immediate-fixes/`](tasks/v1/closing/phase-1-immediate-fixes/README.md)
  - [`phase-2-api-gaps/`](tasks/v1/closing/phase-2-api-gaps/README.md)
  - [`phase-3-team-and-publisher-staff/`](tasks/v1/closing/phase-3-team-and-publisher-staff/README.md)
  - [`phase-4-launch-readiness/`](tasks/v1/closing/phase-4-launch-readiness/README.md)
- [`tasks/v2/`](tasks/v2/README.md): everything deferred from V1

## Claude setup ([`claude-skills/`](claude-skills/README.md))

Rules and skills live in `engineering/claude-skills/`. Claude Code finds the skills through one-line stubs in
`.claude/skills/<name>/SKILL.md` that point here; `CLAUDE.md` names the rules.

### Rules ([`claude-skills/rules/`](claude-skills/rules/))

- [`no-assumptions.md`](claude-skills/rules/no-assumptions.md): every unknown is an open question, never a guess
- [`working-method.md`](claude-skills/rules/working-method.md): how work runs from `engineering/` and is recorded in it
- [`task-workflow.md`](claude-skills/rules/task-workflow.md): status flow, readiness gate, plan → groom → implement
- [`docs-stay-current.md`](claude-skills/rules/docs-stay-current.md): update BRD, TRD, ERD, architecture and the week
  README when work changes them
- [`bugs-trace-to-tasks.md`](claude-skills/rules/bugs-trace-to-tasks.md): every bug is a line in its task's `## Bugs`
- [`repo-safety.md`](claude-skills/rules/repo-safety.md): no agent Git writes, no installs, read-only folders

### Skills ([`claude-skills/skills/`](claude-skills/skills/))

- [`/plan-task`](claude-skills/skills/plan-task/SKILL.md): one request → one task file
  ([template](claude-skills/skills/plan-task/templates/task.template.md))
- [`/groom-task`](claude-skills/skills/groom-task/SKILL.md): check a stale task against code, contract, frames, BRD,
  TRD ([template](claude-skills/skills/groom-task/templates/groom-report.template.md))
- [`/implement-task`](claude-skills/skills/implement-task/SKILL.md): build a Ready task bottom-up, run the gates,
  convert the file ([template](claude-skills/skills/implement-task/templates/implemented-task.template.md))
- [`/debug-task`](claude-skills/skills/debug-task/SKILL.md): reproduce, root cause, fix, record in `## Bugs`
  ([template](claude-skills/skills/debug-task/templates/bug-entry.template.md))
- [`/create-skill`](claude-skills/skills/create-skill/SKILL.md): create or change a skill, with its stub in
  `.claude/skills/` ([template](claude-skills/skills/create-skill/templates/SKILL.template.md))
