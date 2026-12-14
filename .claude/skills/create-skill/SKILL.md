---
name: create-skill
description: Use when the owner asks to create, add or change a skill in this repo ("/create-skill", "اعمل skill"), or when the same prompt keeps being repeated across tasks and should become a skill.
---

# Create a skill

## Rules

- A skill is one instruction file for a kind of work that repeats; written once, any new agent can use it.
- Project skill is the default here: `.claude/skills/<name>/SKILL.md`, saved in the repo, because it is tied to this repo's tasks and docs.
- Personal skill (`~/.claude/skills/<name>/SKILL.md`) only for a habit that fits all of the owner's projects; ask before making one.
- Folder name = `name` = kebab-case verb-noun (`plan-task`).
- Frontmatter holds `name` and `description` only. The description starts with "Use when ..." and names the triggers (the words or `/name` the owner uses), so the agent can pick it automatically and the owner can call it explicitly.
- Body: `## Rules` (strict, imperative, one line each), then `## Steps` (numbered, in order). The steps are the core: they replace the prompt you would repeat.
- A file the skill writes with a fixed shape gets a template beside it: `templates/<thing>.template.md`, referenced by relative path.
- Keep it short (about 60 lines); point to docs and `.claude/rules/` by real path instead of copying them.
- A skill adds to `AGENTS.md`, `CLAUDE.md` and `.claude/rules/`; it never relaxes them.
- Zero assumptions while writing it: ask what triggers it, where it lives, and what it must never do.
- Skills are editable: when a real run shows something missing or wrong, update the skill and its template in the same change and tell the owner what changed.

## Steps

1. Ask the owner: what work repeats, what triggers it, project or personal, what it must never do. Wait for answers.
2. Check `.claude/skills/` for a skill that already covers it; extend that one instead of adding a second.
3. Copy `templates/SKILL.template.md` to `.claude/skills/<name>/SKILL.md`; fill the frontmatter, Rules and Steps.
4. If the skill writes a file with a fixed shape, write its template first in `templates/`, so everyone produces the same shape.
5. Add one line for the skill to the skills list in the `## Engineering system` section of `CLAUDE.md`.
6. Run `pnpm exec prettier --write .claude CLAUDE.md` so `pnpm format:check` stays green.
7. Test it on one real task; note what the agent did wrong, skipped or asked twice; fix the skill.
8. Report: the files written with line counts, and what the test run showed.
