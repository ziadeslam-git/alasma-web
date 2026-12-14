# V2-F01 · النسخة الإلكترونية وأسعار الصيغ

Status: To Do Depends on: —

## What

The format selector and per-format prices of `design/Product.dc.html` (flags `ebook-format`, `book-format-prices`).

## Why

- Open Questions §6 (قرار Ziad): «الكتاب: نسخة واحدة مطبوعة بسعر واحد في V1. الإلكتروني وصيغ الأسعار المتعددة =
  قريباً (مفيش أسعار مخترعة)». BRD B6.
- V1 Closing Plan §5 (مؤجّل V2، فرونت soon): «ebook وأسعار الصيغ».

## How

Not planned yet.

From code (c225f6b):

- `ebook-format` and `book-format-prices` are `soon` in `src/shared/config/features.ts`, but no component reads them:
  the book page shows one price (`src/modules/catalog/components/book-details-view.tsx`).
- Contract: no format or e-book field on the book DTOs.

## Acceptance Criteria

- [ ] Prices per format come from the API; the UI computes none (BRD business rules).
- [ ] The selector matches `design/Product.dc.html` at 390 and 1280.

## Blockers

- No backend item: the AlAsmaPro "Version 2" list has none for e-books or formats.

## Open Questions

- Q1: Is there a backend item for e-books and formats, and in which version? -> Answer: unanswered (Ziad)
- Q2: How is an e-book delivered (download, reader)? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
