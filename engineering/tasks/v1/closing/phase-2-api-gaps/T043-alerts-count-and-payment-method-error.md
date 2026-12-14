# T043 · عداد تنبيهات الداشبورد ورسالة قفل طريقتي الدفع

Status: Blocked Depends on: AlAsmaPro commit removing `openAlerts` and adding `payment_method_required`

## What

1. `action-cards.tsx` reads `openAlerts`, which the backend is removing from the dashboard summary.
2. Saving settings with both payment methods closed returns 422 `payment_method_required`, with no Arabic text.

## Why

`pnpm api:sync` after the backend commit would break the dashboard card's type, and the settings screen would show a
generic error. Source: the backend thread, 2026-12-14.

## How

1. Read `openAlertsCount` (`number | null`) in `src/modules/admin-dashboard/components/action-cards.tsx`.
2. Add `payment_method_required` to `apiErrors.adminCodes` in `src/i18n/messages/ar.json`.
3. After the backend commit: `pnpm api:sync`, `pnpm api:types`, `pnpm api:check`.
4. Tests: the card with a number and with `null`; the settings error text.

## Acceptance Criteria

- [ ] The dashboard card shows `openAlertsCount`, and is right when it is `null`.
- [ ] Closing both payment methods shows the Arabic message.
- [ ] Gates green.

## Blockers

The backend commit is not pushed yet.

## Open Questions

None.

## Bugs

None recorded.
