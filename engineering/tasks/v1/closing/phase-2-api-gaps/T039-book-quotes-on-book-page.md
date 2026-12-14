# T039 · اقتباسات الكتاب في صفحة الكتاب

Status: Done Depends on: — Track: V1 closing · Phase 2 (API gaps) · FE-9

## Required

From the plan "✅ FE-9: توصيل بيانات الباك الجديدة (2026-12-14)": النتيجة: ... اقتباسات الكتاب ...
Backend Task 1 (Done 2026-12-09): Quote.pageNumber (int?، من 1 إلى 10000). The backend commit 308b174 ("feat:
discount end date, dashboard month figures, highlights, book quotes") added `GET /books/{slug}/quotes`.

## Implemented

- `GET /books/{slug}/quotes` → `BookQuoteDto[] { text, speaker, pageNumber }`, read on the server with a 300 s
  revalidate and the cache tag `quotes` (the tag an admin quote write expires).
- `BookQuotes` (server component) renders a "quotes" section under the book details, in a `Suspense` with no
  fallback: each quote as a `blockquote`, with the speaker and "page {n}" when present.
- A failed call or a 404 (quotes flag off) returns an empty list, so the section is not drawn and the book page does
  not depend on it.

## Where

- `src/modules/catalog/api/get-book-quotes.ts`, `src/modules/catalog/components/book-quotes.tsx`,
  `book-quotes.module.css`; exported from `src/modules/catalog/index.ts`.
- `src/app/(site)/books/[slug]/page.tsx` — `<BookQuotes slug={slug} />`.
- `src/i18n/messages/ar.json` — `catalog.quotes`.

## Acceptance

- [x] The book page shows the book's saved quotes and nothing when there are none — evidence: `book-quotes.tsx`.
- [ ] Unit test — none for `BookQuotes` or `getBookQuotes` at a693eae.
- [ ] Screens at 390 and 1280 — not checked in this review.

## Notes

Shipped in a693eae. Not in the plan's numbered tables; listed only in the FE-9 result. The quote section has no frame
in `design/`.

## Bugs

None recorded.
