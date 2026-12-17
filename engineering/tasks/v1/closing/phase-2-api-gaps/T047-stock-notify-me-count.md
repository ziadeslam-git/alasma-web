# T047 · عدد طلبات «أبلغني» في صفحة المخزون

Status: Done Depends on: AlAsmaPro T039 (`openStockAlertsCount`), T044

## Required

### What

The «أبلغني» column of `/admin/stock` shows how many customers are waiting for each book instead of the neutral dash.
Asked by Ziad's coordinator on 2026-12-17 (the open point of [T044](T044-notify-me-button.md)).

### Why

- T044 left the column as a dash because `BookAdminListItemDto` had no count. AlAsmaPro T039 adds `openStockAlertsCount`
  (int) to each row of `GET /api/v1/admin/books` and `/admin/books/low-stock`. Frame: `design/AdmStock.dc.html`
  («N ينتظرون» chip, class `sb2 in`).

### Acceptance Criteria

- The cell shows «N ينتظرون» when the count is above zero and the dash when it is zero.
- The number comes from the API; the UI adds nothing up.
- Screenshots at 390 and 1280.

## Implemented

- `pnpm api:sync` + `api:types` (the row type now has `openStockAlertsCount`).
- `stock-columns.tsx`: the chip («N ينتظرون», `.chipIn` with the frame's `--g-t` / `--g`), the dash for zero;
  Arabic `admin.stock.waiting`.
- Tests: `stock-columns.test.tsx` (2), `e2e/admin-stock.spec.ts` (the count appears in the list).

## Where

- `src/modules/admin-stock/components/stock-columns.tsx`, `admin-stock.module.css`
- `src/modules/admin-stock/components/stock-columns.test.tsx`, `e2e/admin-stock.spec.ts`

## Acceptance

- [x] The count or the dash — evidence: `shows how many customers are waiting for the book`, `keeps the neutral dash when nobody asked`.
- [x] From the API only — evidence: `stock-columns.tsx` reads `book.openStockAlertsCount`.
- [x] 390 and 1280 screenshots — viewed. At 390 the column is hidden, as in the design (`priority: 'low'`).

## Notes

- Not changed: the top «طلبات أبلغني» card still shows a dash; the API has no total for it (the page does not add up rows).
- Ziad's real-API e2e: not run.

## Bugs

None recorded.
