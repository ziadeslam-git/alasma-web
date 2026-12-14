# V2-F06 · تبويبات المؤلفين والأحداث في نتائج البحث

Status: To Do Depends on: —

## What

The authors and events tabs on the search results page (flags `search-tab-authors`, `search-tab-events`).

## Why

- V1 Closing Plan §5 (فرونت soon): «تبويبات بحث المؤلفين والأحداث». BRD B8.
- Main spec: no line asks for author or event tabs. Closest (client document, البحث والفلترة في المتجر): «- إتاحة البحث
  عن الكتب باسم المؤلف.»

## How

Not planned yet.

From code (c225f6b):

- `src/modules/search/components/search-tabs.tsx` reads both flags with `useIsFeatureLive`; while neither is live the
  tabs row is left out (Task 76).
- `search-tab-events` is also mapped to backend flag `Marketing.Events` (`feature-flags.ts`).
- Contract: `/api/v1/search/suggestions` returns up to 8 books and 4 authors but no screen calls it; the header box
  calls `/api/v1/search/suggest` (books only). No paged search for authors or events.

### Screens and API

| Screen / route               | Component(s)                           | Endpoint (METHOD path)                 | Fields shown (from the response)                                                                                             | States                                                                                                                               |
| ---------------------------- | -------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Search results · `/books?q=` | `search-tabs.tsx` (`useIsFeatureLive`) | `GET /api/v1/books` (`q`)              | `BookCardDto` (books tab, live)                                                                                              | soon: `search-tab-authors`, `search-tab-events` (also backend flag `Marketing.Events`); the tabs row is left out while both are soon |
|                              |                                        | `GET /api/v1/search/suggestions` (`q`) | `SearchSuggestionsDto` `authors` (`name`, `slug`, `photoUrl`, `booksCount`), at most 4, no paging: not enough for a tab (Q1) |                                                                                                                                      |
|                              |                                        | events search: no route, Q2            | —                                                                                                                            |                                                                                                                                      |

| Screen / route                          | Component(s)                                | Endpoint (METHOD path)             | Fields shown (from the response)                                                                                         | States                |
| --------------------------------------- | ------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | --------------------- |
| Header search box (live, for reference) | `src/modules/search/api/get-suggestions.ts` | `GET /api/v1/search/suggest` (`q`) | `[BookSuggestionDto]`: `title`, `slug`, `authorNames`, `coverImageUrl`, `price`, `finalPrice`, `discountPercent`, `isbn` | loading; empty; error |

## Acceptance Criteria

- [ ] Each tab lists API results with paging, loading, empty and error states.
- [ ] Each flag turns `live` only after its backend exists and the real-API e2e passed on Ziad's machine.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list.

## Open Questions

- Q1: Authors tab: a new search endpoint, or `GET /authors` with a search parameter (see V2-F09)? -> Answer:
  unanswered (Ziad)
- Q2: Events tab: which endpoint searches events? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
