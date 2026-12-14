# T037 · الإيصال اللي كان بينزل صورة شخص

Status: Done Depends on: —

## Required

- What (from the plan "📌 لسه مفتوح"): the receipt that downloaded a person's photo; cause not confirmed.
- Why: the dashboard must show the receipt the customer uploaded.
- Acceptance Criteria: the order's receipt is what is shown and downloaded.

## Implemented

- The receipt is shown inside the dashboard from the signed link of that payment, with a download button (commits
  `8f977a3`, `6773612`). Closed 2026-12-14 on the owner's confirmation; no code changed by this task.

## Where

- `src/modules/admin-orders/components/order-proof.tsx` — `GET /api/v1/admin/payments/{id}/proof` of the order's payment
- `src/modules/admin-payments/components/receipt-preview.tsx` — the dialog and the download link
- `src/modules/orders/api/payment-proof-api.ts` — sends the file the customer chose

## Acceptance

- [x] The dashboard shows the order's receipt — evidence: the owner, 2026-12-14; 114 tests of the order details,
      payments and proof files pass
- [x] No path to an account photo: the link is built from the payment's own stored file, and the contract has no
      user photo field (only author photos)

## Notes

- Q1: Does it still happen? → No: the preview showed the account's photo instead of the uploaded receipt, and it is
  solved (owner, 2026-12-14).

## Bugs

- 2026-12-13 · the receipt box showed or saved a person's photo instead of the uploaded receipt → fixed with the
  in-site preview (`order-proof.tsx`) · status: Fixed
