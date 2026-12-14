# V2-28 · مشاركة الكتاب

Status: To Do Depends on: AlAsmaPro V2-28
Pair: AlAsmaPro V2-28

## What

Backend item: مشاركة الكتاب, deferred in Week 5. Frontend side: the share action and the short-link option on the book
page (flag `book-short-link`).

## Why

- Open Questions §6 (قرار Ziad): «… والرابط المختصر … = قريباً».
- Design Coverage Audit مهمة 64: «العينة والمشاركة مطفيين بـ«قريباً» (قرار Ziad)».
- Main spec (client document, مشاركة صفحة الكتاب): «تتضمن صفحة الكتاب أزرار مشاركة مباشرة على واتساب وفيسبوك، بالإضافة
  إلى خيار نسخ رابط صفحة الكتاب.»
- Main spec (V1 page, 🟠 مهم): «مشاركة الكتاب | رابط مختصر + مشاركة».

## How

Not planned yet.

From code (c225f6b): `src/modules/catalog/components/book-details-view.tsx` gates the share button (inline badge in
the actions row) and the «رابط مختصر» extra option (`whenSoon="hide"`) with `book-short-link`.

### Screens and API

| Screen / route                    | Component(s)                                                                                   | Endpoint (METHOD path)                        | Fields shown (from the response)                                                                             | States                                                           |
| --------------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Book page share · `/books/[slug]` | `book-details-view.tsx` (share button and «رابط مختصر» option), frame `design/Product.dc.html` | `GET /api/v1/books/{slug}`                    | `BookDetailsDto`: `title`, `slug` (the shared page link), `coverImageUrl` and `description` (page meta tags) | soon: `book-short-link`; copied toast; error (clipboard refused) |
|                                   |                                                                                                | short link: no route, Q1 (AlAsmaPro V2-28 Q1) | —                                                                                                            |                                                                  |

## Acceptance Criteria

- [ ] `book-short-link` turns `live` only after the open questions are answered and, if a backend part exists,
      AlAsmaPro V2-28 is Done and the real-API e2e passed on Ziad's machine.

## Blockers

- AlAsmaPro V2-28 not planned.

## Open Questions

- Q1: Frontend only (share buttons, page meta tags) or a backend short link (AlAsmaPro V2-28 Q1)? -> Answer:
  unanswered (Ziad)
- Q2: Is sharing the wishlist part of it? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
