# T018 · صفحة أدمن واحد وصفحة مراجعة الطلبات (FE-2 · FE-5 من خطة 12-11)

Status: Done Depends on: —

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

## Implemented

Done 2026-12-15.

- Edit before approve: «تعديل قبل الموافقة» in the request drawer turns the plain-text and number rows into inputs
  (`changes-table.tsx`, `lib/edited-changes.ts`). The approval sends `changes` = the whole stored body with the typed
  values put back in their own type (so `rowVersion` and the lists stay as the staff member sent them); if nothing
  changed, it sends `{}` as before. An empty or non-numeric number field blocks the approval with a message.
- Counter in the sidebar: a pill on the «الكتب» group in the top nav, the icon rail and the phone sheet, from
  `GET /admin/book-requests/counts` (asked only with Roles.Manage; a failed call hides it). It is read again when the
  path changes, so it drops after the owner decides a request (`admin-shell/nav/use-pending-book-requests.ts`).
- Counter on the dashboard: a card «طلبات كتب بانتظار المراجعة» from `pendingBookRequests` of the summary, for
  Roles.Manage, hidden when the API sends `null`, linking to `/admin/book-requests`.

## Acceptance Criteria

- [x] Per-admin switches show role or override and save — evidence: `user-permissions.test.tsx`.
- [x] The owner can edit the requested values before approving — evidence: `book-requests.test.tsx`,
      `edited-changes.test.ts`, e2e `admin-book-requests`; screens at 1280 and 360 viewed
- [x] The pending counter shows in the sidebar and on the dashboard — evidence: `admin-shell.test.tsx`,
      `admin-dashboard.test.tsx`; screen of the nav viewed
- [x] Gates: format, typecheck, lint, lint:css, api:check, 2405 unit tests, build; e2e book-requests, dashboard, shell,
      nav, shell-pages 60 passed (shell 15 after the counts stub)

## Notes

- Decided: only plain text and number fields are editable. Lists (authors, categories), dates, yes/no and named
  values (status, kind) keep what the staff member sent; the owner rejects the request to change those. Reason: the
  API validates the body as the book operation does, and a retyped enum or id list is the likeliest way to send a body
  it refuses.
- The sidebar count uses the counts endpoint, not the dashboard summary, because the nav is on every page and the
  summary is heavy. The books sub-nav keeps its own count (unchanged).
- `e2e/admin-shell.spec.ts` now stubs the counts: the nav asks for it as soon as an owner signs in.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
