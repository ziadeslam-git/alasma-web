# T058 · تفاصيل الطلب كشاشة عايمة من أيقونة العين

Status: Done Depends on: —

## Required

### What

Ziad (2026-12-17): the admin mobile menu listed «تفاصيل طلب» and «عرض الأدمن», both only opened the orders list, and «الشحن» was
inert although the zones screen exists. The order details open as a floating sheet over a blurred backdrop when the eye icon
(or the row) is pressed; the full page stays reachable by its URL.

### Acceptance Criteria

- The two duplicate lines are gone from the phone menu; «الشحن» links to `/admin/shipping/zones`.
- The eye icon and the row open the order in a modal over the list (`?order=<id>` in the URL, other filters kept); Esc, the
  close button or the backdrop close it and drop `order` from the URL.
- The sheet has a link «فتح الصفحة كاملة» to `/admin/orders/<id>`, which still works on its own.

## Implemented

- `nav-config.ts`: removed `orderDetail` / `adminView`, `shipping` is live. `ar.json`: removed their labels, added
  `admin.orders.sheetTitle`, `sheetClose`, `openFullPage`.
- `admin-orders`: `lib/order-modal.ts` (URL helpers), `OrderViewLink`, `AdminOrdersPage` renders the shared `Modal`
  (blur backdrop, enter and exit animation, focus trap, Esc, reduced motion) with `AdminOrderDetailsPage embedded`
  (the sub-navigation is left out inside the sheet).
- Tests: `admin-orders-page.test.tsx`, `sheet-groups.test.ts`, and the e2e `admin-orders.spec.ts` and
  `admin-order-details.spec.ts` (open as a sheet, Esc closes, full page by URL).

## Where

- `src/modules/admin-orders/`, `src/modules/admin-shell/nav/nav-config.ts`, `src/i18n/messages/ar.json`

## Acceptance

- [x] The sheet opens from the eye and closes with Esc — evidence: `admin-order-details.spec.ts`; screenshots at 390 and 1280.
- [x] Menu lines removed and «الشحن» linked — evidence: `sheet-groups.test.ts`.

## Bugs

None recorded.
