# T062 · «عرض الأدمن» في شريط الطلبات

Status: Done Depends on: —

## Required

### What

The orders sub-navigation of the frame has a pill «عرض الأدمن» (`design/AdmOrderLimited.dc.html`). Ziad (2026-12-18) asked what
it is and what its page should contain.

### Why

What the frame shows (read from the file): `AdmOrderLimited` is the SAME order page as `AdmOrder` (same title, books table,
totals, customer, shipping, timeline), drawn for a limited admin (the side sheet says «أدمن · مراجع»). The only visible
differences are in the header actions: «طباعة» plus a dark «رفع تنبيه للمالك» button instead of the owner's confirm and
cancel actions. So it is a role variant of the order page, not a separate screen with its own content.

That variant already exists in the code: `/admin/orders/{id}` disables the transition buttons for a user without the
permission, shows the amber lock note («صلاحيتك: مدير... ويمكنك إضافة ملاحظة ورفع تنبيه») and shows «رفع تنبيه للمالك» when the user
has `Orders.RaiseAlert` and the alerts flag is live (`admin-order-details-page.tsx`, `raise-alert-dialog.tsx`).
Screenshot of the limited view (Orders.View only): `limited-1280.png` in the report.

## Open Questions

1. What should «عرض الأدمن» do?
   - A (recommended): remove the pill. The limited view is the order page itself for a role without the permissions; a pill
     that links to it would open the same page. Nothing is lost.
   - B: keep the pill as a link to the first order's page "as a limited admin" (needs a fake role switch: not recommended).
   - C: a real list of "orders waiting for the owner" (orders where a reviewer raised an alert). This is a new screen and needs
     a backend list endpoint; plan it separately if wanted.
2. If A: should the mobile menu line stay out too? (It is already out since T058.)

## Implemented

Ziad (2026-12-18): «عرض الأدمن» is drawn only for an admin with limited permissions. `OrdersSubNav` now draws the pill only when the user
has neither `Orders.ChangeStatus` nor `Orders.Cancel`; the owner and full admins never see it. The pill opens the orders list (there is
no separate screen). Tests: a view-only admin sees it, an admin with both permissions does not.

## Open Questions (answered)

→ Show the pill only to limited admins (Ziad, 2026-12-18).
→ Open question left: what the pill should open (it opens the list for now, same as «كل الطلبات»).

## Bugs

None recorded.
