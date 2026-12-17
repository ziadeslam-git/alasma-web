# T054 · تنضيف الـISBN قبل الحفظ في نموذج الكتاب

Status: Done Depends on: —

## Required

### What

Ziad (2026-12-17): the backend now strips dashes and spaces from the ISBN; the admin book form does the same on submit so the
validation and the duplicate check match.

### Acceptance Criteria

- An ISBN typed as `978-0-00 00000-02` is sent as `9780000000002`; an empty one is still sent as nothing.

## Implemented

- `book-form.ts`: `compactIsbn` used by `buildBookFormData`. Test `strips dashes and spaces…` in `book-form.test.ts`.
  The form's validator already accepted dashes and spaces.

## Where

- `src/modules/admin-books/lib/book-form.ts`, `book-form.test.ts`

## Acceptance

- [x] Dashes and spaces never reach the API — evidence: the new test.

## Notes

- Open in the edit form: the stored ISBN comes back without dashes, so `changedKeys` sees no change when the owner only retypes dashes.

## Bugs

None recorded.
