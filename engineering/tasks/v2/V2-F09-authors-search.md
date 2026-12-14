# V2-F09 · البحث في صفحة المؤلفين

Status: To Do Depends on: —

## What

The search field on the authors list (flag `authors-search`).

## Why

- `features.ts`: "GET /authors has no search parameter".

## How

Not planned yet.

From code (c225f6b): `src/modules/authors/components/authors-view.tsx` wraps the field in
`FeatureGate feature="authors-search"`; `GET /authors` takes `page` and `pageSize` only.

## Acceptance Criteria

- [ ] The field filters through the API with the query kept in the URL.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which backend change adds the search parameter? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
