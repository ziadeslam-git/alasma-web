# T045 · صفحة «كتبي» (الكتب اللي اشتراها العميل)

Status: Blocked Depends on: AlAsmaPro T038 (`GET /api/v1/me/books`)

## What

A customer page «كتبي» that lists the books the customer bought, restored to the account menu (it was hidden). Moved
from [V2-F14](../../../v2/V2-F14-reading-goal-and-my-books.md) by Ziad on 2026-12-17. The reading-goal card stays V2.

## Why

- Ziad, 2026-12-17: the «كتبي» page that was taken out of the profile area must be built.
- It reverses the «كتبي» half of decision [005](../../../../decisions/005-welcome-and-my-books-v2.md); see decision
  [013](../../../../decisions/013-notify-me-cart-reminder-my-books-join-v1.md).

## How

Which endpoint can serve it (checked against `src/shared/lib/api/openapi.json`, 2026-12-17):

- `GET /api/v1/orders` gives `OrderListItemDto` with only `itemsCount`: no books.
- `GET /api/v1/orders/{id}` gives `OrderItemDto` lines (`bookId`, `title`, `isbn`, `type`): one call per order, and the
  UI would have to merge and de-duplicate. Rejected: N calls, and the UI must not aggregate.
- So it waits on AlAsmaPro T038 (in progress): `GET /api/v1/me/books`, the books of the customer's orders that are
  Delivered with the payment Approved. The exact fields and paging are read from `openapi.json` when it lands.

Then: `pnpm api:sync`, `pnpm api:types`; `src/modules/account/api/`, `hooks/`; a page `src/app/(account)/account/my-books/page.tsx`
(thin), `routes.accountMyBooks`; flag `my-books` `hidden` → `live` (the nav entry in
`account/components/account-nav.tsx` stops being a `#my-books` placeholder); empty state «ما اشتريتش كتب لسه» with a
link to the store; reuse the book grid and card of the wishlist page; tests and an e2e.

## Acceptance Criteria

- [ ] «كتبي» is in the account menu and opens `/account/my-books`.
- [ ] It lists each purchased book once, with its cover, title, author and a link to the book.
- [ ] Empty, loading and error states; no tokens or personal data in storage.
- [ ] 390 and 1280 screenshots, deviations named; gates green.

## Blockers

- `GET /api/v1/me/books` is not in the synced contract yet: waits on AlAsmaPro T038 (in progress).

## Open Questions

None.

- Q1: Which orders count as «bought»? → Delivered with the payment Approved only (owner, 2026-12-17; matches AlAsmaPro T038)
- Q2: Layout? → reuse the wishlist grid (owner, 2026-12-17); there is no frame for the page

## Bugs

None recorded.
