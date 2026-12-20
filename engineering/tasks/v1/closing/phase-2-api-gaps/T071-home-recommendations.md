# T071 · «مقترحة لك» للعميل في الرئيسية

Status: Done Depends on: AlAsmaPro T050

## Required

### What

A signed-in customer who bought books sees a «مقترحة لك» shelf at the top of the home page: `GET /api/v1/me/recommendations?limit=12`
(published, in stock books they do not own, sharing authors or categories with what they bought; same author counts more).
The API answers an empty list for a customer with no purchases.

### Acceptance Criteria

- Drawn only for a signed-in customer with at least one recommended book; a visitor, a new customer, an empty list or a failed call sees the home as before.
- Another account signing in on the same tab never shows the previous account's list.
- Behind the `home-recommendations` flag (live).

## Implemented

- `HomeRecommended` (client, `src/modules/home/components/home-recommended.tsx`) reusing `HomeBooksShelf`, placed right after the hero in `HomeView` (the admin's section order does not move it); `features.ts` key; `ar.json` `home.recommended`; contract re-synced.

## Deviations

- Rendered on the client after sign-in because the home page is static for everyone (ISR); the shelf appears a moment after the page.

## Bugs

None recorded.
