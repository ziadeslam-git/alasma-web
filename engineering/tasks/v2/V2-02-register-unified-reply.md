# V2-02 · register: رد 202 موحّد بدل 409 للإيميل الموجود

Status: To Do Depends on: AlAsmaPro V2-02
Pair: AlAsmaPro V2-02

## What

From Notion "Version 2" (قرارات Ziad اللي اتأجّلت): register يرجّع 409 للإيميل الموجود. البديل: رد 202 موحّد +
إيميل لصاحب العنوان. Frontend side: the register form's result.

## Why

مخاطرة مقبولة في V1 (تسريب وجود الحساب)، قرار Ziad المؤجّل.

- Main spec (V2 page, قرارات Ziad اللي اتأجّلت): «register يرجّع 409 للإيميل الموجود | مخاطرة مقبولة (تسريب وجود
  الحساب). البديل: رد 202 موحّد + إيميل لصاحب العنوان.»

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

### Screens and API

| Screen / route         | Component(s)                              | Endpoint (METHOD path)                  | Fields shown (from the response)                                                                                                                                                                                 | States                                                                                                                                                                                  |
| ---------------------- | ----------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Register · `/register` | `register-form.tsx`, `ResendConfirmation` | `POST /api/v1/auth/register`            | body `RegisterCommand`: `fullName`, `email`, `phone`, `password`. Today 201 `RegisterResponse` (`userId`, `email`, `emailConfirmed`); the panel reads none of it and shows the typed email. Planned 202 body: Q1 | submitting; success panel (`registerSuccessTitle`); error: 400 field errors, 409 `auth_email_taken` until AlAsmaPro V2-02; soon: none (`auth-register`, `resend-confirmation` are live) |
|                        |                                           | `POST /api/v1/auth/resend-confirmation` | body `ResendConfirmationCommand` `email`; no body read                                                                                                                                                           |                                                                                                                                                                                         |

## Acceptance Criteria

- [ ] The form shows the same result for a new and an existing email.

## Blockers

- AlAsmaPro V2-02 not built: `POST /auth/register` still answers 201 or 409 in the synced `openapi.json`.

## Open Questions

- Q1: What body does the 202 carry, and does the success panel keep the resend action? -> Answer: unanswered (Ziad)
- Q2: Is `auth_email_taken` removed from `ar.json` once the API stops sending it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
