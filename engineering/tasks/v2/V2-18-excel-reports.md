# V2-18 · تقارير Excel (بدل CSV والطباعة)

Status: To Do Depends on: AlAsmaPro V2-18
Pair: AlAsmaPro V2-18

## What

From Notion "Version 2" (ميزات منتجية مؤجّلة): تقارير Excel (بدل CSV والطباعة). Frontend side: the export actions
download the Excel file the API produces.

## Why

- Week F3: «⛔ بره الأسبوع (مفيش API → Soon أو V2): … تقارير Excel»؛ مهمة 23: "خارج المهمة: Excel (V2)".
- Main spec (V2 page, ميزات منتجية مؤجّلة): «تقارير Excel (بدل CSV والطباعة).»
- Main spec (V1 page, قرارات مثبّتة): «التقارير تُطبع بشكل الفاتورة (طلب، دفع، بوليصة شحن).»

## How

Not planned yet.

From code (c225f6b):

- `/admin/reports`: `src/modules/admin-reports/components/export-bar.tsx` downloads CSV (`getReportCsv`, fetched with
  the bearer as a Blob) and prints (`getReportHtml` through `printDocument`). Both need the `Reports.Export` flag
  (test "disables both exports with the hint while Reports.Export is off").
- Orders, books and stock export CSV built in the browser: `src/modules/admin-orders/lib/export-orders.ts`,
  `admin-books/lib/export-books.ts`, `admin-stock/lib/export-stock.ts` on `src/shared/lib/export/csv.ts`
  ([T035](../v1/closing/phase-3-team-and-publisher-staff/T035-export-and-print.md)).
- Contract: no Excel (`xlsx`) response.

### Screens and API

| Screen / route             | Component(s)                                                                   | Endpoint (METHOD path)                                                                                                                                       | Fields shown (from the response)                                                                                | States                                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reports · `/admin/reports` | `reports-page.tsx`, `report-filters.tsx`, `report-table.tsx`, `export-bar.tsx` | `GET /api/v1/admin/reports/sales` (`from`, `to`, `groupBy`, `format`)                                                                                        | `format=json`: the table rows (no named schema in `openapi.json`); `format=csv` downloads, `format=html` prints | loading; empty; error; soon: exports disabled with a hint while flag `Reports.Export` is off; permission: `Reports.View` + flag `Reports.Dashboard` |
|                            |                                                                                | `GET /api/v1/admin/reports/orders`, `GET /api/v1/admin/reports/inventory`, `GET /api/v1/admin/reports/coupons`, `GET /api/v1/admin/reports/package-requests` | same three formats                                                                                              |                                                                                                                                                     |
|                            |                                                                                | `format=xlsx`: Q1 here and AlAsmaPro V2-18 Q1 (not in the contract)                                                                                          | the file name from `Content-Disposition`                                                                        |                                                                                                                                                     |

| Screen / route                                                      | Component(s)                                             | Endpoint (METHOD path)                                | Fields shown (from the response)                                              | States                                     |
| ------------------------------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------ |
| Browser-built CSV · `/admin/orders`, `/admin/books`, `/admin/stock` | `export-orders.ts`, `export-books.ts`, `export-stock.ts` | `GET /api/v1/admin/orders`, `GET /api/v1/admin/books` | the list rows already shown (`AdminOrderListItemDto`, `BookAdminListItemDto`) | Q2: stay in the browser or move to the API |

| Screen / route        | Component(s)                                                        | Endpoint (METHOD path)                                                                                          | Fields shown (from the response)     | States                                                                            |
| --------------------- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------- |
| Other API CSV exports | `admin-users-page.tsx`, `admin-audit-log-page.tsx`, newsletter page | `GET /api/v1/admin/users/export`, `GET /api/v1/admin/audit-logs/export`, `GET /api/v1/admin/subscribers/export` | CSV file; Excel = AlAsmaPro V2-18 Q4 | confirm dialog; error; permission: `Users.View`, `Audit.View`, `Subscribers.View` |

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
