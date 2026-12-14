# T005 · Confirm books[], itemsCount and suggestions against the schema

Status: Ready
Depends on: none
Pair: none
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-A5

## What

Read the schema against the code and report which of `books[]`, `itemsCount` and `suggestions` are wired.

## Why

This was never checked.

## How

1. Read `schema.d.ts` for the three fields.
2. Search the modules that read them.
3. Report a table; change nothing unless a follow-up task is planned.

## Acceptance Criteria

- [ ] A wired / not wired table with file paths.

## Blockers

None.

## Open Questions

None.

## Reuse

None needed.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
