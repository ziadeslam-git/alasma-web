# V2-F25 · اقتراحات «يُشترى معًا» من بيانات المبيعات

Status: To Do Depends on: —

## What

Book-page suggestions of books bought together, ranked from real sales, with a fallback to category or author.

## Why

- Main spec (client document): «- إضافة اقتراحات للكتب التي تُشترى معًا، اعتمادًا على بيانات المبيعات الفعلية.» and «-
  عند عدم توفر بيانات مبيعات كافية، يعتمد النظام على التصنيف أو المؤلف بدلًا من اقتراحات الشراء المشترك.»
- Main spec (V1 page, §7 بانتظار قرار Ziad): «اقتراحات «اشترى معها»».

## How

Not planned yet.

From code (5008625):

- «يُشترى معها» on the book page is `src/app/(site)/books/[slug]/book-bundle.tsx` → `bought-together.tsx`: the first
  active bundle that holds the book, from `GET /api/v1/bundles`. It is a bundle, not sales data.
- «قد يعجبك أيضًا» is `related-books-section.tsx` from `GET /api/v1/books/{slug}/related` (category or author).

### Screens and API

| Screen / route                    | Component(s)                                                          | Endpoint (METHOD path)                | Fields shown (from the response)                                                                     | States                                                |
| --------------------------------- | --------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Bought together · `/books/[slug]` | `book-bundle.tsx`, `bought-together.tsx`, `related-books-section.tsx` | `GET /api/v1/bundles`                 | today: `BundleDto` `title`, `books`, `price`, `booksTotal`, `saving`, `savingPercent`, `stockStatus` | hidden when empty; error hides the block; no flag yet |
|                                   |                                                                       | `GET /api/v1/books/{slug}/related`    | `[BookCardDto]` (the fallback the client document names)                                             |                                                       |
|                                   |                                                                       | sales-based suggestions: no route, Q2 | —                                                                                                    |                                                       |

## Acceptance Criteria

- The block lists books bought together from sales data, and falls back to related books when data is thin (Q1).
- The bundle offer stays or moves as Ziad decides (Q3).

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: How much sales data is enough before the block switches from the fallback? -> Answer: unanswered (Ziad)
- Q2: The contract (route, reply `[BookCardDto]` or another shape). -> Answer: unanswered (Ziad)
- Q3: Does the bundle-based «يُشترى معها» stay beside it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
