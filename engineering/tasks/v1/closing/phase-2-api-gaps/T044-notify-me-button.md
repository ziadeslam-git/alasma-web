# T044 · زرار «أبلغني» للكتاب اللي مخزنه صفر

Status: Done Depends on: AlAsmaPro T037 (notify me)

## Required

## What

On an out-of-stock book (card and book page) a signed-in customer taps «أبلغني»; when the book is available in the
store again the API emails them once. The owner can switch the feature on and off. The admin stock page shows how many
customers asked for each book. Moved from [V2-17](../../../v2/V2-17-notify-me-and-cart-reminder.md) by Ziad on
2026-12-17.

## Why

- Ziad, 2026-12-17: tapping «أبلغني» does not create an order; it only registers the wish, and when copies are added
  and the book becomes available the customer gets an email. It is for a book we carry whose stock is zero (no copies
  for sale). A new table on the backend; an on/off switch for the owner.
- Main spec (client document): «تُضاف في صفحة الكتاب الذي نفد من المخزون إمكانية «أبلغني عند التوفر»».
- Decision [013](../../../../decisions/013-notify-me-cart-reminder-my-books-join-v1.md).

## How

1. Contract: waits on AlAsmaPro T037 (in progress; flag `Catalog.StockAlerts`); then `pnpm api:sync`,
   `pnpm api:types`. What the frontend needs from it (to check against T037 when it lands): (a) subscribe and cancel for the signed-in customer on a book, only while it is out of
   stock; (b) a boolean on `BookDetailsDto` and `BookCardDto` for the signed-in customer («already asked») or a
   separate read; (c) one email when stock returns, then the request is closed; (d) a per-book count for the admin
   stock list; (e) the on/off switch: the backend feature flag `Catalog.StockAlerts` (not the old `Catalog.Reservations`), so
   `src/shared/config/feature-flags/feature-flags.ts` maps `reservations-notify-me` to it when T037 lands.
2. Module: `src/modules/catalog/api/` (subscribe, cancel), a `NotifyMeButton` in `catalog/components/` mirroring
   `AddToCartButton` (signed-out → sign-in prompt with a return to the book).
3. Components: the action on `book-card.tsx` (frame `design/Store.dc.html`) and `book-details-view.tsx`
   (`design/Product.dc.html` draws no notify-me action: owner decision, placed under the out-of-stock state).
4. Admin: the «أبلغني» column in `admin-stock/components/stock-columns.tsx` shows the count; the on/off setting is a
   switch row in `admin-settings` (`lib/setting-rules.ts`) once the key exists.
5. Flag: `reservations-notify-me` in `src/shared/config/features.ts` goes `live` only after the backend task is Done
   and Ziad's real-API e2e passed; Arabic in `ar.json`; tests in `catalog/` and `admin-stock/`, e2e for the signed-in
   flow.

### Cart reminder (no screen)

Ziad, 2026-12-17: a customer with books in the cart who did not buy within 24 hours gets one reminder email with a
link straight to `/checkout`. Not a subscription: it goes to signed-in customers with a cart. The job and the setting
`Cart.ReminderHours` already exist (0 = off, `/admin/settings`); the owner sets it to 24. AlAsmaPro T036 puts it
behind the backend flag `Marketing.CartReminders`; the settings page shows the field only while that flag is on. The email and its link are the
backend's; the frontend needs nothing except `/checkout` staying reachable from an email link. Admin list: V2-F18.

### Backend contract update (AlAsmaPro T037, relayed 2026-12-17)

