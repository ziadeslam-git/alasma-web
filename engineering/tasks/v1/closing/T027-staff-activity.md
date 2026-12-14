# T027 · جدول نشاط الموظف (FE-6 من خطة 12-11)

Status: Done Depends on: — Track: V1 closing · FE-6 (2026-12-11)

## Required

From the plan: FE-6 جدول نشاط الموظف (بعد BE-5) داخل صفحة الموظف.
Approved decision 4: جدول نشاط لكل موظف: ضاف إيه وعدّل إيه، وحالة كل طلب.
Backend BE-5: GET /admin/publisher-staff/{id}/activity (Roles.Manage) → {staff, counts:{pending,approved,rejected},
requests}.

## Implemented

A drawer on the publisher staff page shows one member's totals and latest requests.

## Where

- `src/modules/admin-users/components/staff-activity-drawer.tsx`, opened from `publisher-staff-page.tsx`.
- `src/modules/admin-users/api/publisher-staff-api.ts` — `getStaffActivity` on
  `GET /admin/publisher-staff/{id}/activity`.

## Acceptance

- [x] One member's activity with the status of each request — evidence: `staff-activity-drawer.tsx`.
- [ ] Unit test — no test for the drawer found at 3e4c54d.

## Notes

No test covers `staff-activity-drawer.tsx`.

## Bugs

None recorded.
