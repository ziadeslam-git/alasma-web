# T017 · Remove MSW handlers with no real endpoint

Status: To Do
Depends on: F3-36
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item C-2

## What

Delete every handler in `src/mocks` that has no real endpoint.

## Why

Unused handlers.

## How

1. List handlers vs `openapi.json`.
2. Delete the extra ones.
3. `pnpm test` green.

## Acceptance Criteria

- [ ] No handler without an endpoint; tests pass.

## Blockers

After the real-server smoke (F3-36).

## Open Questions

None.

## Reuse

None.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
