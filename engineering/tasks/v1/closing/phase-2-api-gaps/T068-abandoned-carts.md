# T068 · شاشة السلات المتروكة

Status: Done Depends on: AlAsmaPro T050

## Required

### What

`/admin/carts`: a read-only list of customers who left books in the cart (`GET /api/v1/admin/abandoned-carts`), reached from
the orders sub-navigation pill «السلات المتروكة» and the menu line of the same name. Permission `Carts.View` (grantable, not an Admin default).

### Acceptance Criteria

- Table: customer (name, email), books count, value (the server subtotal), last activity, reminder state; paging and the idle-hours filter live in the URL.
- The pill and the menu line link to the page and are hidden without `Carts.View` (menu) .

## Implemented

- Module `admin-carts` (api, hook, columns, page, css, test), route `src/app/(admin)/admin/carts/page.tsx`, nav item `carts`, `ADMIN_PERMISSIONS.cartsView`, `ar.json` (`admin.abandonedCarts`, nav label), shell tests updated (35 items).

## Deviations

- The frame's totals strip (value, reminders sent, recovered) and the «أرسل تذكيرًا» button have no API, so they are not drawn.

## Bugs

None recorded.
