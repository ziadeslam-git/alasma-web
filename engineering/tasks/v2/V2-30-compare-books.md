# V2-30 · مقارنة الكتب

Status: To Do Depends on: AlAsmaPro V2-30
Pair: AlAsmaPro V2-30

## What

Backend item: مقارنة الكتب (V1 Closing Plan §5). Frontend side: the compare page of `design/Compare.dc.html` («قارن
حتى 4 كتب جنبًا إلى جنب») and its entry points (flag `compare-books`).

## Why

- Open Questions #6: «مقارنة الكتب (Compare): خارج V1 حتى القرار». BRD B12.
- Design Coverage Audit: Compare «⏸ مؤجل عن قصد»، 7c مهمة 54: «V2 رسمياً».
- V1 Closing Plan §5: «المقارنة».
- Main spec (client document, قرار مبدئي معتمد: مقارنة الكتب): «إضافة خاصية مقارنة بسيطة تتيح للعميل مقارنة كتابين أو
  أكثر في صفحة واحدة. تقتصر بيانات المقارنة على السعر، واسم المؤلف، ودار النشر، ونوع التجليد.»
- Main spec (V1 page, §7 بانتظار قرار Ziad): «مقارنة الكتب».

## How

Not planned yet.

From code (c225f6b): `compare-books` is `soon` in `src/shared/config/features.ts`; no component reads it and there is
no route.

### Screens and API

| Screen / route                  | Component(s)                                                              | Endpoint (METHOD path)                     | Fields shown (from the response)                                                                                                                                                            | States                                                                            |
| ------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Compare · new route (name = Q1) | new page, frame `design/Compare.dc.html` («قارن حتى 4 كتب جنبًا إلى جنب») | `GET /api/v1/books/{slug}` (once per book) | `BookDetailsDto`: `title`, `authors` `name`, `finalPrice`, `publisher` `name`, `coverType`, `pageCount`, `publishYear`, `language`, `isbn`, `stockStatus`, `ratingAverage`, `coverImageUrl` | empty («أضف كتابًا»); loading per column; error per column; soon: `compare-books` |

| Screen / route                         | Component(s)                             | Endpoint (METHOD path)                                       | Fields shown (from the response) | States                                |
| -------------------------------------- | ---------------------------------------- | ------------------------------------------------------------ | -------------------------------- | ------------------------------------- |
| Entry points · book card and book page | `book-card.tsx`, `book-details-view.tsx` | none: adds the slug to the compare list (client or API = Q1) | —                                | soon: `compare-books`; full (4 books) |

## Acceptance Criteria

- [ ] The page matches `design/Compare.dc.html` at 390 and 1280.

## Blockers

- AlAsmaPro V2-30 not planned (its Q2 asks whether a backend endpoint is needed).

## Open Questions

- Q1: Is the compare list kept on the client or by the API? -> Answer: unanswered (Ziad)
- Q2: Which fields are compared, and does the API send them? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
