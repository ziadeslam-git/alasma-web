# Conventions - alasma-web

Short form. The full rules are `AGENTS.md` (code, folders, API, Soon, task protocol) and `CLAUDE.md` (owner decisions,
frames). If these and they differ, they win.

## Contract (every task)

1. Do only the current task. Anything else goes under "Observed but not changed".
2. Never git add, commit, push, stash, reset, checkout, restore or clean. Never install packages: stop and name it.
3. `design/`, Notion and the backend repo are read-only.
4. Frames are ported, not redesigned (see [design-system/README.md](design-system/README.md)).
5. Build only on delivered backend; anything else is `soon`.
6. Never compute a price, discount, shipping or total. Numbers through `src/shared/lib/format`.
7. Arabic text only in `src/i18n/messages/ar.json`.
8. Cross-module imports only through `index.ts`. Paths only from `routes.ts`.
9. Every number in a report comes from a command you ran; otherwise "not run".

## Gates (CI order)

`pnpm api:check`, `pnpm typecheck`, `pnpm lint`, `pnpm lint:css`, `pnpm format:check`, `pnpm test`, `pnpm build`.
Playwright runs in its own CI job.

## Report sections (all required)

A files changed, B decisions and trade-offs, C commands run and results, D commands the owner must run with the
result that means success, E deviations, F open questions and Notion-versus-repo differences, G backend requests.

## Definition of Done

- [ ] Every acceptance criterion in the task file is met.
- [ ] Frame pixel diff at 390 and 1280 checked region by region (visual tasks).
- [ ] Gates above pass, or each one not run is named.
- [ ] Tests written next to the code; e2e updated when a flow changed.
- [ ] `features.ts`, `routes.ts`, `ar.json` updated where the task touches them.
- [ ] `/close-task` run: task file, week index and docs updated.
