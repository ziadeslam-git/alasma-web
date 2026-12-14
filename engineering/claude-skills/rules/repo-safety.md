# Repo safety

Restates the repo's own rules; it changes none of them and they win. Read `AGENTS.md` and `CLAUDE.md` first (`CLAUDE.md` starts with `@AGENTS.md`).

- Git and installs: "FORBIDDEN: git add/commit/push/stash/reset/checkout/restore/clean, installing packages, running E2E_REAL_API specs, starting the API, editing next.config.ts (unless the task says so), stopping the dev server on port 3000." (AGENTS.md)
- "Never commit or push. Never print secrets." (AGENTS.md) Reading git log, diff, status and blame is allowed.
- A new package: "stop and report which one." (AGENTS.md)
- "Notion is read-only. design/ and the backend repo are read-only." (AGENTS.md)
- `design/`: "Never edit, move, delete or import from it." (AGENTS.md)
- Contract files `openapi.json` and `schema.d.ts`: "Never edit either file by hand" (AGENTS.md); use `pnpm api:sync` and `pnpm api:types`.
- `src/styles/tokens.css`: "Never edit it by hand" (AGENTS.md).
- Frames: "Never re-design, re-interpret or "build then compare"." Owner decisions outrank the frames: "If porting a frame would undo a decision of his or remove something that exists, leave it and ask." (CLAUDE.md)
- Scope: "Do only the current task. Anything else you notice goes under "Observed but not changed" in your report." (AGENTS.md)
- Report: sections A to G of the agent task protocol in AGENTS.md.
