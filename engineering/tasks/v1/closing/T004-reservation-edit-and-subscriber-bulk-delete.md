# T004 · تعديل الحجز يعرض المدة الحالية، وحذف المشتركين الجماعي على الموبايل (F-A4)

Status: Ready Depends on: —

## What

From the plan, المرحلة A, row F-A4:

- What: تعديل الحجز يعرض المدة الحالية، والحذف الجماعي للمشتركين على الموبايل.
- Why: edge cases من المراجعة.
- How: قيمة مبدئية + اختيار في كروت الموبايل.
- Location: admin-reservations, admin-newsletter.
- Validation: unit + لقطات 390.

## Why

The edit dialog opens empty, and the subscriber cards on mobile cannot be selected.

## How

Already in place at 3e4c54d:

- `src/modules/admin-reservations/components/reservation-edit-dialog.tsx` starts `days` as `''` with the hint
  "leave empty to keep the expiry"; it does not show the current period.
- Bulk delete exists on desktop: `src/modules/admin-newsletter/api/subscribers-api.ts` calls
  `POST /admin/subscribers/bulk-delete`, covered in `admin-newsletter.test.tsx`.
- On mobile, `src/shared/ui/admin/data-table/data-table.module.css` hides `.selection` under
  `@media (width <= 760px)`, so the cards have no checkbox.

Steps:

1. Start the edit dialog with the reservation's current period (or show it beside the field).
2. Add a selection control to the mobile card of the data table (shared), used by `admin-newsletter`.
3. Unit tests for both; screens at 390.

## Acceptance Criteria

- [ ] The edit dialog shows the saved period.
- [ ] Several subscribers can be selected and deleted on the mobile cards at 390.

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
