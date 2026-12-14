# T014 · Audit log details modal

Status: To Do
Depends on: none
Pair: backend B-3 (delivered)
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-B3

## What

Clicking an audit row opens a modal with field / old / new, with loading, 404 and error states, under `Audit.View`.

## Why

Decided for V1.

## How

1. Wire the modal on `GET /admin/audit-logs/{id}`.
2. Tests for each state.

## Acceptance Criteria

- [ ] The modal shows the changes; 404 and errors are handled.

## Blockers

None.

## Open Questions

- Q1: `admin-audit-log/api/audit-api.ts` already calls `GET /admin/audit-logs/{id}`. Is the modal done? -> Answer: unanswered

## Reuse

`modal`, `data-table`.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
