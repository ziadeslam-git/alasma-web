---
name: implement-task
description: Use when the owner asks to implement, build, execute or "نفّذ" a frontend task TXXX in alasma-web.
---

# Implement a task

Build a Ready task bottom-up, verify it, and close it. One task at a time.

## Rules

1. Only a Ready task. If the task is not Ready, stop and run `/groom-task` instead.
2. Only what the task says. Anything else you notice goes under "Observed but not changed" in the report. No
   refactors outside the task.
3. Follow `AGENTS.md` and `CLAUDE.md` as written: the frame is ported, not redesigned; tokens and logical properties
   only; Arabic only in `ar.json`; no computed prices; no MSW outside tests; anything without an API is `soon`.
4. Stop mid-flight on anything unexpected: a field missing from the contract, a frame region that does not match the
   task, a shared component that cannot render the frame, a needed change outside the task, a test failing for a
   reason outside the task. Stop, report what you found, and ask. Do not work around it.
5. Reuse what the task's Reuse section names. Never write a second component or helper that does the work of an
   existing one.
6. Never install a package (stop and name it). Never weaken or delete an assertion to pass a gate.
7. Git writes are the owner's. You never add, commit, push, stash, reset, checkout, restore or clean.

## Steps

1. Load the task, the docs it names, its frame region and the Notion page in its Source, if any.
2. Audit for drift: re-check the task's claims against the code and contract. If anything moved since grooming,
   stop and ask.
3. Set `Status: In Progress` and add a Log line.
4. Build bottom-up: contract sync (`pnpm api:sync`, `pnpm api:types`) -> module `api/` and hooks -> components
   ported from the frame -> page in `src/app` -> `features.ts`, `routes.ts`, `ar.json`. Write the tests for each
   layer as you go.
5. Verify with the gates in `engineering/conventions.md` in CI order, and the pixel diff at 390 and 1280 for any
   visible change. Record the real numbers; anything not run is "not run".
6. Check every acceptance criterion with evidence.
7. Run `/close-task TXXX`. The task is not finished before it.

## Output

Report sections A to G from `AGENTS.md`, plus: acceptance criteria with evidence, and the file list for the
owner's commit.
