# T018 · صفحة أدمن واحد وصفحة مراجعة الطلبات (FE-2 · FE-5 من خطة 12-11)

Status: Ready Depends on: —

## What

From the plan "📋 خطة التنفيذ الكاملة (2026-12-11)":

- FE-2 صفحة أدمن واحد (بعد BE-1): صلاحياته مجمّعة بالقسم، كل صلاحية بسويتش ومكتوب جنبها «من الدور» أو «استثناء»،
  وسجل التغييرات.
- FE-5 صفحة مراجعة الطلبات (بعد BE-4): قايمة الطلبات مع تبويبات الحالة، مقارنة القديم بالجديد، تعديل ثم قبول، رفض
  بسبب. بادج العدّاد في القايمة الجانبية والداشبورد.

Approved decisions 1 and 3: صلاحيات لكل أدمن لوحده؛ SuperAdmin يقدر يعدّل قبل ما يقبل، أو يرفض بسبب.

## Why

Ziad grants and removes permissions per admin, and keeps the final say on staff requests.

## How

Already in place at a693eae:

- FE-2: `admin/team/[id]` → `src/modules/admin-permissions/components/user-permissions-page.tsx`, tested in
  `user-permissions.test.tsx` (role or override per permission, Roles.Manage never on, reset one override, history
  from the audit log).
- FE-5: `admin/book-requests` → `src/modules/admin-book-requests/components/book-requests-page.tsx`, tested in
  `book-requests.test.tsx` (list with counts, URL filters, requested vs current values, approve, reject with reason).
  The counter shows in `src/modules/admin-books/components/books-sub-nav.tsx` (`/admin/book-requests/counts`).

Still open:

1. Edit before approve: the approve call sends no `changes` (the API takes `changes?`).
2. Counter badge in the sidebar and on the dashboard: `pendingBookRequests` from the summary is not used.

## Acceptance Criteria

- [x] Per-admin switches show role or override and save — evidence: `user-permissions.test.tsx`.
- [ ] The owner can edit the requested values before approving.
- [ ] The pending counter shows in the sidebar and on the dashboard.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
