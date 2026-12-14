# V2-27 · إدارة أقسام الصفحة الرئيسية (FR-CMS-01)

Status: To Do Depends on: AlAsmaPro V2-27
Pair: AlAsmaPro V2-27

## What

Backend item: إدارة أقسام الصفحة الرئيسية (جزء الأقسام من FR-CMS-01), deferred in Week 5. Frontend side: the admin
screen that orders and hides the home sections (`design/AdmHome.dc.html`, sheet entry `homeSections`), and the home
page reading that order.

## Why

- Design Coverage Audit 7b: backend request `GET/PUT /admin/home-sections` (key, title, source, bookCount, isVisible,
  sortOrder).
- V1 Closing Plan, ملاحظات Ziad 2026-12-13: «⏸ محتاج باك: … أقسام الرئيسية»; V1 closing
  [T038](../v1/closing/phase-3-team-and-publisher-staff/T038-admin-screens-waiting-on-backend.md) lists it.
- Main spec (client document, §4 عناصر يجب أن تكون قابلة للإدارة دون مبرمج): «أقسام الصفحة الرئيسية ومحتواها الأساسي.»
- Main spec (client document, قسم العروض والخصومات في الصفحة الرئيسية): «… وتتحكم الإدارة يدويًا في إظهار القسم أو
  إخفائه وترتيبه ضمن الصفحة.» and for best sellers: «تتيح لوحة التحكم لإدارة دار الأسمى تثبيت كتب معينة أو تعديل الترتيب
  يدويًا عند الحاجة.»
- Main spec (V1 page, 🟠 مهم): «CMS مبسّط | أقسام الصفحة الرئيسية، البنرات بتواريخ بدء وانتهاء».

## How

Not planned yet; the audit gives the request shape above.

From code (c225f6b): `src/modules/admin-shell/nav/nav-config.ts` has `{ key: 'homeSections', page: 'pages', soon:
true }`; the home page order is fixed in code.

### Screens and API

| Screen / route                                      | Component(s)                                   | Endpoint (METHOD path)                                                                                                                      | Fields shown (from the response)                                                                            | States                                                      |
| --------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Home sections · `/admin` sheet entry `homeSections` | new admin page, frame `design/AdmHome.dc.html` | list, reorder, show/hide, edit a section: no route, Open Question Q1 (the audit's `GET/PUT /admin/home-sections` is not in AlAsmaPro V2-27) | frame fields: # (order), القسم، المصدر (اختيار يدوي / تلقائي: الأعلى مبيعًا)، عدد الكتب، الحالة (ظاهر/مخفي) | loading; error; soon: nav item `soon: true`; permission: Q2 |

| Screen / route  | Component(s)                                                                                                                                | Endpoint (METHOD path)                                                                           | Fields shown (from the response)                                           | States                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Home page · `/` | `home-view.tsx`, `home-books-shelf.tsx`, `home-banners.tsx`, `home-showcase-section.tsx`, `home-quote-of-day.tsx`, `home-soon-sections.tsx` | `GET /api/v1/books/new-arrivals`, `GET /api/v1/books/best-sellers`, `GET /api/v1/books/featured` | `BookCardDto` rails                                                        | each section: loading skeleton, hidden when empty; soon: `home-team-picks`, `home-banners` |
|                 |                                                                                                                                             | `GET /api/v1/highlights`                                                                         | `HighlightsDto`: `bookOfTheMonth`, `editorsPick` (`title`, `text`, `book`) |                                                                                            |
|                 |                                                                                                                                             | `GET /api/v1/banners`                                                                            | `PublicBannerDto`: `imageUrl`, `alt`, `linkUrl`, `buttonText`              |                                                                                            |
|                 |                                                                                                                                             | `GET /api/v1/quotes/today`, `GET /api/v1/events` (`when=upcoming`), `GET /api/v1/categories`     | `TodayQuoteDto`, `EventListItemDto`, `CategoryNodeDto`                     |                                                                                            |
|                 |                                                                                                                                             | section order and visibility: Q1                                                                 | fixed in code today                                                        |                                                                                            |

## Acceptance Criteria

- [ ] Saving the order or visibility changes the public home page after reload.
- [ ] The screen matches `design/AdmHome.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-27 not built: no `/admin/home-sections` in the synced `openapi.json`.

## Open Questions

- Q1: Is the audit's shape the one AlAsmaPro V2-27 will build? -> Answer: unanswered (Ziad)
- Q2: Which permission guards it (Content.Manage?) -> Answer: unanswered (Ziad)

## Bugs

None recorded.
