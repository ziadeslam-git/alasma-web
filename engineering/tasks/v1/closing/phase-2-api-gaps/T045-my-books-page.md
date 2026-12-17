# T045 · صفحة «كتبي» (الكتب اللي اشتراها العميل)

Status: Done Depends on: AlAsmaPro T038 (`GET /api/v1/me/books`)

## Required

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

## Implemented

- Route `/account/my-books` (`src/app/(account)/account/my-books/page.tsx`, thin, `noindex`, `force-dynamic`);
  `routes.accountMyBooks`.
- New module `src/modules/my-books` (added to the ESLint module list): `getMyBooks(page)` → `GET /api/v1/me/books`
  (48 per page), `MyBooksView` (loading, error with retry, `email_not_confirmed` banner, empty state with a link to the
  store, pagination) and `MyBookCard`. The page layout is the wishlist's (owner, 2026-12-17): 3 columns, 2 under 1000px.
- `MyBookCard`: the cover fills the card, title, authors, «آخر شراء» date, and «عدد النسخ» when more than one. It links to
  the book page. No price: `MyBookDto` has none.
- Feature key `my-books` is `live`; the account menu entry links to `/account/my-books` (the `#my-books` placeholder is
  gone).
- Arabic: `myBooks.*`.
- Tests: `my-books-view.test.tsx` (5), `account-profile.test.tsx` and `features.test.ts` updated,
  `e2e/stock-alerts-my-books.spec.ts` (list, axe, no sideways scroll).

## Where

- `src/modules/my-books/api/my-books-api.ts`, `components/my-books-view.tsx`, `my-book-card.tsx`, `my-books.module.css`
- `src/app/(account)/account/my-books/page.tsx`, `src/shared/config/routes.ts`
- `src/modules/account/components/account-nav.tsx`, `src/shared/config/features.ts`

## Acceptance

- [x] «كتبي» is in the account menu and opens `/account/my-books` — evidence: `account-profile.test.tsx`, screenshots.
- [x] It lists each purchased book once, with its cover, title, author and a link to the book — evidence: `lists each purchased book with its link, authors, date and copies`.
- [x] Empty, loading and error states; no tokens or personal data in storage — evidence: `shows the empty state…`, `shows the Arabic error with a retry…`; the module writes to no storage.
- [x] 390 and 1280 screenshots, deviations named; gates green — viewed (list and empty state).

## Notes

- Decided: «bought» = a Delivered order whose payment is Approved (owner, 2026-12-17; the API's rule); layout = the wishlist grid (owner, 2026-12-17).
- Deviation: there is no frame for the page; the card is the wishlist grid with the shop's cover rule. The card shows no price or cart action because the API sends none.
- Decision 005 is reversed for «كتبي» by [013](../../../../decisions/013-notify-me-cart-reminder-my-books-join-v1.md); the reading goal stays V2.
- Ziad's real-API e2e for `my-books`: not run.

## Bugs

None recorded.
