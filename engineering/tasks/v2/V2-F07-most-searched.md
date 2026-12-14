# V2-F07 · «الأكثر بحثاً» في بحث الداشبورد

Status: To Do Depends on: —

## What

The «الأكثر بحثاً» section of the admin search (`design/AdmSearch.dc.html`).

## Why

- Week F3 مهمة 48: «البحث اتبنى من فريم AdmSearch على `GET /api/v1/admin/search` … «الأكثر بحثاً» مخفي (V2)».
- Design Coverage Audit 7c: deferred to V2.

## How

Not planned yet.

From code (c225f6b): `src/modules/admin-shell/search/` has no most-searched section and no flag; `GET /admin/search`
takes `q` and `limit` only.

## Acceptance Criteria

- [ ] The section shows the API's list as in `design/AdmSearch.dc.html` at 390 and 1280.

## Blockers

- No endpoint that records or returns searches; no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Whose searches count (admins, customers or both), and over which period? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
