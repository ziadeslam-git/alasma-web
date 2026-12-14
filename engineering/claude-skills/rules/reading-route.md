# Reading route

The one path every session takes, from opening the repo to the first line of code. Read in this order, stop when the
task has what it needs, and never read outside the route. If a fact the task needs is not on the route, ask the owner
([`no-assumptions.md`](no-assumptions.md)); do not go looking through the whole repo.

## Step 1 · Always, every session

1. [`AGENTS.md`](../../../AGENTS.md): owner decisions, the frames rule and the binding code rules
   ([`CLAUDE.md`](../../../CLAUDE.md) imports it). Then [`engineering/decisions/`](../../decisions/README.md).
2. This file, then the other rules in this folder: [`repo-safety.md`](repo-safety.md) (wins over everything),
   [`no-assumptions.md`](no-assumptions.md), [`task-workflow.md`](task-workflow.md), [`working-method.md`](working-method.md),
   [`bugs-trace-to-tasks.md`](bugs-trace-to-tasks.md), [`docs-stay-current.md`](docs-stay-current.md).
3. [`engineering/README.md`](../../README.md): the map, to know which doc holds what. Read the headings, not every
   doc.

## Step 2 · Find the task whose turn it is

1. The owner named a task (`TXXX`, `F3-NN`, `V2-NN`): open that file. Go to step 3.
2. The owner asked for new work with no task: run `/plan-task`. No code before the task file exists.
3. The owner asked "what's next" or named no task: open [`tasks/README.md`](../../tasks/README.md) →
   [Now](../../tasks/README.md#now) and take the first row, In Progress or Ready, whose Waits on is empty. Never start a
   Blocked or To Do task, or a row that still waits on something; report what it waits on.
4. Then read the task's folder README (its week or phase) for the goal and the order of its tasks.

## Step 3 · Read the task file whole

Status, Depends on, What, Why, How, Acceptance Criteria, Blockers, Open Questions, Bugs. The task file names the
sections to read next. If Open Questions has an unanswered item, stop and ask before reading further.

## Step 4 · Read only the sources the task touches

| The task touches                        | Read, in this order                                                                                                                                                                                       |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A business rule, a page's purpose       | [`BRD.md`](../../BRD.md): the page under Pages, Business rules the UI enforces, V1 scope, Decisions                                                                                                       |
| A technical choice or a gate            | [`TRD.md`](../../TRD.md): the matching section (Rendering, Data fetching, Auth, API contract, Feature gating, Security, SEO), then Decisions                                                              |
| Data from the API (fields, DTOs)        | [`ERD.md`](../../ERD.md): Conventions, then the entity section, then Contract gaps; then the operation in `src/shared/lib/api/openapi.json` (exact field names). Never a field the contract does not have |
| Where code goes, which module           | [`architecture.md`](../../architecture.md): Where to look, Modules (the row for the module), Layers, Data flow                                                                                            |
| Anything visible                        | [`design-system/README.md`](../../design-system/README.md): Order of authority, Tokens, Components, The Soon rule; then only the frame region in `design/<Frame>.dc.html` that the task names             |
| Code style, naming, the done checklist  | [`conventions.md`](../../conventions.md): the section for the layer, then Definition of done                                                                                                              |
| Tests                                   | [`testing.md`](../../testing.md): Commands, the suite the task needs, Failure handling                                                                                                                    |
| A backend dependency (`AlAsmaPro TXXX`) | Its task file in the AlAsmaPro repo (`engineering/tasks/`), only to check its status and contract; never change it                                                                                        |
| A bug                                   | The `## Bugs` of the task that owns the feature, then `/debug-task`                                                                                                                                       |

Then the code the task names, by targeted search (`src/modules/<feature>/`, `src/app/<route>/`,
`src/shared/config/features.ts`, `src/shared/config/routes.ts`), never by reading whole folders.

## Step 5 · Pick the skill

| The work                      | Skill             |
| ----------------------------- | ----------------- |
| New work, no task file        | `/plan-task`      |
| A task that is old or To Do   | `/groom-task`     |
| A Ready task                  | `/implement-task` |
| Something broken              | `/debug-task`     |
| A prompt that keeps repeating | `/create-skill`   |

Each skill's steps name its own reads; they follow this route and never skip step 1 to 3.

## Never read

- Whole week or phase folders, or every task file: only the task and the tasks in its `Depends on`.
- Whole frames: only the region the task names.
- `node_modules/`, `.next/`, build output, lock files, generated `schema.d.ts` (search it; do not read it whole).
- Notion: archived. Ask the owner when a fact seems missing.

## After the work

Close the route backwards: task file → folder README → [`tasks/README.md`](../../tasks/README.md) (Now and Index) →
every doc in step 4 that the work changed ([`docs-stay-current.md`](docs-stay-current.md)).
