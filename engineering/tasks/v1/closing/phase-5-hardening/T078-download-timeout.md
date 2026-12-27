# T078 · timeout 60 ثانية لتنزيلات PDF وCSV

Status: Done Depends on: none

## Required

### What

Audit finding M3 (2026-12-23): the order PDFs (drawn on the server) and the report CSV and print pages used the default
15 second admin client, so a busy server cut a download that would have finished. They now use `getAdminDownloadApiClient`
(60 seconds, same refresh and correlation id). The failure toast of both download paths already names the failure and the
button comes back, so the user retries by pressing it again.

### Acceptance Criteria

- Order documents (invoice, shipping label, receipt) and the report CSV and print page go through the 60 second client.
- Everything else keeps the 15 second client.

## Implemented

- `getAdminDownloadApiClient`, `DOWNLOAD_TIMEOUT_MS` in `auth-client.ts`, exported by the auth module; used by
  `admin-order-documents-api.ts` and `reports-api.ts` (CSV and html).
- Test: `auth-client.test.ts`; the two screen tests mock the new client.

## Deviations

- `downloadBlob` still revokes the object URL right after the click (works in all current browsers); not changed.

## Bugs

None recorded.
