# V2-02 · register: رد 202 موحّد بدل 409 للإيميل الموجود

Status: To Do Depends on: AlAsmaPro V2-02
Pair: AlAsmaPro V2-02

## What

From Notion "Version 2" (قرارات Ziad اللي اتأجّلت): register يرجّع 409 للإيميل الموجود. البديل: رد 202 موحّد +
إيميل لصاحب العنوان. Frontend side: the register form's result.

## Why

مخاطرة مقبولة في V1 (تسريب وجود الحساب)، قرار Ziad المؤجّل.

## How

Not planned yet.

From code (c225f6b):

- `src/modules/auth-screens/components/register-form.tsx` calls `getAuthApi().register` and then shows the success
  panel (`registerSuccessTitle`, `registerSuccessDescription`) with `ResendConfirmation` (flag `resend-confirmation`).
  No automatic sign-in.
- `src/modules/auth/api/auth-api.ts` `register()` returns `requireBody(data)`: it expects the 201
  `RegisterResponse { userId, email, emailConfirmed }`.
- A 409 shows `apiErrors.codes.auth_email_taken` from `src/i18n/messages/ar.json` («هذا البريد الإلكتروني مسجّل لدينا
  بالفعل…»).

## Acceptance Criteria

- [ ] The form shows the same result for a new and an existing email.

## Blockers

- AlAsmaPro V2-02 not built: `POST /auth/register` still answers 201 or 409 in the synced `openapi.json`.

## Open Questions

- Q1: What body does the 202 carry, and does the success panel keep the resend action? -> Answer: unanswered (Ziad)
- Q2: Is `auth_email_taken` removed from `ar.json` once the API stops sending it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
