# T066 · «احجز الآن» للكتاب النافد

Status: Done Depends on: AlAsmaPro T049

## Required

### What

On an out-of-stock book, a «احجز الآن» button next to «أبلغني» opens a form (name, email, optional phone, quantity 1 to 20; guests allowed).
The shop emails the customer when the book is back, with a link to `/cart?add=<bookId>&qty=<n>`. The admin sees the requests in the
reservations area and can cancel an open one.

### Acceptance Criteria

- Button and form gated by the backend flag `Catalog.BookRequests` (feature `book-reservation-request`).
- 409 `reservation_request_exists`, 422 `reservation_request_book_in_stock` and validation errors show Arabic messages.
- `/cart?add=&qty=` adds the book once (qty capped at 20), then the address becomes `/cart`.
- `/admin/reservations` lists requests (open, converted, cancelled) with cancel; the panel hides itself if the API answers 404.

## Implemented

- New module `reservation-requests` (API, `ReserveNowButton`, tests); `book-details-view.tsx` draws it on the out-of-stock row.
- `cart`: `useAddFromLink` used by `CartPageClient`.
- `admin-reservations`: `reservation-requests-api.ts`, `ReservationRequestsPanel`.
- `features.ts`, `feature-flags.ts` (+ fixture), `eslint.config.mjs`, `ar.json`, contract synced (`api:sync`, `api:types`).

## Deviations

- Pending requests are not given a separate sub-nav page: they sit under the reservations list.
- The POST answers 204 in the contract (the description says 201): any 2xx is success.

## Bugs

None recorded.
