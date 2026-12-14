@AGENTS.md

## Session start: the reading route

Before any work, follow [`engineering/claude-skills/rules/reading-route.md`](engineering/claude-skills/rules/reading-route.md)
step by step: rules → `engineering/README.md` → the task whose turn it is (`engineering/tasks/README.md` → Now) → the
task file → only the sources the task touches → the skill. Never read outside the route; ask instead.

## Engineering system (task files and skills)

- Start of every session: the reading route above (`engineering/claude-skills/rules/reading-route.md`).
- Rules in `engineering/claude-skills/rules/`: reading-route, no-assumptions, task-workflow, working-method, docs-stay-current, bugs-trace-to-tasks, repo-safety.
  They add to this file and `AGENTS.md` and never relax them.
- Skills in `engineering/claude-skills/skills/` (Claude Code finds them through the stubs in `.claude/skills/`):
  - `/plan-task`: turn one request into one task file `TXXX`; asks instead of assuming; no code.
  - `/groom-task TXXX`: check a stale task against the code, contract, frames, BRD, TRD and earlier tasks; ask;
    rewrite it.
  - `/implement-task TXXX`: build a Ready task bottom-up from the frame, run the gates, convert the task file,
    update indexes and docs.
  - `/debug-task`: reproduce, find the root cause, fix under the repo rules, record it in the task's `## Bugs`.
  - `/create-skill`: create or change a skill in this repo.
- The rules (owner decisions, frames, git, packages) are in `AGENTS.md`, imported above; they are not repeated here.
