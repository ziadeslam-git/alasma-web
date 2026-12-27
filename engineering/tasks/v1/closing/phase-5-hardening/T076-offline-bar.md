# T076 · شريط «لا يوجد اتصال»

Status: Done Depends on: none

## Required

### What

Audit finding M5 (2026-12-23): nothing in the app knew about a lost connection, so every action ended as a 15 or 30 second
timeout with a generic text. A slim bar at the top of every page (storefront, account, admin, auth) now says there is no
connection while the browser is offline, and goes away by itself when it returns.

### Acceptance Criteria

- Offline: a `role="status"` bar with the Arabic text; online: nothing is drawn.
- Opening a page while offline shows the bar at once (the server render says online, so hydration never mismatches).
- No axe violation.

## Implemented

- `useOnlineStatus` (`shared/hooks`, `useSyncExternalStore` on `online`/`offline`), `OfflineBar` (`shared/layout/offline-bar`),
  mounted once in the root layout; text `site.offline` in `ar.json`.

## Deviations

- `navigator.onLine === true` does not prove internet access; the bar only reports the reliable case (offline).

## Bugs

None recorded.
