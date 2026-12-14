# V2-31 · مركز الإشعارات

Status: To Do Depends on: AlAsmaPro V2-31
Pair: AlAsmaPro V2-31

## What

Backend item: مركز الإشعارات (V1 Closing Plan §5). Frontend side: the customer notifications page of
`design/Notifications.dc.html`, the header bell and the account entry (flag `notifications-center`).

## Why

- V1 Closing Plan §5 (ميزات مؤجّلة V2): «مركز الإشعارات».
- `features.ts`: "V2: no notifications API (Task 41)".

## How

Not planned yet.

From code (c225f6b):

- `notifications-center` is `hidden`, so nothing shows: `src/modules/account/components/account-menu.tsx` reads it
  with `useResolvedFeatureState` for the bell, and `account-nav.tsx` gates the account entry.
- Mapped to backend flag `Orders.Alerts` (`feature-flags.ts`).
- Contract: only the admin `/admin/notifications-log` (sent emails); no customer notifications endpoint.

## Acceptance Criteria

- [ ] The page matches `design/Notifications.dc.html` at 390 and 1280, with read/unread state from the API.
- [ ] The flag moves from `hidden` only after AlAsmaPro V2-31 is Done and the real-API e2e passed on Ziad's machine.

## Blockers

- AlAsmaPro V2-31 not built.

## Open Questions

- Q1: Which events make a notification (order status, back in stock from [V2-17](V2-17-notify-me-and-cart-reminder.md),
  offers)? -> Answer: unanswered (Ziad)
- Q2: Is `Orders.Alerts` the right backend flag for the customer centre? -> Answer: unanswered (Ziad)
- Q3: Does the admin bell of the dashboard ([V2-F22](V2-F22-admin-orders-inert-controls-and-bell.md)) belong here?
  -> Answer: unanswered (Ziad)

## Bugs

None recorded.
