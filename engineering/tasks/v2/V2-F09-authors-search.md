# V2-F09 · البحث في صفحة المؤلفين

Status: To Do Depends on: —

## What

The search field on the authors list (flag `authors-search`).

## Why

- `features.ts`: "GET /authors has no search parameter".
- Main spec: no line asks for a search box on the authors page. Closest (client document): «- إتاحة البحث عن الكتب باسم
  المؤلف.»

## How

Not planned yet.

From code (c225f6b): `src/modules/authors/components/authors-view.tsx` wraps the field in
`FeatureGate feature="authors-search"`; `GET /authors` takes `page` and `pageSize` only.

### Screens and API

| Screen / route            | Component(s)       | Endpoint (METHOD path)                     | Fields shown (from the response)                                                                                                    | States                                                    |
| ------------------------- | ------------------ | ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Authors list · `/authors` | `authors-view.tsx` | `GET /api/v1/authors` (`page`, `pageSize`) | `AuthorListItemDto`: `name`, `slug`, `photoUrl`, `shortBio`; no `q` (Q2). Only the admin list `GET /api/v1/admin/authors` takes `q` | loading; empty; no results; error; soon: `authors-search` |

## Acceptance Criteria

- [ ] The field filters through the API with the query kept in the URL.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Which backend change adds the search parameter? -> Answer: unanswered (Ziad)
- Q2: The contract: a `q` parameter on the public `GET /authors`? No AlAsmaPro V2 task covers it. -> Answer: unanswered
  (Ziad)

## Bugs

None recorded.
