---
name: close-task
description: Use when a frontend task's code in alasma-web is finished and verified, at the end of every /implement-task, or when the owner says a task is done, "خلص" or "قفل التاسك". Required before calling any task Done.
---

# Close a task

Every task ends here. This is the step agents forget, so it is a checklist, not a suggestion.

## Rules

1. Done means the Definition of Done in `engineering/conventions.md` holds, each item with evidence. If any item
   fails, the task stays In Progress and the report says which item.
2. Update everything the task changed in the same change as the code. A doc that still describes the old
   behaviour is a bug.
3. Git writes are the owner's: end with the file list and the commit line, never a commit.

## Checklist

- [ ] Task file: `Status: Done`, every acceptance box ticked, Open Questions all answered, a Log line with the date
      and the gate results.
- [ ] The folder README row says Done; `engineering/tasks/README.md` counts are right.
- [ ] `src/shared/config/features.ts`: every flag the task flipped has its comment updated (which endpoint, which task).
- [ ] `src/shared/config/routes.ts` and `src/i18n/messages/ar.json` hold every new path and string.
- [ ] `engineering/api-contract.md` "Contract state" updated if `openapi.json` was synced.
- [ ] `engineering/design-system/README.md` updated if a shared component or token was added.
- [ ] `AGENTS.md` or `CLAUDE.md`: if the task changed a rule, list the exact edit for the owner (do not change those
      rules on your own).
- [ ] `engineering/decisions/` updated if a decision was made or changed; every task relying on it updated.
- [ ] Bugs fixed by this task are marked Fixed in `engineering/bugs/`.
- [ ] If the backend pair has follow-up work, name the AlAsmaPro task.
- [ ] Report ends with the Conventional Commit line and the file list for the owner's commit.
