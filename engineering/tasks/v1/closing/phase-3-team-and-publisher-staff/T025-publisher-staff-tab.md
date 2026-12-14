# T025 · تبويب موظفي دور النشر (FE-3)

Status: Done Depends on: — Track: V1 closing · FE-3 (2026-12-11)

## Required

From the plan: FE-3 تبويب موظفي دور النشر (بعد BE-2): إضافة موظف، اختيار دار أو أكتر، إيقاف.
Backend BE-2 delivery: GET /admin/publisher-staff، POST /admin/publisher-staff {name, email, phone?, publisherIds (1
لـ 50)}، PUT /admin/publisher-staff/{id}/publishers؛ 409 users_email_taken، 422 publisher_staff_publisher_not_found
وpublisher_staff_own_publisher؛ Roles.Manage.

## Implemented

The tab lists staff with their publishers, creates an account with chosen publishers (never the house), replaces
the publishers, and disables an account.

## Where

- `src/app/(admin)/admin/team/publishers/`, `src/modules/admin-users/components/publisher-staff-page.tsx`,
  `publisher-staff-modal.tsx`, `publisher-staff-columns.tsx`, `src/modules/admin-users/api/publisher-staff-api.ts`.
- `publisher-staff.test.tsx` — "creates the account with the chosen publishers and never offers the house
  publisher", "asks for at least one publisher and sends nothing without one", "shows a taken email under the email
  field", "replaces the publishers of an account with exactly the chosen list", "disables an active account after a
  confirmation", "is closed to someone without Roles.Manage".

## Acceptance

- [x] Add, choose publishers, disable — evidence: `publisher-staff.test.tsx`.

## Notes

None.

## Bugs

None recorded.
