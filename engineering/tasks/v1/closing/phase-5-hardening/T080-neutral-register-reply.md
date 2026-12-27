# T080 · رد التسجيل المحايد (202) في الفرونت

Status: Done Depends on: backend "neutral register reply" (AlAsmaPro, working tree 2026-12-23)

## Required

### What

The API now answers `POST /auth/register` with 202 `{email, emailConfirmed: false}` for a new and an existing email, no
`userId`, no 409 `auth_email_taken`; the owner of an existing account gets a notice email. The form must not reveal whether
the email exists.

### Acceptance Criteria

- After any 2xx the same "check your email" screen shows, with links to log in and to reset the password.
- The old API (201 with `userId`, 409 `auth_email_taken`) still works with this frontend, so the deploy order does not matter:
  the 409 shows the same screen. The live frontend before this change also works on a 202 (any 2xx is success, the body is
  read only as `{email, emailConfirmed}`), so either deploy order is safe.
- The 400 for a weak password and field errors are unchanged.
- `api:check` passes against the synced contract.

## Implemented

- `pnpm api:sync` + `api:types`: only the register operation changed (202, `RegisterResponse` without `userId`).
- `auth-api.ts` `register` reads nothing from the answer; `register-form.tsx` handles the legacy 409 as success
  (`LEGACY_EMAIL_TAKEN`) and the screen has the login and `registerForgotLink` links.
- `ar.json`: `auth_email_taken` text removed (no longer reachable as an error message), neutral success texts.
- Nothing else uses the register reply or `userId` from it (checkout does not call register; the `userId` in email-link
  pages is a different field).
- Tests: `auth-api.test.ts` (202, legacy 201), `register-form.test.tsx` (202 screen with links, legacy 409).

## Deviations

- The legacy 409 branch can be deleted once the new API is live everywhere.

## Bugs

None recorded.
