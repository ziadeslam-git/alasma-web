# V2-F07 · «الأكثر بحثاً» في بحث الداشبورد

Status: To Do Depends on: —

## What

The «الأكثر بحثاً» section of the admin search (`design/AdmSearch.dc.html`).

## Why

- Week F3 مهمة 48: «البحث اتبنى من فريم AdmSearch على `GET /api/v1/admin/search` … «الأكثر بحثاً» مخفي (V2)».
- Design Coverage Audit 7c: deferred to V2.
- Main spec: no line asks for «الأكثر بحثاً». The admin search itself comes from (client document): «يمكن البحث عن
  الكتاب بهذا الكود من لوحة الإدارة للوصول السريع إلى بياناته ومخزونه ومبيعاته.»

## How

Not planned yet.

From code (c225f6b): `src/modules/admin-shell/search/` has no most-searched section and no flag; `GET /admin/search`
takes `q` and `limit` only.

### Screens and API

| Screen / route                           | Component(s)                                                                                               | Endpoint (METHOD path)                    | Fields shown (from the response)                                                                                                                                                                                              | States                                                            |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Admin search · top bar (all admin pages) | `src/modules/admin-shell/search/` (`admin-search*.tsx`, `search-api.ts`), frame `design/AdmSearch.dc.html` | `GET /api/v1/admin/search` (`q`, `limit`) | `AdminSearchDto`: `books` (`title`, `isbn`, `coverImageUrl`, `status`), `authors` (`name`), `customers` (`fullName`, `email`, `phone`, `isActive`), `orders` (`orderNumber`, `recipientName`, `status`, `total`, `createdAt`) | loading; empty; error; most-searched section: not drawn (no flag) |
|                                          |                                                                                                            | most searched terms: no route, Q2         | —                                                                                                                                                                                                                             |                                                                   |

## Acceptance Criteria

- [ ] The section shows the API's list as in `design/AdmSearch.dc.html` at 390 and 1280.

## Blockers

- No endpoint that records or returns searches; no backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Whose searches count (admins, customers or both), and over which period? -> Answer: unanswered (Ziad)
- Q2: The contract for the most-searched list (terms, counts, period). No AlAsmaPro V2 task covers it. -> Answer:
  unanswered (Ziad)

## Bugs

None recorded.
