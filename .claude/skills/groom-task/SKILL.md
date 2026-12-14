---
name: groom-task
description: Use when a frontend task TXXX in alasma-web is To Do or Blocked and needs to become Ready, before implementing any task, or when the owner says "groom", "راجع التاسك" or asks whether a task is still right after other work landed.
---

# Groom a task

Make a task true against today's code, contract, frame and earlier tasks, then move it to Ready or say exactly why
it is not.

## Rules

1. The code is the evidence. Check every claim in the task (components, routes, flags, fields) against the code,
   `openapi.json`, `features.ts` and the frame, with file and line. A claim you could not check is an open question.
2. Look for drift in five places: the code, the frame, the Notion page the task cites, earlier tasks it depends on,
   and `engineering/decisions/README.md`. Report each difference; do not silently pick a side.
3. If the work is already done in the code, say so with evidence and propose Cancelled or Done. Do not rebuild it.
4. Check the backend pair. If a field the task needs is in the backend `docs/openapi.json` but not in this repo's
   copy, the How starts with `pnpm api:sync`. If it is in neither, the task is Blocked on the backend.
5. Zero assumptions: a missing contract, frame region or decision becomes a numbered question for the owner. Ask,
   then wait.
6. Keep one problem per task. Split if grooming shows two.
7. Do not write code. Grooming edits only the task file and the indexes.

## Steps

1. Read the task file, then the files, frame and doc sections it names. Nothing else unless a check needs it.
2. Check every dependency is Done, its backend pair is delivered, and every related decision is Accepted.
3. Analyse the impact: which modules and shared components change, which flags, which tests and e2e specs, which
   screens need a 390 / 1280 pixel diff.
4. List drift and questions. Ask the owner.
5. Rewrite the task with the answers: What, Why, How (bottom-up, with the files to mirror), Acceptance Criteria
   that can be checked, Reuse.
6. Set Status: Ready if the gate passes, otherwise To Do or Blocked with the reason. Add a Log line.
7. Update the folder README row.

## Output

Ready or not, the drift found, the questions asked, and the files changed.
