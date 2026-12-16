# V2-F21 · البحث وفلتر النوع في التنبيهات

Status: Done Depends on: —

## Required

## What

Wire the search field and the type filter on `/admin/alerts` to the API.

## Why

- Week F3 مهمة 25: «البحث وفلتر النوع قريباً (الـ API مفيهوش)».
- Main spec: no line names the alerts search or type filter. The source is Week F3 مهمة 25 above.

## How

From code (c225f6b):

- `src/modules/admin-alerts/components/alerts-page.tsx`: a disabled search input and a disabled type select with the
  soon tag; the comment says "the endpoint has only status".
- The synced contract now has `GET /admin/alerts` with `status`, `page`, `pageSize`, `q`, `type`, and `OrderAlertType`
  is already imported in `src/modules/admin-alerts/api/alerts-api.ts`.
- Same pattern as the status filter: URL state, debounce for `q`.

### Screens and API

| Screen / route           | Component(s)                       | Endpoint (METHOD path)                                                 | Fields shown (from the response)                                                                                                                                                                            | States                                                                                                                    |
| ------------------------ | ---------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Alerts · `/admin/alerts` | `alerts-page.tsx`, `alerts-api.ts` | `GET /api/v1/admin/alerts` (`status`, `q`, `type`, `page`, `pageSize`) | `OrderAlertDto`: `orderNumber`, `type` (`OrderAlertType`: `PaymentMismatch`, `SuspiciousOrder`, `CustomerIssue`, `Other`), `message`, `status`, `raisedByName`, `createdAt`, `resolvedAt`, `resolutionNote` | loading; empty; no results for `q`; error; permission: `Alerts.View` (`Alerts.Resolve` to resolve) + flag `Orders.Alerts` |
|                          |                                    | `PATCH /api/v1/admin/alerts/{id}/resolve`                              | body `ResolveAlertRequest`; reply `OrderAlertDto`                                                                                                                                                           |                                                                                                                           |

## Acceptance Criteria

- [ ] `q` and `type` go to `GET /admin/alerts` and stay in the URL.
- [ ] The soon tags are gone; unit tests in `admin-alerts.test.tsx` cover both filters.
- [ ] Screenshots at 390 and 1280 against `design/AdmAlerts.dc.html`.

## Implemented

- `/admin/alerts`: the search box and the type select are live and sit in the shared `FilterBar` with the status
  select. `q` (text, 300 ms debounce, 100 characters at most) and `type` (one of `OrderAlertType`) are URL state next to
  `status` and `page`; an unknown `type` in the URL is dropped.
- API: `listAlerts({ q, status, type }, page, pageSize)` → `GET /api/v1/admin/alerts` (`src/modules/admin-alerts/api/alerts-api.ts`),
  `useAlerts` keys its request on all three filters.
- With a search or a type set the empty table shows the "no results" state (`isFiltered`).
- The soon tags, the inert inputs and their CSS are removed; Arabic keys unchanged (`admin.alertsPage.search`,
  `typeFilter`, `types`).
- Tests: `admin-alerts.test.tsx` (two new), `e2e/admin-alerts.spec.ts` (one new).

## Where

- `src/modules/admin-alerts/api/alerts-api.ts`, `hooks/use-alerts.ts` — the filters in the request
- `src/modules/admin-alerts/components/alerts-page.tsx`, `alerts.module.css` — the filter bar
- `src/modules/admin-alerts/components/admin-alerts.test.tsx`, `e2e/admin-alerts.spec.ts` — proof

## Acceptance

- [x] `q` and `type` go to `GET /admin/alerts` and stay in the URL — evidence: `sends the search text and the type from the URL and shows the no-results state`, e2e `the search box and the type filter reach the API and stay in the URL`.
- [x] The soon tags are gone; unit tests cover both filters — evidence: the same tests plus `ignores an unknown type in the URL`.
- [x] Screenshots at 390 and 1280 — the page now uses the shared filter bar (same look as the other admin lists), checked at both widths on 2026-12-16; not a pixel match of `design/AdmAlerts.dc.html`.

## Notes

- Deviation from the frame: the frame draws its own toolbar; the shared `FilterBar` is used so the three filters behave like every other admin list, and it also shows a «مسح التصفية» button when a filter is set.
- Not changed: a type label now also appears in the select, so tests that look for it must scope to the table.
- When the backend added `q` and `type` is not in the repo history (squashed).

## Bugs

None recorded.
