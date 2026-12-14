# V2-18 · تقارير Excel (بدل CSV والطباعة)

Status: To Do Depends on: AlAsmaPro V2-18
Pair: AlAsmaPro V2-18

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): تقارير Excel (بدل CSV والطباعة). Frontend side: the export actions
download the Excel file the API produces.

## Why

- Week F3: «⛔ بره الأسبوع (مفيش API → Soon أو V2): … تقارير Excel»؛ مهمة 23: "خارج المهمة: Excel (V2)".

## How

Not planned yet.

From code (c225f6b):

- `/admin/reports`: `src/modules/admin-reports/components/export-bar.tsx` downloads CSV (`getReportCsv`, fetched with
  the bearer as a Blob) and prints (`getReportHtml` through `printDocument`). Both need the `Reports.Export` flag
  (test "disables both exports with the hint while Reports.Export is off").
- Orders, books and stock export CSV built in the browser: `src/modules/admin-orders/lib/export-orders.ts`,
  `admin-books/lib/export-books.ts`, `admin-stock/lib/export-stock.ts` on `src/shared/lib/export/csv.ts`
  ([T035](../v1/closing/T035-export-and-print.md)).
- Contract: no Excel (`xlsx`) response.

## Acceptance Criteria

- [ ] Each export that AlAsmaPro V2-18 covers downloads the Excel file with the name from `Content-Disposition`.

## Blockers

- AlAsmaPro V2-18 not built.

## Open Questions

- Q1: Does Excel replace CSV and print, or sit beside them (Notion says «بدل»)? -> Answer: unanswered (Ziad)
- Q2: Do the browser-built CSV exports (orders, books, stock) move to the API too? -> Answer: unanswered (Ziad)
- Q3: BRD B22: is `Reports.Export` turned on for the owner at hand-over? -> Answer: unanswered (Ziad)

## Bugs

None recorded.
