# V2-F14 · هدف القراءة و«كتبي»

Status: To Do Depends on: —

## What

The reading-goal card in the account sidebar (flag `reading-goal`) and the «كتبي» library of bought books (flag
`my-books`).

## Why

- `features.ts`: "V2: no goal or progress API (Task 41)" and "V2: no purchased-books library API (Task 41)".
- Design Coverage Audit مهمة 65: «أغلب الفريم V2 بقرار Ziad».

## How

Not planned yet.

From code (c225f6b): both flags are `hidden`. `src/modules/account/components/account-shell.tsx` gates the goal card;
`account-nav.tsx` gates the entry, whose link is the placeholder `#my-books` (no route).

## Acceptance Criteria

- [ ] «كتبي» lists the customer's books from the API; the goal card shows progress from the API.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: «كتبي»: delivered orders only, and is it tied to e-books (V2-F01)? -> Answer: unanswered (Ziad)
- Q2: Reading goal: how is progress counted? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
