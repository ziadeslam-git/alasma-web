---
name: log-bug
description: Use when a bug, failing test, broken screen, wrong value or regression is found in alasma-web, or the owner reports one ("في bug", "مشكلة"), before fixing it.
---

# Log a bug

Every bug goes back to the task it came from.

## Rules

1. Trace before you fix. Find the task that introduced the behaviour: search `engineering/tasks/` for the screen or
   feature, check `git log` for the files involved, and read the `features.ts` comment, which names the task that
   turned the feature on.
2. If you cannot trace it, write `Task: unknown` and list what you checked. Never guess a task.
3. Facts only in "What happens": steps, screen width, expected, actual, evidence (screenshot, request, response,
   test name). The cause stays "unknown" until proven.
4. Both links in the same change: the bug names the task; the task's `## Bugs` section names the bug.
5. If the cause is in the API, log a bug in AlAsmaPro too and make each name the other.

## Steps

1. Reproduce or collect the evidence.
2. Trace (rule 1).
3. Create `engineering/bugs/BUG-XXX-short-name.md` from `engineering/bugs/_template.md` (next number).
4. Add the line under `## Bugs` in the task file and the row in `engineering/bugs/README.md`.
5. Propose the fix as a task through `/plan-task`, unless it is a one-line fix inside a task that is still open.
