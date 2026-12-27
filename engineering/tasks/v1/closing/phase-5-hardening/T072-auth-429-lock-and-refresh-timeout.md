# T072 · قفل أزرار الدخول على 429 وtimeout الـrefresh

Status: Done Depends on: none

## Required

### What

Audit finding B3 and B1 (2026-12-23, Ziad: "اشتغل").

1. A 429 from login, register, reset-password and forgot-password locks the submit button and shows a countdown from
   `Retry-After` (a minute when the header is missing, because the API's auth limit is per minute). Before this only
   forgot-password locked, and it showed the seconds once.
2. The session refresh call uses the same 30 second timeout as sign-in (`AUTH_TIMEOUT_MS`, now in `auth-constants.ts`).
   A refresh cut at 15 seconds may already have rotated the token on the server; the lost reply made the next refresh
   look like reuse. The backend adds a grace window at the same time; this only lowers the chance.

### Acceptance Criteria

- After a 429 the button is disabled, `retryAfter` counts down once a second, and a click sends nothing.
- At zero the form works again. Other errors never lock the form.
- The refresh request is cut at 30 seconds, not 15.

## Implemented

- `useRetryWait` + `readRetryWaitSeconds` (`auth-screens/use-retry-wait.ts`), used by the four auth forms.
- `AUTH_TIMEOUT_MS` moved to `auth/auth-constants.ts`, re-exported from `auth-client.ts`; `auth-session.ts` passes it to the refresh client.
- Tests: `use-retry-wait.test.tsx`, a login 429 test.

## Deviations

- The countdown ticks (the old forgot-password text showed the seconds once); the coordinator asked for a countdown.

## Bugs

None recorded.
