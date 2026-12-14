# V2-F08 · فترات «الأكثر مبيعاً»

Status: To Do Depends on: —

## What

The week / month / all-time tabs on the best sellers page (flag `bestsellers-period`).

## Why

- `features.ts`: "the API has one 90-day ranking".

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/bestsellers-view.tsx` wraps the period tabs in
`FeatureGate badge="inline" feature="bestsellers-period"`; `GET /books/best-sellers` takes `limit` only.

## Acceptance Criteria

- [ ] Each tab shows the API ranking for its period.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Is a period parameter wanted, or are the tabs removed from the design? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
