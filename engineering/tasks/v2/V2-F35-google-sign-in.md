# V2-F35 · تسجيل الدخول بجوجل (Gmail)

Status: Blocked Depends on: AlAsmaPro V2-35
Pair: AlAsmaPro V2-35

## What

A «الدخول بحساب Google» button and its callback on the login and register screens, only if Ziad says yes to
AlAsmaPro V2-35 Q1 and AlAsmaPro V2-35 delivers the API side. No Google sign-in exists in the code today, on either
side.

## Why

- Ziad's request in the Claude task thread, 2026-12-14 (store ↔ AlAsma.Admin integration), R5: «في شوية تعديلات كده
  في فكرة الايدنتيتي … هناك في تسجيل بالجيميل … في الاسماء ادمن مفيش الكلام ده، احنا اللي بنعمل الحسابات بايدينا».
- AlAsmaPro V2-35 Q1 asks whether Gmail sign-in on the store is wanted (options: add to store · not now; no
  recommendation, it is Ziad's product call). This task exists only because Ziad mentioned Gmail sign-in; it is not a
  decision to build it.
- The store ↔ AlAsma.Admin link itself is backend-to-backend (AlAsmaPro V2-32 … V2-34) and needs no screen.

## How

Not planned: waits on AlAsmaPro V2-35 Q1 and on AlAsmaPro V2-35.

From code (7cd1cf5):

- `src/app/(auth)/login/page.tsx:14-21` renders `LoginForm` inside `AuthCard`; `src/app/(auth)/register/page.tsx:9-14`
  renders `RegisterForm`. Routes `/login` and `/register` are in `src/shared/config/routes.ts:8-9`.
- `src/modules/auth-screens/components/login-form.tsx:25-153` is email + password only: it signs in through
  `useAuth().login` (`login-form.tsx:26`), then follows a safe `?next` path (`login-form.tsx:38-40`); the submit button
  and the register link are at `login-form.tsx:132-151`.
- `src/modules/auth-screens/components/register-form.tsx:25-186` posts `getAuthApi().register` (`register-form.tsx:58`);
  the submit button and the login link are at `register-form.tsx:175-183`.
- `src/modules/auth/api/auth-api.ts:19-25`: the only sign-in calls are `POST /api/v1/auth/login` and
  `POST /api/v1/auth/register`; the synced `src/shared/lib/api/openapi.json` has no Google or external-login route.
- No Google or OAuth package in `package.json`; feature keys `auth-login` and `auth-register` are `live`
  (`src/shared/config/features.ts:84-85`) and no key exists for Google sign-in.

If AlAsmaPro V2-35 Q1 is yes, grooming adds: the button on both screens behind a new feature key (`soon` until the
pair is Done), the callback route, and the states below, all from the contract that AlAsmaPro V2-35 defines.

### Screens and API

| Screen / route   | Component(s)                 | Endpoint (METHOD path)                                         | Fields shown (from the response) | States                                |
| ---------------- | ---------------------------- | -------------------------------------------------------------- | -------------------------------- | ------------------------------------- |
| Login · `/login` | `login-form.tsx`, `AuthCard` | Google sign-in: no route, Q1 (AlAsmaPro V2-35 not planned yet) | —                                | redirecting; error; soon: new key, Q1 |

| Screen / route         | Component(s)                    | Endpoint (METHOD path)                                         | Fields shown (from the response) | States                                                                   |
| ---------------------- | ------------------------------- | -------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------ |
| Register · `/register` | `register-form.tsx`, `AuthCard` | Google sign-in: no route, Q1 (AlAsmaPro V2-35 not planned yet) | —                                | redirecting; error; account already exists with that email: Q1; soon: Q1 |

## Acceptance Criteria

None until AlAsmaPro V2-35 Q1 is answered and AlAsmaPro V2-35 is planned.

## Blockers

- Waits on AlAsmaPro V2-35 Q1 (Gmail sign-in on the store: wanted?), unanswered (Ziad).
- AlAsmaPro V2-35 is Blocked on that question and has no contract; nothing is in the synced `openapi.json`.

## Open Questions

- Q1: The contract from AlAsmaPro V2-35 (route, callback, what happens when the Google email already has a store
  account). (only if AlAsmaPro V2-35 Q1 is yes) -> Answer: unanswered (Ziad)

## Bugs

None recorded.
