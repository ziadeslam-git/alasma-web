# V2-F21 · البحث وفلتر النوع في التنبيهات

Status: Ready Depends on: —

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

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.

## Notes

- Ready because the parameters are in `openapi.json` and nothing is open. The Notion task still calls it «قريباً»;
  when the backend added `q` and `type` is not in the repo history (squashed).
