# T074 · الـCSP: خريطة OSM في img-src (يفضل Report-Only)

Status: Done Depends on: none (enforcing waits for the console check below)

## Required

### What

Audit finding H2 (2026-12-23): the stores map loads tiles from `https://tile.openstreetmap.org`, which `img-src` did not
list, so enforcing the policy would have blanked the map. Ziad / coordinator: add the tiles and keep it Report-Only;
enforce only after the console check on the live site.

### Implemented

- `src/shared/config/map.ts` (`MAP_TILE_ORIGIN`, `MAP_TILE_URL`): used by `stores-map.tsx` and by `img-src`.
- Test: the policy names the tile origin and Cloudinary (`security-headers.test.ts`).
- The header is still `Content-Security-Policy-Report-Only` (decision D-CSP stays Open until the check).

### Console check on the live site (Ziad)

1. After the next deploy, open the production site in Chrome, DevTools (F12), tab Console. Type `CSP` in the filter box
   (or look for lines starting «[Report Only] Refused to ...»).
2. Visit, with the console open: home, a book page, the books list, cart, checkout up to the payment step, login,
   `/where-to-find` (the map must show tiles), an account page, and an admin page (banners, books, order with proof image).
3. Copy every «Refused to ...» line (the blocked URL and the directive). No lines = ready to enforce.
4. Send them to the thread; each blocked host is added to the policy, then the header name changes to
   `Content-Security-Policy` in a one-line task.

## Bugs

None recorded.
