# T070 · جرس إشعارات الأدمن

Status: Done Depends on: AlAsmaPro T050

## Required

### What

The bell of the admin top bar (inert until now) shows a red badge with the admin's unread new orders and opens a sheet with the
newest orders. Per admin, last 30 days, permission `Orders.View`.

### Acceptance Criteria

- Badge from `GET /admin/notifications/unread-count`, refreshed every minute while the tab is visible; a failed poll keeps the last number.
- Opening the bell lists `GET /admin/notifications?limit=20` (order number, customer, total, time; unread ones marked), each linking to the order sheet (`/admin/orders?order=ID`), then calls `POST /admin/notifications/read` and clears the badge.
- Hidden without `Orders.View`.

## Implemented

- `src/modules/admin-shell/notifications/` (api, `AdminNotifications`, css, test), wired in `admin-shell.tsx`; `ar.json` `admin.notifications`; the shell test now draws an enabled bell.

## Deviations

- The frame has no notification sheet; it reuses the top-sheet look of the search. The API sends only new orders, so no other notification types are drawn.

## Bugs

None recorded.
