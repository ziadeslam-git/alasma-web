# V2-F18 · السلات المتروكة في الداشبورد

Status: To Do Depends on: —

## What

The admin abandoned-carts screen of `design/AdmCarts.dc.html` (sheet entry `abandonedCarts`).

## Why

- Week F3: «بره الأسبوع (مفيش API → Soon أو V2): سلات العملاء `/admin/carts`».
- V1 Closing Plan, ملاحظات Ziad 2026-12-13: «⏸ محتاج باك: … السلات المتروكة»; V1 closing
  [T038](../v1/closing/T038-admin-screens-waiting-on-backend.md) lists it.

## How

Not planned yet.

From code (c225f6b): `src/modules/admin-shell/nav/nav-config.ts` has `{ key: 'abandonedCarts', page: 'orders', soon:
true }`; a comment there says customer carts have no endpoint. No route under `admin/`.

## Acceptance Criteria

- [ ] The screen matches `design/AdmCarts.dc.html` at 390 and 1280, behind its permission.

## Blockers

- No `/admin/carts` endpoint in the synced contract.

## Open Questions

- Q1: Which backend item adds the list? The backend V2-17 file says the reminder job exists (off while
  `Cart.ReminderHours` is 0) and no admin route lists carts; see [V2-17](V2-17-notify-me-and-cart-reminder.md). ->
  Answer: unanswered (Ziad)
- Q2: Which permission guards it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
