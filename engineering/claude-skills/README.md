# Claude skills · alasma-web

The project's Claude Code rules, skills and templates. They implement the course loop (plan → groom → implement,
debug as a skill, human in the loop, zero assumptions) on top of [`AGENTS.md`](../../AGENTS.md) and
[`CLAUDE.md`](../../CLAUDE.md), which stay the binding repo rules and win wherever a file here differs.

## How Claude Code loads them

- At session start Claude Code reads `CLAUDE.md` (its first line `@AGENTS.md` imports `AGENTS.md`). Its first
  section, "Session start: the reading route", sends the session down
  [`rules/reading-route.md`](rules/reading-route.md): rules → [`engineering/README.md`](../README.md) → the task whose
  turn it is → the task file → only the sources it touches → the skill.
- Skills: Claude Code discovers skills only under `.claude/skills/<name>/SKILL.md`. Each of those files is a stub that
  keeps the skill's frontmatter (`name`, `description`) and one line: "This skill lives in
  `engineering/claude-skills/skills/<name>/SKILL.md`. Read that file now and follow it exactly." The `description`
  starts with "Use when ..." and names the triggers, so a skill runs when the owner types `/<name>` or when the
  request matches the description. The real body and its templates live here.
- Rules: plain Markdown files in [`rules/`](rules/). They are not loaded by themselves; `CLAUDE.md` names them, and
  every skill cites the rule it applies by path (`engineering/claude-skills/rules/<rule>.md`).
- Templates: each skill's `templates/` folder holds the fixed shape of the file it writes; the skill names it by
  relative path.

## Rules

| Rule                                                     | What it says                                                                                                                          | When it applies                               |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| [`reading-route.md`](rules/reading-route.md)             | The one reading path: what to read first, how to find the task whose turn it is, which doc for which kind of work, what never to read | Every session, before any work                |
| [`working-method.md`](rules/working-method.md)           | `engineering/` is the memory: a task per piece of work, records before the report, one task at a time                                 | Every piece of work                           |
| [`no-assumptions.md`](rules/no-assumptions.md)           | Every unknown is a numbered open question with options and a recommendation; facts need a source                                      | Always; planning and grooming most of all     |
| [`task-workflow.md`](rules/task-workflow.md)             | Status values and flow, readiness gate, numbering, plan → groom → implement, one task In Progress                                     | Any status change or new task                 |
| [`docs-stay-current.md`](rules/docs-stay-current.md)     | Which doc to update for which change (BRD, TRD, ERD, architecture, design system, indexes)                                            | Every change that alters a decision or the UI |
| [`bugs-trace-to-tasks.md`](rules/bugs-trace-to-tasks.md) | One file per bug in `engineering/bugs/`, linked from the task; a failing test first                                                   | Every bug                                     |
| [`repo-safety.md`](rules/repo-safety.md)                 | Restates AGENTS.md: no agent git writes, no installs, read-only `design/`, contract and backend                                       | Always                                        |

## Skills

| Skill                                                    | When to use                                                                                    | Writes                                                                       | Template                                                                                       |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [`/plan-task`](skills/plan-task/SKILL.md)                | New frontend work, or a closing or V2 item that must become a `TXXX` task ("خطط"، "اعمل تاسك") | One planned task file and its README row; no code                            | [`task.template.md`](skills/plan-task/templates/task.template.md)                              |
| [`/groom-task TXXX`](skills/groom-task/SKILL.md)         | A task planned days ago, or other tasks landed since ("راجع التاسك")                           | The rewritten task; the groom report goes in the reply only                  | [`groom-report.template.md`](skills/groom-task/templates/groom-report.template.md)             |
| [`/implement-task TXXX`](skills/implement-task/SKILL.md) | A Ready task ("نفّذ")                                                                          | Code and tests bottom-up, gates, the converted task file, indexes, docs      | [`implemented-task.template.md`](skills/implement-task/templates/implemented-task.template.md) |
| [`/debug-task`](skills/debug-task/SKILL.md)              | An error, failing test, fetch error or wrong behaviour ("فيه bug")                             | Root cause, fix, a test that fails before and passes after, a `## Bugs` line | [`bug-entry.template.md`](skills/debug-task/templates/bug-entry.template.md)                   |
| [`/create-skill`](skills/create-skill/SKILL.md)          | A prompt that keeps repeating, or the owner asks for a skill ("اعمل skill")                    | A skill here, its stub in `.claude/skills/`, its templates, the index lines  | [`SKILL.template.md`](skills/create-skill/templates/SKILL.template.md)                         |

Ready prompts that start a session down the route, one per kind of work: [`prompts.md`](prompts.md).

Order of use: `/plan-task` → `/groom-task` (when stale) → `/implement-task`; `/debug-task` at any point. The loop and
the readiness gate are drawn in [`tasks/README.md`](../tasks/README.md#the-loop).

## How to add a skill

Run `/create-skill`. It:

1. Asks what repeats, the trigger words, and what the skill must never do.
2. Checks [`skills/`](skills/) for a skill that already covers it and extends that one instead.
3. Writes `engineering/claude-skills/skills/<name>/SKILL.md` from
   [`SKILL.template.md`](skills/create-skill/templates/SKILL.template.md), plus `templates/` for any file with a fixed
   shape.
4. Writes the stub `.claude/skills/<name>/SKILL.md`: the same frontmatter and the one pointer line.
5. Adds one line to the skills list in `CLAUDE.md` and one row to the Skills table above.
6. Runs `pnpm exec prettier --write .claude engineering/claude-skills CLAUDE.md`.

A new rule is a new file in [`rules/`](rules/), one imperative line per point, added to the Rules table above and to
the rules line in `CLAUDE.md`. A rule adds to `AGENTS.md` and `CLAUDE.md` and never relaxes them.
