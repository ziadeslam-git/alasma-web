# Task workflow

- Order: `/plan-task` → `/groom-task` (when the task is stale) → `/implement-task`; errors go through `/debug-task`.
- One task = one problem = one file under `engineering/tasks/` (week folders in `v1/`, open V1 work in the phase folders of `v1/closing/`, deferred work in `v2/`).
- Week tasks keep their Notion IDs (`F2-12b`, `F3-10`); never renumber them.
- A new task gets the next repo-wide number: highest `TXXX` under `engineering/tasks/` + 1; file `TXXX-short-english-slug.md`.
- Status values: To Do, Ready, In Progress, Done, Blocked, Cancelled.
- Flow: To Do (planned) → Ready → In Progress → Done; Blocked when a question is open or a dependency is not Done.
- Ready only when all hold: zero unanswered Open Questions, every task in `Depends on` is Done, every BRD/TRD decision it relies on is decided there.
- A backend dependency is written `AlAsmaPro TXXX` in `Depends on` and counts as Done only when its endpoint is in the synced `src/shared/lib/api/openapi.json`.
- Sequencing (AGENTS.md): "The frontend is built only on backend that is delivered and tested." Without it the feature stays `soon` through `FeatureGate`.
- A task with an unanswered question stays Blocked until the owner answers it.
- One task In Progress at a time in this repo.
- Done only when every acceptance criterion has evidence and `/implement-task` has converted the file and updated indexes and docs.
- Cancelled needs the reason in `## Notes`.
- Every status change updates the task's row in its folder README, its row in the Now table and the counts in `engineering/tasks/README.md` in the same change.
- The task whose turn it is: the first row of the Now table, In Progress or Ready, whose Waits on is empty. A new task gets its row there when it is planned.
- Groom before implementing when the task was planned days ago or other tasks landed since, in or out of order.
