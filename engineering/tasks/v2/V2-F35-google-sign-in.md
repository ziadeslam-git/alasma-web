# V2-F35 · تسجيل الدخول بجوجل (Gmail)

Status: Dropped Depends on: AlAsmaPro V2-35
Pair: AlAsmaPro V2-35

Dropped on 2026-12-14 with its pair AlAsmaPro V2-35 (Dropped). Ziad, 17:50: «ان الادمن اللي هو بيشتغل على السيستم بتاع
الاسم ادمن، هو احنا اللي بنكريته واحنا اللي بنكريت المؤلفين … اما على المتجر انت فيك اصلا تكريت بالجيميل، وانا اديك
رول ان انت تبقى ادمن … او اسيبك ككاستمر عادي». "Gmail" meant registering on the store with a Gmail address, which
already works on the existing `/register` and `/login` screens (email and password, then email confirmation). So there
is no Google sign-in button to build. The sections below are kept as history.

## What

A «الدخول بحساب Google» button and its callback on the login and register screens, only if Ziad said yes to the
question of AlAsmaPro V2-35 (now removed) and AlAsmaPro V2-35 delivered the API side. No Google sign-in exists in the
code today, on either side.

## Why

- Ziad's request in the Claude task thread, 2026-12-14 (store ↔ AlAsma.Admin integration), R5: «في شوية تعديلات كده
  في فكرة الايدنتيتي … هناك في تسجيل بالجيميل … في الاسماء ادمن مفيش الكلام ده، احنا اللي بنعمل الحسابات بايدينا».
- AlAsmaPro V2-35 asked whether Gmail sign-in on the store was wanted (options: add to store · not now; no
  recommendation, it was Ziad's product call); his words of 17:50 above settled it. This task exists only because Ziad
  mentioned Gmail sign-in; it is not a decision to build it.
- The store ↔ AlAsma.Admin link itself is backend-to-backend (AlAsmaPro V2-32 … V2-34) and needs no screen.

## How

Not planned (dropped).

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

Had the answer been yes, grooming would have added: the button on both screens behind a new feature key (`soon`
until the pair is Done), the callback route, and the states below, all from the contract that AlAsmaPro V2-35 would
have defined.

### Screens and API

| Screen / route   | Component(s)                 | Endpoint (METHOD path)                             | Fields shown (from the response) | States                            |
| ---------------- | ---------------------------- | -------------------------------------------------- | -------------------------------- | --------------------------------- |
| Login · `/login` | `login-form.tsx`, `AuthCard` | Google sign-in: no route (AlAsmaPro V2-35 Dropped) | —                                | redirecting; error; soon: new key |

| Screen / route         | Component(s)                    | Endpoint (METHOD path)                             | Fields shown (from the response) | States                                                           |
| ---------------------- | ------------------------------- | -------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------- |
| Register · `/register` | `register-form.tsx`, `AuthCard` | Google sign-in: no route (AlAsmaPro V2-35 Dropped) | —                                | redirecting; error; account already exists with that email; soon |

## Acceptance Criteria

None (dropped).

## Blockers

None (dropped).

## Open Questions

None (dropped).

## Bugs

None recorded.
