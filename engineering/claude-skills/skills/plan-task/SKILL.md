---
name: plan-task
description: Use when the owner asks to plan new frontend work (a screen, flow, change or fix) as a task, says "/plan-task", "plan", "خطط" or "اعمل تاسك", or when a V2 or closing item must become a TXXX task. Writes one task file in engineering/tasks; no code.
---

# Plan a task

## Rules

- Reading route first: steps 1 to 3 of `engineering/claude-skills/rules/reading-route.md` before this skill's own reads, and nothing outside the route's step 4 table.
- Architecture & data first: read `engineering/architecture.md`, `engineering/ERD.md` and the contract `src/shared/lib/api/openapi.json` before planning, and state whether the backend already serves every field the screen needs.
- Design first: name the frame `design/<Frame>.dc.html` and the region the task ports; the frame is ported, never redesigned (`CLAUDE.md`).
- Take the task input and requirements from the owner; docs, frames and code only confirm them.
- Zero assumptions: never put an assumed business rule, field, status code, error behaviour or design detail in a task. Ask the owner, with options and a recommendation (`engineering/claude-skills/rules/no-assumptions.md`).
- Write What, then Why, then How, in that order. How starts only after What and Why are agreed.
- One problem per task. If it grows, split it into tasks linked by `Depends on`.
- Duplicate guard: if a similar task exists (planned or done), show it and ask what is different before planning.
- Index: next repo-wide `TXXX`, file `TXXX-short-english-slug.md`, one line in the folder README table, counts in `engineering/tasks/README.md`.
- Record decisions: every answer goes under `## Open Questions` as `→ answer (owner, YYYY-MM-DD)`. The task stays Blocked until every question is answered.
- No stale docs: when an answer adds or changes a decision, update `engineering/BRD.md` / `engineering/TRD.md` (and `ERD.md`, `architecture.md`, `design-system/README.md`) in the same change.
- Missing backend is never mocked: the task depends on `AlAsmaPro TXXX`, or the feature is planned as `soon` in `src/shared/config/features.ts`.
- Planning writes no code; it writes only under `engineering/`.
- Use `templates/task.template.md` exactly; `## Bugs` is always present.

## Steps

1. Restate the request in one line: the feature, the scope (e.g. "admin page only"), what is out of scope. Ask the owner to confirm if anything is unclear.
2. Duplicate guard: grep `engineering/tasks/` (titles, What, Required, Where) for the feature words, routes, frame names and module names. On a match, show the IDs and ask what differs; wait.
3. Read `engineering/README.md`, the BRD and TRD sections for the feature, `engineering/architecture.md`, `engineering/ERD.md`, `engineering/design-system/README.md`.
4. Read the frame region and the code it touches with targeted grep (`src/modules/<feature>/`, `src/app/`, `src/shared/config/features.ts`, `src/shared/config/routes.ts`); note the existing code to mirror.
5. Contract check: for each field and action, find the operation in `src/shared/lib/api/openapi.json`. Missing → a backend dependency (`AlAsmaPro TXXX`) or `soon`; ask which.
6. Ask every open question in one numbered list: scope, roles and permissions, empty and error states, Arabic copy, feature flag state. Give options and a recommendation for each. Wait.
7. If the answers show two problems, propose the split and the order; plan each task separately.
8. Number: highest `T` number under `engineering/tasks/` + 1. Folder: the phase folder of `engineering/tasks/v1/closing/` that matches the plan section, for V1 work, `engineering/tasks/v2/` for deferred work; ask if unclear.
9. Write the file from `templates/task.template.md`: What; Why with the BRD/TRD section it comes from; How bottom-up (contract → module api/hooks → components from the frame → route page → tests) with the files to mirror; checkable Acceptance Criteria; Blockers; Open Questions with every answer.
10. Set Status: Blocked if any question is unanswered; To Do if answered but a dependency is not Done; Ready if the gate in `engineering/claude-skills/rules/task-workflow.md` passes.
11. Add the row to the folder README table and update `engineering/tasks/README.md`.
12. Apply the BRD/TRD/ERD/architecture/design-system updates for every answer that changed or added a decision.
13. Run `pnpm exec prettier --write` on the files you wrote.
14. Report: task ID, status, unanswered questions, backend requests, docs updated, files changed.
