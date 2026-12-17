# T046 · صفحة إيقاف تذكيرات السلة

Status: Done Depends on: AlAsmaPro T036 (`POST /api/v1/cart-reminders/unsubscribe`)

## Required

### What

The link in the cart reminder e-mail (`/cart-reminders/unsubscribe?token=…`, built by the backend) opens a page that
stops the reminders for that customer. Asked by Ziad's coordinator on 2026-12-17.

### Why

- Decision [013](../../../../decisions/013-notify-me-cart-reminder-my-books-join-v1.md): the reminder is one e-mail after 24
  hours, so every e-mail must carry a working opt-out. The backend answers `POST /cart-reminders/unsubscribe` with
  `{ token }` and `204`; `400` for a bad token, `413`, `429`.
- It mirrors the newsletter page ([T007-era `UnsubscribeView`](../../../../../src/modules/newsletter/components/unsubscribe-view.tsx)).

### Acceptance Criteria

- The page asks for one press first (mail scanners open links on their own), then posts the token once.
- The token is removed from the address bar; success and an invalid-link message; Arabic errors for other failures.
- No design frame exists for the page: it uses `AuthCard` like the newsletter one. `noindex`, `no-referrer`.

## Implemented

- Route `/cart-reminders/unsubscribe` (`src/app/(auth)/cart-reminders/unsubscribe/page.tsx`).
- `CartReminderUnsubscribeView` in the `cart` module (`components/cart-reminder-unsubscribe-view.tsx`, exported from
  `index.ts`), posting to `/api/v1/cart-reminders/unsubscribe` through `getApiClient()`; `400` shows
  `cartReminderUnsubscribe.invalid`.
- Arabic: `cartReminderUnsubscribe.*`.
- Tests: `cart-reminder-unsubscribe-view.test.tsx` (2), `e2e/stock-alerts-my-books.spec.ts` (ask, post, done; invalid).

## Where

- `src/modules/cart/components/cart-reminder-unsubscribe-view.tsx`, `cart-reminder-unsubscribe.module.css`
- `src/app/(auth)/cart-reminders/unsubscribe/page.tsx`

## Acceptance

- [x] One press before the post; the token leaves the address bar — evidence: `posts the token only after the press, and clears it from the address`.
- [x] Success and invalid-link messages — evidence: the unit test and the e2e `an invalid reminder link says so`.
- [x] 390 and 1280 screenshots — viewed (ask and done states).

## Notes

- Deviation: no frame; same plain card as the newsletter opt-out.
- The reminder setting (`Cart.ReminderHours`, owner sets 24) and the backend flag `Marketing.CartReminders` need no frontend work beyond this page; the settings page already lists the field.
- Ziad's real-API e2e: not run (the token comes from a real e-mail).

## Bugs

None recorded.
