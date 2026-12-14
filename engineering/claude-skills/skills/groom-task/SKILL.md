---
name: groom-task
description: Use when the owner says "/groom-task TXXX" or "راجع التاسك", or before implementing a frontend task that was planned days ago or after other tasks landed (in or out of order). Checks the task against today's code, contract, frames, BRD, TRD and earlier tasks, asks, and rewrites it.
---

# Groom a task

## Rules

- Reading route first: steps 1 to 3 of `engineering/claude-skills/rules/reading-route.md` before this skill's own reads, and nothing outside the route's step 4 table.
- Grooming answers two questions: what was each decision in the task based on, and is it still true after what changed elsewhere?
- Analyse the current logic first: read the code the task touches and state how the task will change it (modules, components, routes, flags, tests).
- Flag every drift between the task and the code, the contract `src/shared/lib/api/openapi.json`, the frame `design/*.dc.html`, `engineering/BRD.md`, `engineering/TRD.md`, `engineering/ERD.md` and earlier tasks (its `Depends on` and any task that touched the same files since). One row per drift; never pick a side silently.
- The code is the evidence: every claim gets `path:line` or a contract path. A claim you could not check is a question.
- Zero assumptions: each drift that needs a decision becomes a numbered question with options and a recommendation. Ask, then wait.
- Already done in the code → say so with evidence and propose Done or Cancelled; never rebuild it.
- Rewrite the task with the answers; keep every answered question under `## Open Questions`.
- A changed decision updates BRD/TRD/ERD/architecture/design-system in the same change (`engineering/claude-skills/rules/docs-stay-current.md`).
- One problem per task; if grooming shows two, propose the split.
- No code. Grooming edits only the task file, the README indexes and the docs.
- The groom report (`templates/groom-report.template.md`) goes in the reply; it is not saved as a file.

## Steps

1. Load the task file. Done or Cancelled → say so and stop.
2. Read the BRD/TRD/ERD sections the task cites, `engineering/architecture.md`, and the frame region it names.
3. Read each task in `Depends on`; check it is Done (a backend `AlAsmaPro TXXX` only when its operation is in the synced contract). Grep `engineering/tasks/` for other tasks whose `## Where` or `## How` names the same paths, routes or modules; read what they changed.
4. Analyse the current code with targeted grep: where each module, component, route and feature key lives now, what the task changes, which tests cover it, which contract operations it calls.
5. Fill the groom report: current logic, impact, drift table, questions, rewrite decision.
6. Send the report and the numbered questions to the owner. Wait for answers.
7. Rewrite What, Why, How and Acceptance Criteria with the answers; record each answer under `## Open Questions`.
8. Update the BRD/TRD/ERD/architecture/design-system sections the answers changed.
9. Set Status by the gate in `engineering/claude-skills/rules/task-workflow.md`; update the folder README row and `engineering/tasks/README.md`; run `pnpm exec prettier --write` on the files you changed.
10. Report: status before and after, drift found, questions and answers, docs updated, files changed.
