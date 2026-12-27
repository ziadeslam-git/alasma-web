# T077 · الرجوع بعد الدخول بالـquery string وdebounce موحد

Status: Done Depends on: none

## Required

### What

Audit findings M6 and L2 (2026-12-23).

1. `RequireAuth` (account, cart, checkout) and `AdminGate` built `?next=` from the path only, so a signed-out visitor who
   opened `/account/orders?page=2` or an admin deep link returned to the bare path. They now keep the query string. It is
   read from `window.location` inside the redirect effect (`shared/lib/routing/return-path.ts`) because `useSearchParams` would
   force a Suspense boundary on the statically rendered cart and checkout pages. `isSafeRedirectPath` still validates it at login.
2. `SEARCH_DEBOUNCE_MS = 300` was declared in 11 files. It now lives in `shared/config/timing.ts`; the three files that
   exported it re-export it.

### Acceptance Criteria

- Signed-out on `/account/orders?page=2`: redirect to `/login?next=%2Faccount%2Forders%3Fpage%3D2`; same for the admin gate.
- One definition of the search delay.

## Implemented

- `currentReturnPath`, `RequireAuth`, `AdminGate`; `SEARCH_DEBOUNCE_MS` in `shared/config/timing.ts`.
- Tests: `return-path.test.ts`, `require-auth.test.tsx`, `admin-gate.test.tsx` (query kept).

## Bugs

None recorded.
