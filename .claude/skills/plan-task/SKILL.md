---
name: plan-task
description: Use when the owner asks for new frontend work, a screen, a change or a fix to be planned, or says "plan", "create a task", "اعمل تاسك" or "خطط"; also when a closing item, a V2 item or a backend pair task has to become a TXXX task in alasma-web.
---

# Plan a task

Turn one request into one task file in `engineering/tasks/`. Planning writes no code.

## Rules

1. Zero assumptions. If the request, the frame, the contract or the code do not say it, it is an open question.
   Ask the owner; never fill the gap with a guess, a "probably" or a default you invented.
2. One problem per task. If the request holds two problems, plan two tasks and link them in `Depends on`.
3. No duplicates. Before writing, search `engineering/tasks/` (titles and What sections) for the same problem.
   If one exists, show it and ask what is different; extend it instead of creating a second one.
4. Read before you plan: `engineering/README.md`, `engineering/architecture.md`, `engineering/api-contract.md`,
   `engineering/design-system/README.md`, and only the `AGENTS.md` sections the request touches.
5. Name the frame. A visible change names its `design/*.dc.html` frame and region. No frame for it means an open
   question, never an invented design.
6. Name the contract. Every API field the screen shows must be in `src/shared/lib/api/openapi.json`. If it is not,
   the feature stays `soon` and the task is Blocked on a backend pair (`Pair: AlAsmaPro TXXX`).
7. Write What, then Why, then How. Do not start How until What and Why are agreed.
8. Every decision the owner gives goes into Open Questions with its answer, who gave it and the date.
9. If an answer changes an earlier decision (a rule in `AGENTS.md` or `CLAUDE.md`, a Notion page, another task),
   list every place that must be updated in the task's How, so nothing goes stale.
10. A task with any unanswered question stays To Do or Blocked. It is Ready only when the gate in
    `engineering/tasks/README.md` passes.
11. Planning edits only `engineering/` files. Never git add, commit or push; the owner commits.

## Steps

1. Restate the request in one sentence and ask the owner to confirm it, unless it is already exact.
2. Search for duplicates (rule 3).
3. Read the docs in rule 4. Note the frame, the contract fields, and the shared components that exist.
4. Ask every open question in one numbered list. Wait for answers.
5. Take the next number: the highest `TXXX` in `engineering/tasks/` plus one.
6. Write `engineering/tasks/<version>/<folder>/TXXX-short-english-name.md` from `engineering/tasks/_template.md`.
   The folder is the current week or `v1/closing`; ask if it is unclear.
7. Add the row to that folder's README and, for a new folder, to `engineering/tasks/README.md`.
8. If the backend must deliver first, say so and name the AlAsmaPro task to plan (`Pair:`).

## Output

The task ID, its status, the open questions still waiting, and the list of files you changed.
