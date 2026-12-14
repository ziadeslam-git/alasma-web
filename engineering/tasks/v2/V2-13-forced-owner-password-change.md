# V2-13 · تغيير إجباري لكلمة مرور SuperAdmin عند أول دخول

Status: To Do Depends on: AlAsmaPro V2-13
Pair: AlAsmaPro V2-13

## What

From Notion "Version 2" (دين تقني مؤجّل): تغيير إجباري لكلمة مرور SuperAdmin عند أول دخول. Frontend side: after the
first sign-in, the owner is held on a change-password step before the dashboard.

## Why

Deferred technical debt: the seeded SuperAdmin keeps its first password until someone changes it by hand.

## How

Not planned yet: Notion gives no approach.

From code (c225f6b):

- `src/modules/auth-screens/components/login-form.tsx` sends a signed-in user to `next` (same-site path) or home;
  staff go to `/admin` by role (BRD B9). Nothing checks for a required password change.
- Password change exists only for the signed-in user: `src/modules/account/components/change-password-form.tsx` on
  `POST /api/v1/auth/change-password`.
- `GET /me` (`MeDto`) has no field that asks for a password change.

## Acceptance Criteria

- [ ] A SuperAdmin flagged by AlAsmaPro V2-13 cannot reach `/admin` before changing the password.

## Blockers

- AlAsmaPro V2-13 not built: no such flag or response in the synced `openapi.json`.

## Open Questions

- Q1: Which screen holds the step: `/account/profile`'s form, or a new page? There is no frame for it.
  -> Answer: unanswered (Ziad)
- Q2: How does the API tell the frontend (a field in `/me`, or an error code on admin calls)? -> Answer: unanswered
  (Ziad)

## Bugs

None recorded.
