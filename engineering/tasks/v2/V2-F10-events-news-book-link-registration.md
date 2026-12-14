# V2-F10 · الأحداث: تبويب الأخبار وربط الكتاب والتسجيل

Status: To Do Depends on: —

## What

Three soon parts of the events screens: the events/news tabs (flag `events-news-filter`), «اطلب الكتاب» on an event
(flag `event-book-link`) and the register action on the home event card (flag `event-register`).

## Why

- `features.ts`: news tabs "the API has no news and no event type"; book link "the API links no book to an event";
  register "the API has no registration endpoint".
- V1 Closing Plan F-A3: `event-register` stays soon unless a public endpoint exists.
- Main spec (V1 page, ميزات V1): «صفحة الأحداث والأخبار». The client document says the opposite for news: «لن يتضمن
  الإصدار الحالي قسمًا مستقلًا للمدونة أو المقالات أو الأخبار.» (Q4).

## How

Not planned yet.

From code (c225f6b):

- `src/modules/events/components/events-view.tsx`: two `FeatureGate badge="inline" feature="events-news-filter"`
  tabs.
- `src/modules/events/components/event-details-view.tsx`: `FeatureGate badge="inline" feature="event-book-link"`.
- `src/modules/home/components/home-showcase-section.tsx`: `FeatureGate badge="inline" feature="event-register"`.
- Contract: event DTOs now carry `kind` (`EventKind`: `Event`, `News`; backend Task 1, 2026-12-09), but
  `GET /events` takes `when`, `page`, `pageSize` only. No book field on events, no registration endpoint.

### Screens and API

| Screen / route          | Component(s)      | Endpoint (METHOD path)                            | Fields shown (from the response)                                                                                                                                                                                     | States                                                                       |
| ----------------------- | ----------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Events list · `/events` | `events-view.tsx` | `GET /api/v1/events` (`when`, `page`, `pageSize`) | `EventListItemDto`: `title`, `slug`, `summary`, `imageUrl`, `startsAt`, `endsAt`, `location`, `kind` (`Event`, `News`); no public `kind` filter (Q1). The admin list `GET /api/v1/admin/events` already takes `kind` | loading; empty; error; soon: `events-news-filter` (inline badge on the tabs) |

| Screen / route                | Component(s)             | Endpoint (METHOD path)      | Fields shown (from the response)                      | States                       |
| ----------------------------- | ------------------------ | --------------------------- | ----------------------------------------------------- | ---------------------------- |
| Event page · `/events/[slug]` | `event-details-view.tsx` | `GET /api/v1/events/{slug}` | `EventDetailsDto` + `description`; no book field (Q3) | 404; soon: `event-book-link` |

| Screen / route        | Component(s)                | Endpoint (METHOD path)                 | Fields shown (from the response) | States                 |
| --------------------- | --------------------------- | -------------------------------------- | -------------------------------- | ---------------------- |
| Home event card · `/` | `home-showcase-section.tsx` | `GET /api/v1/events` (`when=upcoming`) | `EventListItemDto`               | soon: `event-register` |
|                       |                             | registration: no route, Q2             | —                                |                        |

## Acceptance Criteria

- [ ] The news tab lists only `News` items from the API.
- [ ] Each flag turns `live` only after its backend exists and the real-API e2e passed on Ziad's machine.

## Blockers

- No backend item in the AlAsmaPro "Version 2" list; the public list has no `kind` filter.

## Open Questions

- Q1: The `features.ts` reason for `events-news-filter` is out of date (`kind` exists). Add a public `kind` filter, or
  split the page on the client? -> Answer: unanswered (Ziad)
- Q2: Event registration: who registers, and what does the owner see? -> Answer: unanswered (Ziad)
- Q3: Book link: one book per event? -> Answer: unanswered (Ziad)
- Q4: The client document drops a news section, the V1 page keeps «الأحداث والأخبار». Which one holds for the news tab?
  -> Answer: unanswered (Ziad)

## Bugs

None recorded.
