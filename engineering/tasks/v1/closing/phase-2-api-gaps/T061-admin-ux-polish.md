# T061 · تحسينات UX في الأدمن: العين، اللودينج، شيت الطلب، شريط الطلبات

Status: Done Depends on: —

## Required

### What

Ziad (2026-12-18): a hidden home section must be obvious, save buttons that wait on the API must show a loading state, the
order sheet must be laid out clearly and close at once, and the orders sub-navigation must lose «تفاصيل طلب».

### Acceptance Criteria

- Hidden section: the eye is crossed with a slanted line and is darker than before (tokens only).
- Save buttons of highlights, team picks and the dashboard goal use the shared `Button` loading state (spinner, disabled,
  `aria-busy`).
- The sheet is one column on a tinted ground with white panels and more spacing; X, Esc and the backdrop close it at once.
- The sub-navigation has no «تفاصيل طلب» pill; «الشحن» links to `/admin/shipping/zones`.

## Implemented

- `home-sections.module.css`: hidden eye = muted ink plus a slanted `::after` line.
- `Button loading` (already shared) is now used by `highlight-form`, `team-picks-form` and `goal-form`.
- `AdminOrdersPage`: the sheet closes from local state first and the URL catches up (the old close waited for a route
  replace); `order-details.module.css` `.embedded` styles (single column, `--pg` ground, spacing).
- `OrdersSubNav`: «تفاصيل طلب» removed, «الشحن» live; tests updated.

## Deviations

- «عرض الأدمن» and «السلات المتروكة» stay inert pills until their tasks. Other admin save buttons already used `loading`;
  only the three above did not.

## Bugs

None recorded.
