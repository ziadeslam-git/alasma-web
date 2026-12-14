# T001 · فورم العروض يستخدم BookOptionPicker (F-A1)

Status: Ready Depends on: —

## What

From the plan, المرحلة A (تصحيحات فورية، فرونت بس، صغيرة), row F-A1:

- What: فورم العروض يستخدم BookOptionPicker (اختيار متعدد).
- Why: بيجيب أول 100 كتاب بس.
- How: `/admin/books/options` مع بحث 300ms.
- Location: admin-bundles/components.
- Validation: unit + e2e admin-bundles + لقطات.

## Why

The bundle form can only pick among the first 100 published books.

## How

Already in place at 3e4c54d:

- `src/modules/admin-bundles/components/bundle-form.tsx` loads `listBookOptions` from
  `src/modules/admin-bundles/api/bundles-api.ts`: `GET /admin/books` page 1, `pageSize: BOOK_OPTIONS_LIMIT` (100),
  `status: 'Published'`. This is the bug.
- `BookOptionPicker` (`src/modules/admin-books/components/book-option-picker.tsx`, with its test) is already used in
  `admin-pricing/components/coupon-targets.tsx`, `admin-reservations/components/reservation-form.tsx` and
  `admin-quotes/components/quote-form.tsx`.

Steps:

1. Replace `listBookOptions` in `bundle-form.tsx` with `BookOptionPicker` (multi-select, 300 ms search on
   `/admin/books/options`).
2. Drop `listBookOptions` and `BOOK_OPTIONS_LIMIT` if nothing else uses them.
3. Unit tests (search, multi-select, submit payload), the admin-bundles e2e, screens at 390 and 1280.

## Acceptance Criteria

- [ ] Any published book can be found by search and picked, not only the first 100.
- [ ] Unit + admin-bundles e2e pass; screens at 390 and 1280.

## Blockers

None.

## Open Questions

None. The plan's Location (admin-bundles/components) names the form.

## Bugs

None recorded.
