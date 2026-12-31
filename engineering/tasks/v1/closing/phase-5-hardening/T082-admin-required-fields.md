# T082 · حفظ الأدمن: كل فورمة تطلب اللي الـ API بيطلبه

Status: Done
Depends on: none

## Required

### What

Admin forms sent bodies the API always refuses, because the form did not ask for a field the API requires:

1. Bundles: no start date box (required), one book accepted (the API needs 2 to 50), 100% accepted (must be below 100).
2. Packages: only title, section and price were checked; intro, duration, author box and button text are required too.
3. Events: the description is required and was not checked.
4. Highlights: title and text were labelled optional, and the API requires both.
5. Books: the same person could be chosen as author and translator, which the API refuses.

### Acceptance Criteria

- Every required field has a star, an Arabic message and the limit of the API.
- A refused save moves the focus to the first wrong field.

## Implemented

- `admin-bundles`: `startsAt` (today by default) and `endsAt`, sent as instants of the Cairo day
  (`shared/lib/format/cairo-instant.ts`); an unchanged day keeps its exact time.
- `admin-packages/lib/package-form.ts`: `PACKAGE_TEXT_MAX` and the required texts.
- `admin-events`, `admin-highlights`, `admin-stores`, `admin-quotes`: required marks; limits in the first two.
- `admin-books`: a person chosen in one list is disabled in the other. `admin-taxonomy`: bio limits 500 and 20000.

## Deviations

- The two date boxes of the bundle form are not in the frame. Without them the API refuses every bundle.
- Two-field rows of the event and banner forms become one column when a date box does not fit (it overlapped its neighbour).

## Bugs

None recorded.
