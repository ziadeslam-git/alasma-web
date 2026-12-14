# T015 · Audit log user filter

Status: To Do
Depends on: none
Pair: backend (delivered)
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item F-B4

## What

A user select in the audit log toolbar, filled from `GET /admin/staff/options`.

## Why

Admins need to filter the log by user.

## How

1. Add the call in `audit-api.ts` (not there on 2026-12-14).
2. Select in the toolbar, URL state.
3. Tests.

## Acceptance Criteria

- [ ] Choosing a user filters the list; the choice survives reload.

## Blockers

None.

## Open Questions

None.

## Reuse

`data-table` filter bar.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