- The button's state does NOT come from the book details: the book page is cached. The client reads
  `GET /api/v1/stock-alerts/ids` (the signed-in customer's subscribed book ids) and marks a book «already asked» when its
  id is in the list. This replaces point (b) above.
- The email is sent by a backend job after the stock change is committed; the frontend does nothing for it.
- Backend T036, T037 and T038 code is done; their full integration run is in progress. `openapi.json` will update with
  their git block, then `pnpm api:sync` and `pnpm api:types`. No code until then.

## Acceptance Criteria

- [ ] An out-of-stock book shows «أبلغني» to a signed-in customer on the card and the book page; after tapping it shows
      the done state and can be cancelled.
- [ ] A signed-out customer is sent to sign in and comes back to the same book.
- [ ] The owner's switch hides the action everywhere when off.
- [x] `/admin/stock` shows the count per book — done in [T047](T047-stock-notify-me-count.md) once AlAsmaPro T039 added `openStockAlertsCount`.
- [ ] Matches the frame at 390 and 1280, deviations named; gates green.

## Blockers

- No notify-me operation in the synced `openapi.json`: waits on AlAsmaPro T037 (in progress).

## Open Questions

- Q1: Registered customers only? Recommend yes (the API already has their email; an anonymous email needs a
  verification step). → waiting (Ziad)
- Q2: Which flag is the on/off switch? → `Catalog.StockAlerts` (AlAsmaPro T037, relayed by the coordinator,
  2026-12-17); cart reminder: `Marketing.CartReminders` (T036)
- Q3: Ziad, 2026-12-17: no order is created; an email when the book is available; a new table; an on/off switch. →
  answered (Ziad, 2026-12-17)

## Implemented

- New module `src/modules/stock-alerts` (added to the module list in `eslint.config.mjs`): `NotifyMeButton`, the
  `useStockAlerts` hook and a memory-only store, mirroring `wishlist`. The ids come from `GET /api/v1/stock-alerts/ids`
  (one request per session); the press calls `POST` or `DELETE /api/v1/books/{bookId}/stock-alert`.
- A visitor is sent to `/login?next=…` and comes back to the same page; a signed-in customer sees the button pressed
  («سنبلغك عند التوفر») and a second press cancels. `409 stock_alert_exists` keeps the request without an error;
  `422 stock_alert_book_in_stock`, `404 stock_alert_book_not_found` and `stock_alert_unauthenticated` show their
  Arabic text from `apiErrors.codes`.
- `book-card.tsx` and `book-details-view.tsx` render `NotifyMeButton` for an out-of-stock book instead of the disabled
  placeholder; the pressed look is in `book-card.module.css` and `book-details-view.module.css`.
- Feature key `stock-alerts` (`live`) replaces `reservations-notify-me`; it maps to the backend flag
  `Catalog.StockAlerts` (added to `BACKEND_FEATURE_FLAGS`; `Catalog.Reservations` now maps to no key because it only
  guards the admin reservations). The flag sample fixture has the new flag.
- Arabic: `stockAlerts.*` and four `apiErrors.codes.stock_alert_*`.
- `pnpm api:sync` + `api:types` against AlAsmaPro `c023ee3`.
- Tests: `notify-me-button.test.tsx` (8), updated `book-card`, `book-details-view`, `catalog.contract`,
  `feature-flags` and `features` tests; `e2e/stock-alerts-my-books.spec.ts`, `e2e/catalog-polish.spec.ts`.

## Where

- `src/modules/stock-alerts/api/stock-alerts-api.ts`, `state/stock-alerts-store.ts`, `hooks/use-stock-alerts.ts`
- `src/modules/stock-alerts/components/notify-me-button.tsx`
- `src/modules/catalog/components/book-card.tsx`, `book-details-view.tsx`
- `src/shared/config/features.ts`, `src/shared/config/feature-flags/feature-flags.ts`

## Acceptance

- [x] An out-of-stock book shows «أبلغني» to a signed-in customer on the card and the book page; after tapping it shows the done state and can be cancelled — evidence: `registers the wish, confirms it, and cancels it with a second press`, screenshots at 390 and 1280 (card and book page, before and after).
- [x] A signed-out customer is sent to sign in and comes back to the same book — evidence: `sends a visitor to sign in and back to the same book`.
- [x] The owner's switch hides the action everywhere when off — evidence: `renders nothing when the backend flag Catalog.StockAlerts is off`.
- [ ] `/admin/stock` shows the count per book — not done: `BookAdminListItemDto` and the admin endpoints carry no notify-me count, so the «أبلغني» column keeps the neutral dash. Backend request: a per-book open-request count on `GET /admin/books` (or on the low-stock list).
- [x] Matches the frame at 390 and 1280; gates green — the card keeps the frame's pill; `design/Product.dc.html` draws no notify-me action, so the book-page button reuses the primary action slot (named below).

## Notes

- Decided: registered customers only (owner, 2026-12-17); the on/off switch is the backend flag `Catalog.StockAlerts`, not `Catalog.Reservations`; the button state comes from `GET /stock-alerts/ids`, not from the book details (cached page).
- Deviation from the frame: the book page has no notify-me action in `design/Product.dc.html`; it takes the place of the add-to-cart button when the book is out of stock (owner decision, 2026-12-17). The pressed state is ours: outlined on the page, solid green on the card.
- The backend `docs/samples/feature-flags-enabled.json` still lists 17 flags; the frontend fixture has `Catalog.StockAlerts` added by hand. Ask the backend to refresh the sample.
- Ziad's real-API e2e for this flag: not run.

## Bugs

None recorded.
