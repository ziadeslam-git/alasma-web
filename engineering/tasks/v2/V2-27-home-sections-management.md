# V2-27 · إدارة أقسام الصفحة الرئيسية (FR-CMS-01)

Status: To Do Depends on: AlAsmaPro V2-27
Pair: AlAsmaPro V2-27

## What

Backend item: إدارة أقسام الصفحة الرئيسية (جزء الأقسام من FR-CMS-01), deferred in Week 5. Frontend side: the admin
screen that orders and hides the home sections (`design/AdmHome.dc.html`, sheet entry `homeSections`), and the home
page reading that order.

## Why

- Design Coverage Audit 7b: backend request `GET/PUT /admin/home-sections` (key, title, source, bookCount, isVisible,
  sortOrder).
- V1 Closing Plan, ملاحظات Ziad 2026-12-13: «⏸ محتاج باك: … أقسام الرئيسية»; V1 closing
  [T038](../v1/closing/T038-admin-screens-waiting-on-backend.md) lists it.

## How

Not planned yet; the audit gives the request shape above.

From code (c225f6b): `src/modules/admin-shell/nav/nav-config.ts` has `{ key: 'homeSections', page: 'pages', soon:
true }`; the home page order is fixed in code.

## Acceptance Criteria

- [ ] Saving the order or visibility changes the public home page after reload.
- [ ] The screen matches `design/AdmHome.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-27 not built: no `/admin/home-sections` in the synced `openapi.json`.

## Open Questions

- Q1: Is the audit's shape the one AlAsmaPro V2-27 will build? -> Answer: unanswered (Ziad)
- Q2: Which permission guards it (Content.Manage?) -> Answer: unanswered (Ziad)

## Bugs

None recorded.
