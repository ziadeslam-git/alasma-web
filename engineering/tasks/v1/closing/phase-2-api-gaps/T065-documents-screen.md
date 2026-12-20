# T065 · شاشة مستندات الطلبات: جدول، عين، فاتورة وإيصال وبوليصة بطباعة وPDF

Status: Done Depends on: AlAsmaPro T051 (PDF endpoints; delivered 2026-12-20)

## Required

### What

Ziad (2026-12-18): the printed reports screen (`/admin/orders/prints`, frame `design/AdmPrints.dc.html`) shows one order at a time
with a picker. He wants a table of orders instead: order number plus a short summary of what was ordered. An eye opens a panel
with the three documents of that order (order invoice, payment receipt, shipping waybill), each with a print button and a PDF
download.

### Why

The API serves each document only as an HTML page (A4), so today the button prints through the browser. A real PDF download needs
backend files.

### Proposed design (for approval, no code yet)

- Table (same DataTable and row style as the orders list): order number, customer, a short summary (first book title and
  «+ N كتب» from `books` and `itemsCount`), status, date, an eye. Filters: status and search by order number, as in the orders
  list (URL state).
- The eye opens the same floating sheet as the orders list. The sheet has up to three cards: «فاتورة الطلب», «إيصال الدفع»
  (one per approved payment), «بوليصة الشحن». Each card has «طباعة» (browser print, works today) and «تنزيل PDF».
- A document that is not available yet (before Confirmed, a cancelled order, no approved payment) is not drawn.
- Data from the existing `GET /admin/orders` list; no new read endpoint needed.

### Backend PDF endpoints needed (to relay)

1. `GET /api/v1/admin/orders/{id}/invoice.pdf` : same rules as the HTML invoice (Confirmed through Delivered, 422
   `invoice_not_available`, 404 `order_not_found`, flag `Orders.InvoicePrint`), `application/pdf`, `Content-Disposition: attachment; filename=invoice-AS-xxxx.pdf`.
2. `GET /api/v1/admin/payments/{id}/receipt.pdf` : Approved payment only (422 `payment_receipt_not_available`).
3. `GET /api/v1/admin/orders/{id}/shipping-label.pdf` : same states as the HTML label (422 `shipping_label_not_available`).
4. (Optional, for the customer account) `GET /api/v1/orders/{id}/invoice.pdf` and `GET /api/v1/orders/{id}/payments/{paymentId}/receipt.pdf`.

All bearer-protected, no-store, same permissions as the HTML versions.

## Open Questions

1. Replace the printed-reports screen with the table? → Yes, the table replaces it (Ziad, 2026-12-18).
2. Which orders does the table list? → All orders (Ziad, 2026-12-18). A document that is not available for an order is simply not drawn in its sheet.
3. PDF timing? → Backend first, then this task, one at a time (Ziad, 2026-12-18).
4. Row actions (Ziad, 2026-12-18): an eye that opens the printed-reports sheet of the order (the three documents), and next to it a print button. → To confirm when the task is groomed: the row print button prints all of that order's available documents (same as the old «طباعة الكل»).

## Implemented

- `/admin/orders/prints` is now a table of every order (number, customer, first book + «+ N», status, date) with the orders list filters and pagination (same `useAdminOrders` URL state). Row actions: an eye that opens the documents sheet (`?order=ID`) and a print button that opens every available document of that order.
- The sheet shows the three cards of `PrintSheets` in one column; each card has «طباعة» (browser print) and «تنزيل PDF» (`GET .../invoice.pdf`, `.../payments/{id}/receipt.pdf`, `.../shipping-label.pdf`, saved as `invoice-AS-1.pdf`, `receipt-AS-1-2.pdf`, `shipping-label-AS-1.pdf`).
- The one-order picker and `usePrintableOrders` are gone (the table replaces them).

## Deviations

- The two customer PDF endpoints (`/orders/{id}/invoice.pdf`, `/orders/{id}/payments/{paymentId}/receipt.pdf`) are not wired: the account has no document buttons today, so that is a separate task if wanted.

## Bugs

None recorded.
