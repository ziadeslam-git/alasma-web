# T015 · فلتر المستخدم في سجل التدقيق (F-B4)

Status: Ready Depends on: —

## What

From the plan, المرحلة B, row B-4 ← F-B4: قايمة موظفين تحت Audit.View. Why: فلتر المستخدم في سجل التدقيق. How:
options endpoint. Location: Users. Validation: select في التولبار.

Backend Task 2 (Done): GET /admin/staff/options: `{ items: [{id, name, role}] }` لفلتر المستخدم.

## Why

An admin with `Audit.View` but without `Users.View` cannot filter the log by user.

## How

Already in place at a693eae: the staff select, `userId` in the URL and the query (`admin-audit-log.test.tsx`: "sends
the search text and the chosen staff member as q and userId", "puts the chosen staff member into the URL", "hides
the staff filter when the staff cannot be listed").
Still open: `listStaffOptions` in `src/modules/admin-audit-log/api/audit-api.ts` calls `GET /admin/users` once per
staff role (needs `Users.View`), not `GET /admin/staff/options` (`Audit.View`), which is in the contract.

Steps: switch `listStaffOptions` to `/admin/staff/options`; update the test mocks; keep the hidden-filter fallback.

## Acceptance Criteria

- [ ] The select is filled from `/admin/staff/options` in one call.
- [ ] Choosing a user filters the list and survives reload (already covered).

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
