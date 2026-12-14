@AGENTS.md

## Session start: the reading route

Before any work, follow [`engineering/claude-skills/rules/reading-route.md`](engineering/claude-skills/rules/reading-route.md)
step by step: rules → `engineering/README.md` → the task whose turn it is (`engineering/tasks/README.md` → Now) → the
task file → only the sources the task touches → the skill. Never read outside the route; ask instead.

## Owner decisions outrank the design frames

Ziad's explicit decisions win over `design/*` and over the frame rule below. Never "fix" these back to the frame, and
never report them as a mismatch:

- Store pages keep the cream page background (`--bg`), not the frame's `--pg`.
- A book card's cover fills the card; no white tile with an inset cover.

If porting a frame would undo a decision of his or remove something that exists, leave it and ask.

## Design frames are code to port (highest priority)

This rule wins over every other frontend rule and over any agent's own taste. Owner decision, final.

- `design/*.dc.html` (with `design/*.css`) are the FINAL design and the SOURCE CODE of every screen.
- COPY the frame's markup structure and CSS values (sizes, spacing, radii, colors, typography, breakpoints) region by
  region into our CSS Modules and TSX. Then only wire real data, routing, state and handlers.
- Never re-design, re-interpret or "build then compare". "Close to the frame" and "close enough" are failures.
- Reuse a shared component only if it renders the frame's exact markup and values. Otherwise restyle or replace it.
- Use a token only where it equals the frame's value. Otherwise add a token with the exact frame value and say so.
- Navigation, buttons, pages, navbar, sidebar and footer must be wired exactly as the frame's architecture shows.
  A target with no page or API yet uses the inert "soon" pattern, never a fake page.
- The ONLY allowed differences are missing API data and unavailable images. Name each one under Deviations.
- Verify with a pixel diff: Playwright screenshots of the frame and the built page, same data, at 390 and 1280. Inspect
  it region by region and fix every difference before reporting. Report the region table and the side-by-side images.

## Engineering system (task files and skills)

- Start of every session: the reading route above (`engineering/claude-skills/rules/reading-route.md`).
- Rules in `engineering/claude-skills/rules/`: reading-route, no-assumptions, task-workflow, docs-stay-current, bugs-trace-to-tasks, repo-safety.
  They add to this file and `AGENTS.md` and never relax them.
- Skills in `engineering/claude-skills/skills/` (Claude Code finds them through the stubs in `.claude/skills/`):
  - `/plan-task`: turn one request into one task file `TXXX`; asks instead of assuming; no code.
  - `/groom-task TXXX`: check a stale task against the code, contract, frames, BRD, TRD and earlier tasks; ask;
    rewrite it.
  - `/implement-task TXXX`: build a Ready task bottom-up from the frame, run the gates, convert the task file,
    update indexes and docs.
  - `/debug-task`: reproduce, find the root cause, fix under the repo rules, record it in the task's `## Bugs`.
  - `/create-skill`: create or change a skill in this repo.
- Frames are still ported, agents still never commit, push or install packages, and the owner commits.
