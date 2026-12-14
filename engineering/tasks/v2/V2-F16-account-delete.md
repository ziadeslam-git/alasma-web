# V2-F16 · حذف الحساب

Status: To Do Depends on: —

## What

The delete-account action in the profile danger zone (flag `account-delete`).

## Why

- V1 Closing Plan §5 (فرونت soon): «حذف الحساب».

## How

Not planned yet.

From code (c225f6b): `src/modules/account/components/danger-zone.tsx` wraps it in
`FeatureGate feature="account-delete"`; `/me` has `get` and `put` only.

## Acceptance Criteria

- [ ] Deleting asks for confirmation, calls the API, signs the customer out and lands on the home page.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: What happens to orders and reviews of a deleted account? -> Answer: unanswered (Ziad)
- Q2: Does deleting need the password again? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
