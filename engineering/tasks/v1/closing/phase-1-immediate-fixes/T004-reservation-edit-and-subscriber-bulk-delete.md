# T004 · تعديل الحجز يعرض المدة الحالية، وحذف المشتركين الجماعي على الموبايل

Status: Done Depends on: —

## Required

From the plan, المرحلة A, row F-A4: the reservation edit dialog shows the current period, and the subscribers' bulk
delete works on the mobile cards.

## Implemented

Done 2026-12-15.

- Reservation edit: the dialog shows «ينتهي الحجز في {date}.» above the days hint (`reservation-edit-dialog.tsx`). The
  field stays empty to keep the expiry. It is not prefilled with a day count: `ReservationDto` has no `durationDays`, and
  a number sent to `PUT /admin/reservations/{id}` counts from today (`Reservation.Change`), so a prefilled value would
  silently move the expiry. The hint now says so.
- Mobile selection: `DataTableColumn.isSelectionInCard` (`src/shared/ui/admin/data-table/types.ts`) keeps the selection
  cell in the phone card; only `admin-newsletter` sets it, so the inert order checkboxes stay hidden. The checkbox has a
  44px touch area (`newsletter.module.css`).
- New Arabic key `admin.reservationsPage.editDialog.currentExpiry`; `daysHint` reworded.

## Where

- `src/modules/admin-reservations/components/reservation-edit-dialog.tsx`
- `src/shared/ui/admin/data-table/` (`types.ts`, `data-table.tsx`, `data-table.module.css`)
- `src/modules/admin-newsletter/components/subscribers-columns.tsx`, `newsletter.module.css`
- Tests: `data-table.test.tsx`, `admin-reservations.test.tsx`, `e2e/admin-newsletter.spec.ts` (phone selection)

## Acceptance

- [x] The edit dialog shows the saved period — evidence: `admin-reservations.test.tsx`; screen viewed at 390
- [x] Several subscribers can be selected and deleted on the mobile cards at 390 — evidence: e2e «on a phone the
      subscriber cards can be selected…»; screen viewed at 390
- [x] Gates: format, typecheck, lint, lint:css, api:check, 2395 unit tests, build; e2e `admin-newsletter` and
      `admin-reservations` 36 passed

## Notes

- Decided: show the expiry date instead of prefilling days (reason above).
- Select-all stays desktop-only: the table head is hidden in the phone layout.
- Deviations from the frame: none for the desktop; the phone card gets a «تحديد» row with a checkbox.

## Bugs

None recorded.
