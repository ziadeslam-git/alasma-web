# T012 · أرقام الداشبورد: الكتب المباعة، عملاء جدد، طرق الدفع، هدف الشهر، مقارنة الشهر اللي فات

Status: Done Depends on: — Track: V1 closing · Phase 2 (API gaps) · FE-9

## Required

From the plan, "2026-12-14": ⏳ محتاج باك: أرقام الداشبورد (الكتب المباعة، عملاء جدد، طرق الدفع، هدف الشهر، مقارنة
الشهر اللي فات).
Design decision (2026-12-09): صندوق طرق الدفع في الداشبورد: يفضل «قريباً» كما هو (لا صندوقين حقيقيين).
"✅ FE-9 (2026-12-14)": النتيجة: أرقام الداشبورد وهدف الشهر ...

## Implemented

Contract synced in a693eae (`DashboardSummaryDto`: `booksSold`, `newCustomers`, `previousMonthRevenueRealized`,
`revenueByPaymentMethod`, `monthlySalesGoal`, `pendingBookRequests`; `PUT /admin/dashboard/sales-goal`).

| Card                  | Field                                              | Shown                                                           |
| --------------------- | -------------------------------------------------- | --------------------------------------------------------------- |
| الكتب المباعة         | `booksSold`                                        | this month, `formatNumber`                                      |
| عملاء جدد             | `newCustomers`                                     | this month, `formatNumber`                                      |
| مقارنة الشهر اللي فات | `previousMonthRevenueRealized`                     | last month's own amount (the app computes no percentage)        |
| طرق الدفع             | `revenueByPaymentMethod`                           | `CashOnDelivery` and `ManualTransfer`; a dash for a missing one |
| هدف المبيعات الشهري   | `monthlySalesGoal` against `month.revenueRealized` | `<progress>` bar; dash when no goal                             |
| تعديل الهدف           | `PUT /admin/dashboard/sales-goal`                  | `GoalForm`, only with `Settings.Manage`; the saved value wins   |

## Where

- `src/modules/admin-dashboard/components/kpi-grid.tsx`, `balance-panel.tsx`, `goal-card.tsx`, `goal-form.tsx`,
  `dashboard.module.css`.
- `src/modules/admin-dashboard/api/dashboard-api.ts`.
- `src/modules/admin-dashboard/components/admin-dashboard.test.tsx` — "shows the month figures the API sends, with a
  dash for a payment method it left out", "shows the numbers of today and this month exactly as the API sent them".

## Acceptance

- [x] Each card shows the API value — evidence: `admin-dashboard.test.tsx`.
- [ ] The payment methods box stays "قريباً" — not met: a693eae shows the real amounts per method (see Notes).
- [ ] Screens at 390 and 1280 — not checked in this review.

## Notes

- Deviation: the 2026-12-09 decision kept the payment methods box "قريباً"; a693eae removed the soon tag and shows
  the two API amounts. Notion FE-9 lists "أرقام الداشبورد" as delivered without restating the box decision. Needs
  Ziad's confirmation (open question for him; the code is not changed here).
- `pendingBookRequests` is in the synced contract but no component reads it at a693eae (T018).
- `GoalForm` has no test of its own.

## Bugs

None recorded.
