# T053 · كارت المفضلة بالغلاف الكامل وتحسين شكل صفحات الدخول

Status: Done Depends on: T049

## Required

### What

Ziad (2026-12-17): the wishlist card still showed a white box around a small cover, and the login page looked poor.

### Acceptance Criteria

- The wishlist card is the catalog card: the cover fills the card edge to edge (owner decision), also for one book.
- The auth pages (login, register, reset…): a white card with a soft shadow on the cream panel; on a phone a slim green brand
  band with the logo above the card; the brand quote no longer leaves one word alone on a line.
- Screenshots at 390 and 1280.

## Implemented

- `book-card.tsx`: a card with a remove slot (the wishlist) no longer gets the white tile; only `isTile` (search results) does.
- `auth-split.tsx` and `.module.css`: the phone brand band (`.phoneBrand`), the cream form panel, a wider quote;
  `auth-card.module.css`: the white card.

## Where

- `src/modules/catalog/components/book-card.tsx`
- `src/modules/auth-screens/components/auth-split.tsx`, `auth-split.module.css`, `auth-card.module.css`

## Acceptance

- [x] Wishlist cover fills the card — evidence: screenshot with one book at 1280.
- [x] Login card, phone band, quote — evidence: screenshots at 390 and 1280; all gates and 2452 tests pass.

## Notes

- The search-results card still uses the white tile (the frame's `.sc`); it contradicts the owner decision and is left for his call.
- The login frame (`design/Login.dc.html`) has no card and no phone band: this is an owner-requested departure from it.

## Bugs

None recorded.
