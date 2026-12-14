@AGENTS.md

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

- Start of every session: read `engineering/README.md`, then only the task file and docs the work needs.
- Tasks live in `engineering/tasks/` by version and week (`F3-10` = Week F3 task 10; new tasks `T001`, ...).
  Every bug lives in `engineering/bugs/` and names the task it came from.
- Skills: `/plan-task`, `/groom-task`, `/implement-task`, `/close-task`, `/log-bug` (in `.claude/skills/`).
  A task is Done only after `/close-task` has updated the task file, its week index and every doc it changed.
- These skills add to the rules above and in `AGENTS.md` and never relax them: frames are still ported, agents
  still never commit or push, and the owner still commits.
