# T015 · فلتر المستخدم في سجل التدقيق

Status: Done Depends on: —

## Required

From the plan, المرحلة B, row B-4 ← F-B4: a staff list under `Audit.View`, so the audit log can be filtered by user.
Backend Task 2 (Done): `GET /admin/staff/options` → `{ items: [{ id, name, role }] }`. An admin with `Audit.View` but
without `Users.View` could not filter before.

## Implemented

Done 2026-12-15.

- `listStaffOptions` in `src/modules/admin-audit-log/api/audit-api.ts` now makes one call to
  `GET /api/v1/admin/staff/options` instead of one `GET /admin/users` per staff role. A failed call still hides the
  filter (`use-log.ts`).
- The `userId` filter in the URL and the request was already in place and is unchanged.

## Where

- `src/modules/admin-audit-log/api/audit-api.ts`
- Tests: `admin-audit-log.test.tsx` (the three staff-filter cases on the new endpoint), `e2e/admin-audit-log.spec.ts`

## Acceptance

- [x] The select is filled from `/admin/staff/options` in one call — evidence: `admin-audit-log.test.tsx`
- [x] Choosing a user filters the list and survives reload — evidence: «sends the search text and the chosen staff
      member as q and userId»
- [x] Gates: format, typecheck, lint, lint:css, api:check, 2394 unit tests, build; e2e `admin-audit-log` 24 passed

## Notes

- Deviations from the frame: none; no screen changed.

## Bugs

None recorded.
