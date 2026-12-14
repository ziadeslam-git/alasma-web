# V2-13 · تغيير إجباري لكلمة مرور SuperAdmin عند أول دخول

Status: To Do Depends on: AlAsmaPro V2-13
Pair: AlAsmaPro V2-13

## What

From Notion "Version 2" (دين تقني مؤجّل): تغيير إجباري لكلمة مرور SuperAdmin عند أول دخول. Frontend side: after the
first sign-in, the owner is held on a change-password step before the dashboard.

## Why

Deferred technical debt: the seeded SuperAdmin keeps its first password until someone changes it by hand.

- Main spec (V2 page, دين تقني مؤجّل): «تغيير إجباري لكلمة مرور SuperAdmin عند أول دخول.»

## How

Not planned yet: Notion gives no approach.

From code (c225f6b):

- `src/modules/auth-screens/components/login-form.tsx` sends a signed-in user to `next` (same-site path) or home;
  staff go to `/admin` by role (BRD B9). Nothing checks for a required password change.
- Password change exists only for the signed-in user: `src/modules/account/components/change-password-form.tsx` on
  `POST /api/v1/auth/change-password`.
- `GET /me` (`MeResponse`) has no field that asks for a password change.

### Screens and API

| Screen / route     | Component(s)     | Endpoint (METHOD path)    | Fields shown (from the response)                                                                                                      | States                                                                     |
| ------------------ | ---------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Sign-in · `/login` | `login-form.tsx` | `POST /api/v1/auth/login` | reply `AuthResponse`: `accessToken`, `expiresAt`, `user` (`AuthUserResponse` `roles` for the staff redirect); must-change marker = Q2 | submitting; error; redirect to the change step when the marker is set (Q2) |

| Screen / route                                           | Component(s)                        | Endpoint (METHOD path)              | Fields shown (from the response)                                                                                    | States                                                                                                |
| -------------------------------------------------------- | ----------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Forced change step · new page or `/account/profile` (Q1) | `change-password-form.tsx` (reused) | `POST /api/v1/auth/change-password` | body `ChangePasswordCommand` `currentPassword`, `newPassword`; reply `AuthResponse` (new token, other sessions end) | submitting; error (400 rules); blocked: `/admin` stays closed until done; permission: SuperAdmin only |
|                                                          |                                     | `GET /api/v1/me`                    | `MeResponse` (`roles`, `permissions`); no must-change field today (Q2)                                              |                                                                                                       |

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
