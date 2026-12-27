# T075 · error.tsx في الأدمن والحساب وcorrelation id لطلبات العميل

Status: Done Depends on: none

## Required

### What

Audit findings M1 and M2 (2026-12-23).

1. A crash while rendering an admin or account screen used to fall to the root `error.tsx`, which drops the shell
   (sidebar, header). Both areas now have their own boundary that keeps the shell and shows the retry.
2. Customer requests (`getApiClient`, the upload client, the auth client and the session refresh) now send
   `X-Correlation-Id`, like the admin client, so a failure a customer reports can be found in the API log. A boundary that
   catches an `ApiError` shows its correlation id as the reference code (a server render error still shows its digest).

### Acceptance Criteria

- `(admin)/admin/error.tsx` and `(account)/error.tsx` render the retry and no shell of their own; the raw message is never printed.
- Every customer request carries a valid, unique correlation id.

## Implemented

- `src/app/(admin)/admin/error.tsx`, `src/app/(account)/error.tsx`, `ErrorContent` reference = digest or correlation id.
- `auth-client.ts` / `auth-session.ts` pass `createCorrelationId`.
- Tests: `(admin)/admin/error.test.tsx` (both boundaries), `auth-client.test.ts`.

## Deviations

- No client-side error beacon or monitoring service (decided against for now; the coordinator's order, 2026-12-23).

## Bugs

None recorded.
