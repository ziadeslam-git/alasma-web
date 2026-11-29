import messages from '@/i18n/messages/ar.json';
import { ApiError } from '@/shared/lib/api';
import { getAdminErrorMessage, mapApiError } from '@/shared/lib/api/admin';
import {
  openProtectedDocument,
  ProtectedDocumentPopupBlockedError,
} from '@/shared/lib/open-protected-document';

import {
  getAdminOrderInvoiceHtml,
  getAdminOrderShippingLabelHtml,
  getAdminPaymentReceiptHtml,
} from '../api/admin-order-documents-api';
import type { PrintableDocument } from './printable-documents';

const printCopy = messages.admin.orderDetails.printMenu;
const NOT_FOUND_STATUS = 404;
// The 404 codes that name a missing order or payment. A 404 with no such code is the closed Orders.InvoicePrint flag.
const MISSING_CODES: readonly string[] = ['order_not_found', 'payment_not_found'];

function loaderOf(document: PrintableDocument, orderId: string): () => Promise<string> {
  if (document.kind === 'invoice') return () => getAdminOrderInvoiceHtml(orderId);
  if (document.kind === 'shippingLabel') return () => getAdminOrderShippingLabelHtml(orderId);

  return () => getAdminPaymentReceiptHtml(document.paymentId);
}

// Opens one printable page in a new tab. The tab is opened inside the click (the helper does it before any await).
export function openOrderDocument(document: PrintableDocument, orderId: string): Promise<void> {
  return openProtectedDocument(loaderOf(document, orderId));
}

// The Arabic text for a failed open: a closed flag, a pop-up blocker, or the API's own error.
export function printFailureMessage(cause: unknown): string {
  if (cause instanceof ProtectedDocumentPopupBlockedError)
    return messages.orders.receiptPopupBlocked;
  if (!(cause instanceof ApiError)) return printCopy.failed;
  if (cause.status === NOT_FOUND_STATUS && !MISSING_CODES.includes(cause.code ?? '')) {
    return printCopy.unavailable;
  }

  return getAdminErrorMessage(mapApiError(cause).messageKey);
}
