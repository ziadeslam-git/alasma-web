# T018 · Per-admin permissions page and staff request review page

Status: To Do
Depends on: none
Pair: backend BE-1, BE-4 (delivered)
Related decisions: none
Source: Notion "V1 Closing Plan" (https://app.notion.com/p/431d82e8642881d7a550d52a88aedf3f), read 2026-12-14, item FE-2, FE-5 (12-11 plan)

## What

One admin's page shows each permission with a switch, its source (role or exception) and its history. A review page lists staff requests by status, compares, edits then approves, or rejects with a reason.

## Why

The owner wants to grant and remove permissions per admin and keep the final say on staff requests.

## How

1. Check what `team/[id]` and `book-requests` already do.
2. Plan the missing part only.

## Acceptance Criteria

- [ ] Per-admin switches change the effective permissions; review actions work.

## Blockers

None.

## Open Questions

- Q1: `admin/team/[id]` and `admin/book-requests` pages exist. What is missing, if anything? -> Answer: unanswered

## Reuse

Admin team and book-requests modules.

## Bugs

None recorded.

## Log

- 2026-12-14: imported from the V1 Closing Plan.
