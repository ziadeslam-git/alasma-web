# T001 · فورم العروض يستخدم BookOptionPicker

Status: Done Depends on: —

## Required

From the plan, المرحلة A, row F-A1: the bundle («العروض») form picks books with `BookOptionPicker` and a 300 ms search on
`/admin/books/options`, because the old select only held the first 100 published books.

## Implemented

Done 2026-12-15.

- `BundleForm` adds a book through `BookOptionPicker` (search box over a select of `GET /api/v1/admin/books/options`);
  the chosen books keep their quantity box and remove button, and a book is never added twice.
- `BookOptionPicker`'s `onChange` now also gives the book's title (second argument); the other forms ignore it.
- `listBookOptions` and `BOOK_OPTIONS_LIMIT` are removed from `admin-bundles/api/bundles-api.ts`; the unused
  `bundles.booksLoading` / `bundles.booksFailed` keys and `.fieldLabel` style are removed.

## Where

- `src/modules/admin-bundles/components/bundle-form.tsx`
- `src/modules/admin-books/components/book-option-picker.tsx`
- Tests: `admin-bundles.test.tsx` (search, no duplicates), `e2e/admin-bundles.spec.ts`

## Acceptance

- [x] Any book can be found by search and picked, not only the first 100 — evidence: «finds a book outside the first
      results by searching, and adds it once»
- [x] Unit + admin-bundles e2e pass (2394 unit, e2e 9 passed); screens at 390 and 1280 viewed

## Notes

- Decided: the options endpoint lists drafts too, while the old select held published books only; the backend accepts
  any book that is not deleted (`bundle_book_not_found` only), so drafts are allowed now.
- Deviations from the frame: the frame's «الكتب» is one select; it now has a search box above it, as the task asks.

## Bugs

None recorded.
