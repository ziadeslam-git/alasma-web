# T067 · قسم «أين تجد كتبنا» في الرئيسية

Status: Done Depends on: AlAsmaPro T050

## Required

### What

The backend added a 9th home section `stores`. The admin home-sections screen must keep sending every section (the list it
loads already includes `stores`, so the PUT carries all 9), and the home page draws a teaser: the number of points of sale,
the first cities and a button to `/where-to-find`.

### Acceptance Criteria

- `stores` is a known home section key, has a label in the admin screen, and is drawn in the admin's order and visibility.
- Nothing is drawn when `GET /stores` is empty or fails; the section follows the `where-to-find` feature gate.

## Implemented

- `home-sections.ts` (`stores` key), `get-home-data.ts` (`getStores` in the same parallel fetch), `HomeStores`
  (`home-stores-section.tsx` + css), `home-view.tsx`, `ar.json` (`home.stores`, admin label; the team picks label no longer says «قريبًا»).
- Tests: home view (count, cities, link, empty), home data (stores handler).

## Deviations

- On a phone the section subtitle is hidden, like the other home sections of the frame.

## Bugs

None recorded.
