# T059 · أقسام الرئيسية: ترتيب وإخفاء من الأدمن

Status: Done Depends on: V2-27 backend (`GET /home-sections`, `GET` and `PUT /admin/home-sections`)

## Required

### What

Ziad (2026-12-17): the admin controls only the order and the visibility of the home sections; each section fills itself from
the store data. The home page follows the saved order.

### Acceptance Criteria

- `/admin/home-sections` (Content.Manage) lists every section, hidden ones too, with up, down, drag and show or hide; every
  change sends the whole list in one `PUT`.
- The home page draws the visible sections in that order after the hero; if the API does not answer it keeps the old order.

## Implemented

- New module `admin-home-sections` (api, hook, move helpers, page, columns) and the route `/admin/home-sections`; the phone
  menu line «أقسام الرئيسية», the main nav item and the content sub-navigation pill are live.
- `home`: `lib/home-sections.ts` (known keys, old order as the fallback), `getHomeData` reads `/home-sections` (tag
  `home-sections`, added to the admin write revalidation), `HomeView` draws a section map in that order;
  `home-soon-sections.tsx` split into `HomeEditorialSection`, `HomeTrendingBand`, `HomeTeamPicks`.
- Deviation from the frame: the per-section "edit" gear and edit panel are not built, the contract has no per-section fields.

## Where

- `src/modules/admin-home-sections/`, `src/modules/home/`, `src/app/(admin)/admin/home-sections/`,
  `src/shared/lib/revalidation/storefront-tags.ts`, `nav-config.ts`, `pages-sub-nav.tsx`, `ar.json`

## Acceptance

- [x] The admin screen lists, reorders and toggles — evidence: `admin-home-sections.test.tsx`; screenshots at 390 and 1280.
- [x] The home follows the order and hides the hidden ones — evidence: `home-view.test.tsx`, `get-home-data.test.ts`.

## Notes

- An empty list from the API (everything hidden) draws no section after the hero, which is what the admin chose.

## Bugs

None recorded.
