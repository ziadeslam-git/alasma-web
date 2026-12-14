---
name: implement-task
description: Use when the owner says "/implement-task TXXX", "نفّذ" or "implement" for a frontend task. Builds a Ready task bottom-up, ports the frame, runs the gates, then converts the task file and updates the indexes and docs.
---

# Implement a task

## Rules

- Reading route first: steps 1 to 3 of `engineering/claude-skills/rules/reading-route.md` before this skill's own reads, and nothing outside the route's step 4 table.
- Start only when Open Questions = 0 unanswered, every task in `Depends on` is Done (a backend `AlAsmaPro TXXX` only when its operation is in the synced contract), and the BRD/TRD decisions it relies on are decided. Otherwise stop: ask the missing questions or run `/groom-task`.
- Mark `Status: In Progress` (task file and README row) before the first code change.
- Build bottom-up, one layer at a time: API contract → module `api/` and hooks → components ported from the frame → route page → tests for each layer.
- Frames are code to port: copy `design/*.dc.html` markup and CSS values region by region; never redesign or "close enough" (`CLAUDE.md`). Owner decisions in `CLAUDE.md` win over the frame.
- Soon rule: anything without a delivered backend is `soon` in `src/shared/config/features.ts` and rendered through `FeatureGate`: no fake data, no API call, no live link.
- Follow `AGENTS.md` as written: tokens and logical properties only, Arabic only in `src/i18n/messages/ar.json`, no computed prices, MSW in tests only, API types only from `schema.d.ts`, `'use client'` only where needed.
- Only what the task says; anything else goes under "Observed but not changed". Reuse the code the task names; never write a second component or helper that does the same work.
- Mid-flight: on anything unexpected (a field missing from the contract, a frame region that does not match the task, a shared component that cannot render the frame, a change needed outside the task, a test failing for an outside reason) stop and ask: "found X; continue this way or not?" Never work around it.
- Verify with real numbers, in CI order: `pnpm api:check`, `pnpm typecheck`, `pnpm lint`, `pnpm lint:css`, `pnpm format:check`, `pnpm test`, `pnpm build`; the pixel diff at 390 and 1280 for any visible change. A gate the environment cannot run is "not run"; never work around it.
- Done only when every acceptance criterion has evidence (a test name, a screenshot or `path:line`).
- Closing is not optional ("الايجنت بينسى"): the task is Done only after the file is converted to the implemented format, the week README and `engineering/tasks/README.md` are updated, and every BRD/TRD/ERD/architecture/design-system section the work changed is updated.
- Never install a package (stop and name it), never weaken an assertion, never a git write.

## Steps

1. Load: the task file, its BRD/TRD sections, `engineering/ERD.md`, `engineering/architecture.md`, `engineering/conventions.md` (Definition of Done), `engineering/testing.md`, `engineering/design-system/README.md`, the frame region.
2. Gate check (first rule above). Not Ready → stop and say what is missing.
3. Audit: re-check every claim in How against the code, the contract and the frame. Drift since grooming → stop and ask.
4. Start state: `git status -s` shows no files outside this task; otherwise stop and report.
5. Set `Status: In Progress`; update the folder README row.
6. Build bottom-up:
   1. Contract: `pnpm api:sync` (copies `../AlAsmaPro/docs/openapi.json`), `pnpm api:types`, `pnpm api:check`. Never edit `openapi.json` or `schema.d.ts` by hand.
   2. Module: `src/modules/<feature>/api/`, `hooks/`, `schemas/`, `types.ts`, public `index.ts`; query keys in the one keys file; client from `getApiClient()`.
   3. Components: `src/modules/<feature>/components/`, ported from the frame region (CSS Modules, `var(--...)` tokens, 760px and 1000px breakpoints only).
   4. Page: `src/app/<group>/<route>/page.tsx` thin; path in `src/shared/config/routes.ts`; feature key in `src/shared/config/features.ts`; text and new `apiErrors` codes in `src/i18n/messages/ar.json`.
   5. Tests: Vitest `*.test.ts(x)` next to the code (MSW handler only for a real endpoint); Playwright spec in `e2e/` when the flow needs it.
7. Verify with the gates (Verify rule above) and the pixel diff; record the region table.
8. Tick each acceptance criterion with evidence. One unmet → the task stays In Progress; report why.
9. Convert the task file with `templates/implemented-task.template.md`: Required keeps the planned What, Why, How and Acceptance Criteria text; Implemented and Where come from the code you wrote; Notes keep the answered questions, where each decision now lives, and every frame deviation; Bugs stay.
10. Set `Status: Done`; update the week or folder README row and header count, and `engineering/tasks/README.md`.
11. Update every doc the work changed: `engineering/BRD.md`, `TRD.md`, `ERD.md`, `architecture.md`, `conventions.md`, `testing.md`, `design-system/README.md`, `engineering/README.md`. If none changed, say "no doc change" and why. Run `pnpm exec prettier --write` on them.
12. Report: sections A to G from `AGENTS.md`, plus acceptance evidence, the pixel-diff region table, docs updated, and the file list for the owner's commit.
