# T012 · أرقام الداشبورد: الكتب المباعة، عملاء جدد، طرق الدفع، هدف الشهر، مقارنة الشهر اللي فات

Status: Ready Depends on: —

## What

From the plan, "2026-12-14": ⏳ محتاج باك: أرقام الداشبورد (الكتب المباعة، عملاء جدد، طرق الدفع، هدف الشهر، مقارنة
الشهر اللي فات).
Design decision (2026-12-09): صندوق طرق الدفع في الداشبورد: يفضل «قريباً» كما هو (لا صندوقين حقيقيين).

## Why

The dashboard cards for these numbers are empty.

## How

Already in place: the backend `DashboardSummaryDto` has `booksSold`, `newCustomers`, `previousMonthRevenueRealized`,
`revenueByPaymentMethod`, `monthlySalesGoal`, and `PUT /admin/dashboard/sales-goal` (AlAsmaPro T002, commit
308b174). The frontend `openapi.json` at 3e4c54d has none of them.

Steps: `pnpm api:sync` and `pnpm api:types`; wire books sold, new customers, last month and the monthly goal (with
its edit for `Settings.Manage`); keep the payment methods box "قريباً" (decision); unit tests; screens.

## Acceptance Criteria

- [ ] Each card shows the API value; the payment methods box stays "قريباً".

## Blockers

None.

## Open Questions

None.

## Bugs

None recorded.
