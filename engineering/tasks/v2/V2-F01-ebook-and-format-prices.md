# V2-F01 · النسخة الإلكترونية وأسعار الصيغ

Status: To Do Depends on: —

## What

The format selector and per-format prices of `design/Product.dc.html` (flags `ebook-format`, `book-format-prices`).

## Why

- Open Questions §6 (قرار Ziad): «الكتاب: نسخة واحدة مطبوعة بسعر واحد في V1. الإلكتروني وصيغ الأسعار المتعددة =
  قريباً (مفيش أسعار مخترعة)». BRD B6.
- V1 Closing Plan §5 (مؤجّل V2، فرونت soon): «ebook وأسعار الصيغ».
- Main spec (client document, قرار معتمد: أنواع الكتب عند الإطلاق): «سيقتصر إطلاق متجر دار الأسمى في المرحلة الأولى على
  بيع الكتب الورقية.» and «تُضاف إمكانية بيع الكتب الإلكترونية في مرحلة لاحقة، ولا تُعد ضمن نطاق الإطلاق الأول.»

## How

Not planned yet.

From code (c225f6b):

- `ebook-format` and `book-format-prices` are `soon` in `src/shared/config/features.ts`, but no component reads them:
  the book page shows one price (`src/modules/catalog/components/book-details-view.tsx`).
- Contract: no format or e-book field on the book DTOs.

### Screens and API

| Screen / route                              | Component(s)                                                                             | Endpoint (METHOD path)     | Fields shown (from the response)                                                                                | States                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Book page format selector · `/books/[slug]` | `book-details-view.tsx` (no reader of the two flags yet), frame `design/Product.dc.html` | `GET /api/v1/books/{slug}` | `BookDetailsDto` today: one `price`, `discountPercent`, `finalPrice`, `coverType`; formats and their prices: Q3 | soon: `ebook-format`, `book-format-prices` (gates still to add); e-book delivery state: Q2 |

| Screen / route                          | Component(s)    | Endpoint (METHOD path)         | Fields shown (from the response)                        | States                                                 |
| --------------------------------------- | --------------- | ------------------------------ | ------------------------------------------------------- | ------------------------------------------------------ |
| Book form formats · `/admin/books/[id]` | admin book form | `PUT /api/v1/admin/books/{id}` | `UpdateBookForm` has no format or e-book file field: Q3 | permission: `Books.Edit`, `Books.EditPrice` for prices |

## Acceptance Criteria

- [ ] Prices per format come from the API; the UI computes none (BRD business rules).
- [ ] The selector matches `design/Product.dc.html` at 390 and 1280.

## Blockers

- No backend item: the AlAsmaPro "Version 2" list has none for e-books or formats.

## Open Questions

- Q1: Is there a backend item for e-books and formats, and in which version? -> Answer: unanswered (Ziad)
- Q2: How is an e-book delivered (download, reader)? -> Answer: unanswered (Ziad)
- Q3: The contract: format list and price per format on `BookDetailsDto` and `BookCardDto`, the admin fields, and the
  e-book file. No AlAsmaPro V2 task covers it. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
