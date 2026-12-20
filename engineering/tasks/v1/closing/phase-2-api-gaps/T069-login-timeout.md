# T069 · مهلة طلب تسجيل الدخول على النت البطيء

Status: Done Depends on: none

## Required

### What

Login (and the other auth calls) use the browser client default timeout of 15 seconds (`defaultTimeoutMs`,
`src/shared/lib/api/browser-client.ts:36`, applied by `withTimeout` at line 51 through `AbortSignal.timeout`). On a slow
connection the request is cut at 15s, the client throws `ApiError` kind `timeout`, and the screen shows `apiErrors.kind.timeout`
(`ar.json`, "استغرق الطلب وقتاً أطول من المتوقع. حاول مرة أخرى."). The client never retries by itself.

The timeout exists so a hung request does not spin forever. The worry about locking the account is real on the server side:
the abort does not cancel the server work, so a login that did reach the API may still count as a failed or successful
attempt. Open question for the backend: does a timed-out (aborted) login count toward the lockout, and is login idempotent.

### Decision (Ziad, 2026-12-20; it replaces the earlier proposal)

Backend answer: the account locks only after 5 wrong passwords for 15 minutes; a request cut before it reaches the server
does not count. So a longer wait is safe.

1. Auth routes (login, register, forgot/reset password, confirm email) get a **30 second** timeout through a `timeoutMs`
   option on the auth client (same mechanism as `UPLOAD_TIMEOUT_MS`).
2. The submit button shows its loading state while the request is pending.
3. Clicking again while it is loading sends nothing and shows a gentle hint: «اهدى شوية».
4. When the request is still pending after **20 seconds**, show «تأكد من الاتصال بالإنترنت أو من سرعته».
5. On timeout (30s) show «تأكد من الاتصال بالإنترنت وجرّب تاني».
6. No automatic retry.

### Acceptance Criteria

- A login that answers in 25s succeeds; the 20s hint shows while waiting.
- A real hang ends with the timeout message after 30s.
- Extra clicks while loading send no second request and show the hint.
- No automatic retry added.

## Bugs

None recorded.

## Implemented

- `AUTH_TIMEOUT_MS` 30s and `getAuthTimeoutApiClient` in `auth-client.ts` (also used by `getAuthApi`); forgot/reset password and the confirm-email pages use it.
- `SubmitButton` (loading, calm hint on a click while busy, connection hint at 20s) in the login, register, forgot and reset forms; `getAuthErrorMessage` turns a timeout into «تأكد من الاتصال بالإنترنت وجرّب تاني».
- Not changed: no automatic retry.
