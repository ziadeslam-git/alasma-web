# V2-F30 · لوحة إحصاءات الموقع

Status: To Do Depends on: —

## What

Visits, behaviour, most-viewed books, conversion and traffic sources inside the dashboard.

## Why

- Main spec (client document, لوحة إحصاءات متكاملة للموقع): «- عدد الزيارات.» «- سلوك العملاء داخل الموقع.» «- الكتب
  الأكثر مشاهدة.» «- المبيعات والطلبات.» «- معدل التحويل.» «- مصادر الزيارات.»
- Main spec (V1 page, §9 خارج V1): «تحليلات الزيارات الداخلية». The PRD keeps GA4 and Search Console for V1 (Q1).

## How

Not planned yet.

From code (5008625): the dashboard (`src/modules/admin-dashboard/`) shows sales and orders only.

### Screens and API

| Screen / route       | Component(s)                                                              | Endpoint (METHOD path)                                            | Fields shown (from the response)                            | States                                                                           |
| -------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Dashboard · `/admin` | `dashboard-view.tsx`, `kpi-grid.tsx`, `top-books.tsx`, `status-chart.tsx` | `GET /api/v1/admin/dashboard/summary`                             | `DashboardSummaryDto` (sales, orders, alerts counts)        | loading; error per card; permission: `Dashboard.View` + flag `Reports.Dashboard` |
|                      |                                                                           | `GET /api/v1/admin/dashboard/sales-chart` (`range`)               | `SalesChartPointDto`: `bucket`, `orders`, `revenueRealized` |                                                                                  |
|                      |                                                                           | `GET /api/v1/admin/dashboard/top-books` (`range`, `limit`)        | `TopBookDto`: `title`, `quantity`, `revenue`                |                                                                                  |
|                      |                                                                           | `GET /api/v1/admin/dashboard/orders-by-status` (`range`)          | `OrdersByStatusDto`: `status`, `count`                      |                                                                                  |
|                      |                                                                           | visits, behaviour, most viewed, conversion, sources: no route, Q2 | —                                                           |                                                                                  |

## Acceptance Criteria

- The four missing measures show on the dashboard from the source Ziad picks (Q1).

## Blockers

- No AlAsmaPro V2 task covers it, so the contract is an Open Question.

## Open Questions

- Q1: Built in-house, or read from GA4 (the PRD choice)? -> Answer: unanswered (Ziad)
- Q2: The contract for the missing measures. -> Answer: unanswered (Ziad)

## Bugs

None recorded.
