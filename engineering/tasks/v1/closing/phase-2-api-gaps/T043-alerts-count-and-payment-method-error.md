# T043 · عداد تنبيهات الداشبورد ورسالة قفل طريقتي الدفع

Status: Done Depends on: AlAsmaPro `payment_method_required` and removal of `openAlerts`

## Required

- What: `action-cards.tsx` read `openAlerts`, which the backend removes from the dashboard summary; 422
  `payment_method_required` had no Arabic text.
- Why: the next contract sync would break the card, and the settings screen showed a generic error. Source: the
  backend thread, 2026-12-14.

## Implemented

- The dashboard alerts card reads `openAlertsCount` and is hidden when the API sends `null`.
- `apiErrors.adminCodes.payment_method_required` in `src/i18n/messages/ar.json`.
- Contract synced (`openAlerts` removed). Done 2026-12-14.

## Where

- `src/modules/admin-dashboard/components/action-cards.tsx`
- `src/shared/lib/api/openapi.json`, `schema.d.ts`

## Acceptance

- [x] The card shows `openAlertsCount` and handles `null` — evidence: `admin-dashboard.test.tsx` «hides the alerts
      card when the API sends no count»
- [x] Closing both payment methods shows the Arabic message — evidence: `admin-settings.test.tsx` «says why when both
      payment methods would be closed»
- [x] Gates green: format, typecheck, lint, lint:css, 2392 unit tests, api:check, build; e2e `admin-dashboard` 30
      passed

## Notes

- The contract was copied from the backend working folder; on 2026-12-14 that change was not yet on `origin/master`.

## Bugs

None recorded.
