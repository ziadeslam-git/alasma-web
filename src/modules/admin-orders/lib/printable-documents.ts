import type { AdminOrderDetails } from '../api/admin-order-details-api';

export type PrintableDocument =
  | { kind: 'invoice' }
  | { kind: 'receipt'; paymentId: string; position: number }
  | { kind: 'shippingLabel' };

// The API serves the invoice and the shipping label from Confirmed through Delivered (422 before that and for a
// cancelled order), so the menu offers them only then: the button is hidden, never a 422 waiting to happen.
const PRINTABLE_STATUSES: ReadonlySet<string> = new Set([
  'Confirmed',
  'Preparing',
  'Shipped',
  'Delivered',
]);

const APPROVED = 'Approved';

// What the print menu offers for this order: the invoice, the shipping label, and one receipt for every Approved
// payment (a receipt exists only after the payment was approved).
export function getPrintableDocuments(order: AdminOrderDetails): PrintableDocument[] {
  if (!PRINTABLE_STATUSES.has(order.status)) return [];

  const approved = order.payments.filter((payment) => payment.status === APPROVED);
  const receipts = approved.map<PrintableDocument>((payment, index) => ({
    kind: 'receipt',
    paymentId: payment.id,
    position: index + 1,
  }));

  return [{ kind: 'invoice' }, ...receipts, { kind: 'shippingLabel' }];
}
