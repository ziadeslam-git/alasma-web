---
name: debug-task
description: Use when the owner reports an error, a failing test, a fetch error or wrong behaviour in the frontend ("/debug-task", "فيه bug", "طالع error", a console error, a 500 page or an ApiError). Reproduces it, finds the root cause with full context, fixes it under the repo's rules, and records it in the task it belongs to.
---

# Debug a task

## Rules

- Reading route first: steps 1 to 3 of `engineering/claude-skills/rules/reading-route.md` before this skill's own reads, and nothing outside the route's step 4 table.
- Reproduce first, with the owner's exact error, page, action, command and environment (port, `API_ORIGIN`). No fix for a bug you have not reproduced or traced in the code.
- Full context: read the owning task, its BRD/TRD sections, the frame region and the code path end to end (page → component → hook → module `api/` → contract operation) before naming a cause.
- Root cause from the code, with `path:line`. Never "probably"; if the cause is unclear, say what is missing and ask.
- Spec first: if the task, BRD, TRD or frame says the current behaviour is intended, it is not a bug; tell the owner. A wanted behaviour change is planned with `/plan-task`.
- Fix only under `engineering/claude-skills/rules/repo-safety.md`: no git writes, no package installs, `design/`, the contract files and the backend repo stay read-only.
- Cause in the API (wrong status, missing field, contract drift) → no frontend workaround: record the bug as `Open` and write a backend request in the report.
- Fix the cause, not the symptom; smallest change; no refactor beyond the bug.
- Environment problems (API not running, wrong port, missing `.env.local`) are reported, never "fixed" by editing tests or config; never stop the dev server on port 3000 or start the API.
- Add a test that fails before the fix and passes after. Never weaken, skip or delete a test or an assertion.
- Record the bug in the owning task's `## Bugs` (`engineering/claude-skills/rules/bugs-trace-to-tasks.md`).

## Steps

1. Collect: exact error text (`ApiError` status, `code`, traceId, or the console/stack), route, user action, command, expected vs actual.
2. Reproduce: run the failing test (`pnpm test <path>`) or the page; keep the real output.
3. Find the task: grep `engineering/tasks/` for the failing path, component, route, feature key or error code (`## Where`, `## How`), then the feature words. One match → that task; several → ask; none → ask whether to plan a TXXX task.
4. Read that task (Required, Acceptance, Notes, earlier Bugs), its BRD/TRD sections and the frame region; decide bug or intended behaviour.
5. Trace the root cause in the code and the contract; write it as `path:line` and why it fails.
6. Propose to the owner: cause, fix, files, the new test. Cause in the API → record `Open`, write the backend request, stop.
7. Fix: write the test first and see it fail, fix, see it pass.
8. Run the gates from `/implement-task` in CI order, and the pixel diff if the fix is visible.
9. Record the line from `templates/bug-entry.template.md` in the task's `## Bugs` (replace `None recorded.`) as a link to its new file in `engineering/bugs/`, and add that file's row to `engineering/bugs/README.md`. If the fix changed what the task's Implemented or Where say, or a BRD/TRD decision, update them. Run `pnpm exec prettier --write` on the task file.
10. Report: sections A to G from `AGENTS.md`, plus the bug line, the test name and the gate results.
