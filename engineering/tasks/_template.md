# TXXX · <short title>

Status: To Do
Depends on: none
Pair: none
Related decisions: none
Frame: <design/Xxx.dc.html region, or none>
Source: <who asked, where, date>

## What

<One problem, in two or three sentences: what changes for whom, on which screen.>

## Why

<The reason, with its source (Notion page, owner decision, bug).>

## How

<Bottom-up steps, each naming the existing files to mirror:>

1. Contract: endpoint and fields in `openapi.json`; `pnpm api:sync`, `pnpm api:types` (no endpoint = `soon`)
2. Module API and hooks: `src/modules/<feature>/api`, cache tag if new
3. Components: ported from the frame region by region
4. Page: assembly in `src/app/...`
5. Config and text: `features.ts`, `routes.ts`, `ar.json`
6. Tests: unit next to the code, e2e in `e2e/`, screens at 390 and 1280

## Acceptance Criteria

- [ ] <observable result on the screen, with the API value it shows>

## Blockers

None.

## Open Questions

- Q1: <question> -> Answer: <unanswered | answer, who, date>

## Reuse

<Shared components, hooks and helpers this task reuses. "None found" only after searching.>

## Bugs

None recorded.

## Log

- YYYY-MM-DD: created by /plan-task.
