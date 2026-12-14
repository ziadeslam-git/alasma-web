# V2-F06 · تبويبات المؤلفين والأحداث في نتائج البحث

Status: To Do Depends on: —

## What

The authors and events tabs on the search results page (flags `search-tab-authors`, `search-tab-events`).

## Why

- V1 Closing Plan §5 (فرونت soon): «تبويبات بحث المؤلفين والأحداث». BRD B8.

## How

Not planned yet.

From code (c225f6b):

- `src/modules/search/components/search-tabs.tsx` reads both flags with `useIsFeatureLive`; while neither is live the
  tabs row is left out (Task 76).
- `search-tab-events` is also mapped to backend flag `Marketing.Events` (`feature-flags.ts`).
- Contract: `/api/v1/search/suggestions` returns up to 8 books and 4 authors (the header box); no paged search for
  authors or events.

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
